import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      reviewRequestId,
      codeQualityScore,
      codeQualityComment,
      architectureScore,
      architectureComment,
      securityScore,
      securityComment,
      performanceScore,
      performanceComment,
      testingScore,
      testingComment,
      overallComment,
      overallScore,
    } = body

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
      include: { mentor: true },
    })

    if (!reviewRequest) {
      return NextResponse.json(
        { error: 'Review request not found' },
        { status: 404 }
      )
    }

    // メンターであることを確認
    if (reviewRequest.mentor.userId !== user.id) {
      return NextResponse.json(
        { error: 'Only the assigned mentor can create a review' },
        { status: 403 }
      )
    }

    // レビューを作成
    const review = await prisma.review.create({
      data: {
        reviewRequestId,
        mentorId: reviewRequest.mentorId,
        reviewerId: user.id,
        codeQualityScore,
        codeQualityComment,
        architectureScore,
        architectureComment,
        securityScore,
        securityComment,
        performanceScore,
        performanceComment,
        testingScore,
        testingComment,
        overallComment,
        overallScore,
      },
    })

    // レビュー依頼のステータスを更新
    await prisma.reviewRequest.update({
      where: { id: reviewRequestId },
      data: { status: 'COMPLETED' },
    })

    // メンタープロフィールの評価を更新
    const allReviews = await prisma.review.findMany({
      where: { mentorId: reviewRequest.mentorId },
    })

    const totalReviews = allReviews.length
    const averageRating = allReviews.reduce((sum, r) => sum + r.overallScore, 0) / totalReviews

    await prisma.mentorProfile.update({
      where: { id: reviewRequest.mentorId },
      data: {
        rating: averageRating,
        reviewCount: totalReviews,
      },
    })

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error('Error creating review:', error)
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const reviewRequestId = searchParams.get('reviewRequestId')
    const mentorId = searchParams.get('mentorId')

    if (id) {
      const review = await prisma.review.findUnique({
        where: { id },
        include: {
          reviewRequest: true,
          mentor: {
            include: {
              user: true,
            },
          },
          reviewer: true,
        },
      })
      return NextResponse.json(review)
    }

    const where: any = {}
    if (reviewRequestId) where.reviewRequestId = reviewRequestId
    if (mentorId) where.mentorId = mentorId

    const reviews = await prisma.review.findMany({
      where,
      include: {
        reviewRequest: true,
        mentor: {
          include: {
            user: true,
          },
        },
        reviewer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(reviews)
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}
