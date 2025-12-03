'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const REVIEW_CATEGORIES = [
  {
    key: 'codeQuality',
    label: 'コード品質',
    description: 'コードの読みやすさ、保守性、命名規則など',
  },
  {
    key: 'architecture',
    label: 'アーキテクチャ',
    description: 'システム設計、モジュール構成、責務分離など',
  },
  {
    key: 'security',
    label: 'セキュリティ',
    description: 'セキュリティ対策、脆弱性、認証・認可など',
  },
  {
    key: 'performance',
    label: 'パフォーマンス',
    description: '実行速度、メモリ使用量、最適化など',
  },
  {
    key: 'testing',
    label: 'テスト',
    description: 'テストカバレッジ、テスト品質、テスト戦略など',
  },
]

export default function CreateReviewPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reviewRequestId = searchParams.get('reviewRequestId')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    codeQualityScore: 3,
    codeQualityComment: '',
    architectureScore: 3,
    architectureComment: '',
    securityScore: 3,
    securityComment: '',
    performanceScore: 3,
    performanceComment: '',
    testingScore: 3,
    testingComment: '',
    overallComment: '',
  })

  const handleScoreChange = (category: string, value: string) => {
    setFormData({
      ...formData,
      [`${category}Score`]: parseInt(value),
    })
  }

  const handleCommentChange = (category: string, value: string) => {
    setFormData({
      ...formData,
      [`${category}Comment`]: value,
    })
  }

  const calculateOverallScore = () => {
    const scores = [
      formData.codeQualityScore,
      formData.architectureScore,
      formData.securityScore,
      formData.performanceScore,
      formData.testingScore,
    ]
    return scores.reduce((a, b) => a + b, 0) / scores.length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!reviewRequestId) {
      setError('レビュー依頼IDが指定されていません')
      return
    }

    // 全てのコメントが入力されているか確認
    const allCommentsProvided = REVIEW_CATEGORIES.every(
      category => formData[`${category.key}Comment` as keyof typeof formData]
    ) && formData.overallComment

    if (!allCommentsProvided) {
      setError('すべての項目にコメントを入力してください')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const overallScore = calculateOverallScore()

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviewRequestId,
          ...formData,
          overallScore,
        }),
      })

      if (!response.ok) {
        throw new Error('レビューの作成に失敗しました')
      }

      router.push('/dashboard')
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!reviewRequestId) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">レビュー依頼が選択されていません</p>
            <Button asChild className="mt-4">
              <a href="/dashboard">ダッシュボードに戻る</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container max-w-4xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>構造化レビュー作成</CardTitle>
          <CardDescription>
            各項目について1-5の評価とコメントを入力してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {REVIEW_CATEGORIES.map((category) => (
              <div key={category.key} className="space-y-4 p-4 border rounded-lg">
                <div>
                  <h3 className="font-semibold text-lg">{category.label}</h3>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>

                <div className="space-y-2">
                  <Label>スコア（1-5）</Label>
                  <Select
                    value={formData[`${category.key}Score` as keyof typeof formData].toString()}
                    onValueChange={(value) => handleScoreChange(category.key, value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - 要改善</SelectItem>
                      <SelectItem value="2">2 - 改善の余地あり</SelectItem>
                      <SelectItem value="3">3 - 普通</SelectItem>
                      <SelectItem value="4">4 - 良い</SelectItem>
                      <SelectItem value="5">5 - 優秀</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>コメント</Label>
                  <Textarea
                    placeholder={`${category.label}についての詳細なコメントを入力してください`}
                    value={formData[`${category.key}Comment` as keyof typeof formData]}
                    onChange={(e) => handleCommentChange(category.key, e.target.value)}
                    required
                    rows={4}
                  />
                </div>
              </div>
            ))}

            <div className="space-y-2">
              <Label>総合コメント</Label>
              <Textarea
                placeholder="総合的なフィードバックを入力してください"
                value={formData.overallComment}
                onChange={(e) => setFormData({ ...formData, overallComment: e.target.value })}
                required
                rows={6}
              />
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold">総合スコア:</span>
                <span className="text-2xl font-bold">{calculateOverallScore().toFixed(1)} / 5.0</span>
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '送信中...' : 'レビューを送信'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
