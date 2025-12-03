'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [reviewRequests, setReviewRequests] = useState<any[]>([])
  const [mentorProfile, setMentorProfile] = useState<any>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    setUser(user)
    loadData(user.id)
  }

  const loadData = async (userId: string) => {
    try {
      // ユーザー情報を取得
      const userResponse = await fetch(`/api/users?id=${userId}`)
      const userData = await userResponse.json()
      setMentorProfile(userData.mentorProfile)

      // レビュー依頼を取得
      const requestsResponse = await fetch(`/api/review-requests?userId=${userId}`)
      const requestsData = await requestsResponse.json()
      setReviewRequests(requestsData)
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">ダッシュボード</h1>
          <p className="text-muted-foreground">ようこそ、{user.email}さん</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          ログアウト
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>メンターを探す</CardTitle>
            <CardDescription>
              技術スタックから最適なメンターを見つける
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href="/mentors">メンターを探す</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>メッセージ</CardTitle>
            <CardDescription>
              メンターとのやり取りを確認
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <a href="/messages">メッセージを見る</a>
            </Button>
          </CardContent>
        </Card>

        {!mentorProfile && (
          <Card>
            <CardHeader>
              <CardTitle>メンタープロフィール</CardTitle>
              <CardDescription>
                メンターとして登録する
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <a href="/dashboard/mentor-profile">プロフィール作成</a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">あなたのレビュー依頼</h2>
          {reviewRequests.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                まだレビュー依頼がありません
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviewRequests.map((request) => (
                <Card key={request.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{request.title}</CardTitle>
                        <CardDescription>
                          メンター: {request.mentor.user.name}
                        </CardDescription>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        request.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        request.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                        request.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {request.status === 'COMPLETED' ? '完了' :
                         request.status === 'IN_PROGRESS' ? '進行中' :
                         request.status === 'PENDING' ? '保留中' : 'キャンセル'}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">{request.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                        {request.techStacks.map((tech: string) => (
                          <span
                            key={tech}
                            className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="text-right">
                        <p className="font-bold">¥{request.price.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.createdAt).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                    </div>
                    {request.review && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">レビュー評価</span>
                          <span className="text-xl font-bold">
                            {request.review.overallScore.toFixed(1)} / 5.0
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {mentorProfile && (
          <div>
            <h2 className="text-2xl font-bold mb-4">メンタープロフィール</h2>
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>あなたのメンタープロフィール</CardTitle>
                    <CardDescription>
                      時給: ¥{mentorProfile.hourlyRate.toLocaleString()} •
                      経験年数: {mentorProfile.yearsExperience}年
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <span className="text-2xl font-bold">{mentorProfile.rating.toFixed(1)}</span>
                      <span className="text-yellow-500 ml-1">★</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {mentorProfile.reviewCount}件のレビュー
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="mb-4">{mentorProfile.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {mentorProfile.techStacks.map((tech: string) => (
                    <span
                      key={tech}
                      className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
