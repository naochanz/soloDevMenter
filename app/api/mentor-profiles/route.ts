import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      bio,
      hourlyRate,
      yearsExperience,
      githubUrl,
      portfolioUrl,
      techStacks,
      specialties,
    } = body

    // Get current user from Supabase
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const mentorProfile = await prisma.mentorProfile.create({
      data: {
        userId: user.id,
        bio,
        hourlyRate,
        yearsExperience,
        githubUrl,
        portfolioUrl,
        techStacks,
        specialties,
      },
    })

    return NextResponse.json(mentorProfile, { status: 201 })
  } catch (error) {
    console.error('Error creating mentor profile:', error)
    return NextResponse.json(
      { error: 'Failed to create mentor profile' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const techStacks = searchParams.get('techStacks')?.split(',').filter(Boolean)
    const id = searchParams.get('id')

    if (id) {
      const mentorProfile = await prisma.mentorProfile.findUnique({
        where: { id },
        include: {
          user: true,
        },
      })
      return NextResponse.json(mentorProfile)
    }

    // 技術スタックでフィルタリング（AND条件）
    const where = techStacks && techStacks.length > 0
      ? {
          isActive: true,
          AND: techStacks.map(stack => ({
            techStacks: {
              has: stack,
            },
          })),
        }
      : { isActive: true }

    const mentorProfiles = await prisma.mentorProfile.findMany({
      where,
      include: {
        user: true,
      },
      orderBy: {
        rating: 'desc',
      },
    })

    return NextResponse.json(mentorProfiles)
  } catch (error) {
    console.error('Error fetching mentor profiles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mentor profiles' },
      { status: 500 }
    )
  }
}
