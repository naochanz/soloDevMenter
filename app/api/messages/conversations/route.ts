import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // Get current user from Supabase
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // 自分が送信または受信したメッセージを取得
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: user.id },
          { receiverId: user.id },
        ],
      },
      include: {
        sender: true,
        receiver: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // 会話をユーザーごとにグループ化
    const conversationsMap = new Map()

    messages.forEach((message) => {
      const otherUserId = message.senderId === user.id ? message.receiverId : message.senderId
      const otherUser = message.senderId === user.id ? message.receiver : message.sender

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          userId: otherUserId,
          userName: otherUser.name || otherUser.email,
          lastMessage: message.content,
          unreadCount: 0,
          lastMessageTime: message.createdAt,
        })
      }

      // 未読メッセージ数をカウント
      if (message.receiverId === user.id && !message.read) {
        const conv = conversationsMap.get(otherUserId)
        conv.unreadCount++
      }
    })

    // Mapを配列に変換してソート
    const conversations = Array.from(conversationsMap.values()).sort(
      (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    )

    return NextResponse.json(conversations)
  } catch (error) {
    console.error('Error fetching conversations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    )
  }
}
