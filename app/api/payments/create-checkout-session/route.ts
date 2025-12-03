import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { reviewRequestId } = body

    // Get current user from Supabase
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // レビュー依頼を取得
    const reviewRequest = await prisma.reviewRequest.findUnique({
      where: { id: reviewRequestId },
      include: {
        mentor: {
          include: {
            user: true,
          },
        },
      },
    })

    if (!reviewRequest) {
      return NextResponse.json(
        { error: 'Review request not found' },
        { status: 404 }
      )
    }

    // 既に支払い済みかチェック
    const existingPayment = await prisma.payment.findUnique({
      where: { reviewRequestId },
    })

    if (existingPayment && existingPayment.status === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Payment already completed' },
        { status: 400 }
      )
    }

    const platformFee = Math.floor(reviewRequest.price * 0.2) // 20%の手数料
    const mentorAmount = reviewRequest.price - platformFee

    // Stripe Checkoutセッションを作成
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'jpy',
            product_data: {
              name: `コードレビュー: ${reviewRequest.title}`,
              description: `メンター: ${reviewRequest.mentor.user.name}`,
            },
            unit_amount: reviewRequest.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment?reviewRequestId=${reviewRequestId}`,
      metadata: {
        reviewRequestId,
        userId: user.id,
        platformFee: platformFee.toString(),
        mentorAmount: mentorAmount.toString(),
      },
    })

    // Paymentレコードを作成または更新
    if (existingPayment) {
      await prisma.payment.update({
        where: { reviewRequestId },
        data: {
          stripePaymentId: session.id,
          status: 'PENDING',
        },
      })
    } else {
      await prisma.payment.create({
        data: {
          reviewRequestId,
          userId: user.id,
          amount: reviewRequest.price,
          platformFee,
          mentorAmount,
          stripePaymentId: session.id,
          status: 'PENDING',
        },
      })
    }

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
