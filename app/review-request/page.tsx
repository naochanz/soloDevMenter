'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const CHECKLIST_ITEMS = [
  { id: 'readme', label: 'README.mdが用意されている', description: 'プロジェクトの説明が記載されている' },
  { id: 'setup', label: 'セットアップ手順が明記されている', description: '環境構築の手順が分かりやすい' },
  { id: 'env', label: '環境変数のサンプルファイルがある', description: '.env.exampleなどが用意されている' },
  { id: 'dependencies', label: '依存関係が最新である', description: 'package.jsonなどが適切に管理されている' },
  { id: 'runnable', label: 'コードが実行可能な状態である', description: 'ビルドエラーがない' },
  { id: 'structure', label: 'ディレクトリ構造が整理されている', description: '適切なフォルダ構成になっている' },
]

const TECH_STACKS = [
  'React', 'Next.js', 'Vue.js', 'Angular', 'TypeScript', 'JavaScript',
  'Node.js', 'Python', 'Ruby', 'Go', 'Java', 'PHP',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
  'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes',
  'GraphQL', 'REST API', 'tRPC'
]

export default function ReviewRequestPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mentorId = searchParams.get('mentorId')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checklistState, setChecklistState] = useState<{ [key: string]: boolean }>({})

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    repositoryUrl: '',
    techStacks: [] as string[],
    estimatedHours: 1,
  })

  const handleChecklistToggle = (itemId: string) => {
    setChecklistState(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }))
  }

  const handleTechStackToggle = (tech: string) => {
    setFormData(prev => ({
      ...prev,
      techStacks: prev.techStacks.includes(tech)
        ? prev.techStacks.filter(t => t !== tech)
        : [...prev.techStacks, tech]
    }))
  }

  const allChecklistPassed = CHECKLIST_ITEMS.every(item => checklistState[item.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!allChecklistPassed) {
      setError('すべてのチェックリスト項目を確認してください')
      return
    }

    if (!mentorId) {
      setError('メンターが選択されていません')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // メンター情報を取得して価格を計算
      const mentorResponse = await fetch(`/api/mentor-profiles?id=${mentorId}`)
      const mentor = await mentorResponse.json()

      const price = mentor.hourlyRate * formData.estimatedHours

      const response = await fetch('/api/review-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mentorId,
          title: formData.title,
          description: formData.description,
          repositoryUrl: formData.repositoryUrl,
          techStacks: formData.techStacks,
          checklistItems: CHECKLIST_ITEMS.map(item => ({
            ...item,
            checked: checklistState[item.id]
          })),
          price,
        }),
      })

      if (!response.ok) {
        throw new Error('レビュー依頼の作成に失敗しました')
      }

      const reviewRequest = await response.json()

      // Stripe決済ページにリダイレクト
      router.push(`/payment?reviewRequestId=${reviewRequest.id}`)
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!mentorId) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">メンターが選択されていません</p>
            <Button asChild className="mt-4">
              <a href="/mentors">メンターを探す</a>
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
          <CardTitle>レビュー依頼作成</CardTitle>
          <CardDescription>
            コードレビューを依頼する前に、以下の項目を確認してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* チェックリスト */}
            <div className="space-y-4">
              <div className="rounded-lg border p-4 bg-muted/50">
                <h3 className="font-semibold mb-4">提出前チェックリスト</h3>
                <div className="space-y-3">
                  {CHECKLIST_ITEMS.map((item) => (
                    <div key={item.id} className="flex items-start space-x-3">
                      <Checkbox
                        id={item.id}
                        checked={checklistState[item.id] || false}
                        onCheckedChange={() => handleChecklistToggle(item.id)}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={item.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {item.label}
                        </label>
                        <p className="text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {!allChecklistPassed && (
                  <p className="text-sm text-destructive mt-4">
                    ※ すべての項目をチェックしないと依頼を送信できません
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">タイトル</Label>
              <Input
                id="title"
                placeholder="例: Reactアプリのパフォーマンス改善について"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">詳細説明</Label>
              <Textarea
                id="description"
                placeholder="レビューしてほしい内容を詳しく記載してください"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={5}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repositoryUrl">リポジトリURL</Label>
              <Input
                id="repositoryUrl"
                type="url"
                placeholder="https://github.com/username/repo"
                value={formData.repositoryUrl}
                onChange={(e) => setFormData({ ...formData, repositoryUrl: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>技術スタック（複数選択可）</Label>
              <div className="grid grid-cols-3 gap-4">
                {TECH_STACKS.map((tech) => (
                  <div key={tech} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tech-${tech}`}
                      checked={formData.techStacks.includes(tech)}
                      onCheckedChange={() => handleTechStackToggle(tech)}
                    />
                    <label
                      htmlFor={`tech-${tech}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {tech}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedHours">予想レビュー時間（時間）</Label>
              <Input
                id="estimatedHours"
                type="number"
                min="1"
                max="10"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: parseInt(e.target.value) })}
                required
              />
              <p className="text-sm text-muted-foreground">
                メンターの時給に基づいて料金が計算されます
              </p>
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !allChecklistPassed}
            >
              {loading ? '作成中...' : '支払いに進む'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
