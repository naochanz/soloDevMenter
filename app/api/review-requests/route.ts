import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      mentorId,
      title,
      description,
      repositoryUrl,
      techStacks,
      checklistItems,
      price,
    } = body

    // Get current user from Supabase
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // チェックリストが全て完了しているか確認
    const allChecked = checklistItems.every((item: any) => item.checked)
    if (!allChecked) {
      return NextResponse.json(
        { error: 'All checklist items must be completed' },
        { status: 400 }
      )
    }

    const reviewRequest = await prisma.reviewRequest.create({
      data: {
        userId: user.id,
        mentorId,
        title,
        description,
        repositoryUrl,
        techStacks,
        checklistItems,
        checklistPassed: true,
        price,
      },
    })

    return NextResponse.json(reviewRequest, { status: 201 })
  } catch (error) {
    console.error('Error creating review request:', error)
    return NextResponse.json(
      { error: 'Failed to create review request' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const userId = searchParams.get('userId')
    const mentorId = searchParams.get('mentorId')

    if (id) {
      const reviewRequest = await prisma.reviewRequest.findUnique({
        where: { id },
        include: {
          user: true,
          mentor: {
            include: {
              user: true,
            },
          },
          review: true,
          payment: true,
        },
      })
      return NextResponse.json(reviewRequest)
    }

    const where: any = {}
    if (userId) where.userId = userId
    if (mentorId) where.mentorId = mentorId

    const reviewRequests = await prisma.reviewRequest.findMany({
      where,
      include: {
        user: true,
        mentor: {
          include: {
            user: true,
          },
        },
        review: true,
        payment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(reviewRequests)
  } catch (error) {
    console.error('Error fetching review requests:', error)
    return NextResponse.json(
      { error: 'Failed to fetch review requests' },
      { status: 500 }
    )
  }
}
