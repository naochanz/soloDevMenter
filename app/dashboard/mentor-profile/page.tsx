'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'

const TECH_STACKS = [
  'React', 'Next.js', 'Vue.js', 'Angular', 'TypeScript', 'JavaScript',
  'Node.js', 'Python', 'Ruby', 'Go', 'Java', 'PHP',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
  'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes',
  'GraphQL', 'REST API', 'tRPC'
]

const SPECIALTIES = [
  'フロントエンド開発', 'バックエンド開発', 'フルスタック開発',
  'モバイルアプリ開発', 'インフラ/DevOps', 'データベース設計',
  'セキュリティ', 'パフォーマンス最適化', 'アーキテクチャ設計',
  'テスト/QA', 'UI/UXデザイン', 'アクセシビリティ'
]

export default function MentorProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    bio: '',
    hourlyRate: '',
    yearsExperience: '',
    githubUrl: '',
    portfolioUrl: '',
    techStacks: [] as string[],
    specialties: [] as string[],
  })

  const handleCheckboxChange = (field: 'techStacks' | 'specialties', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/mentor-profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          hourlyRate: parseInt(formData.hourlyRate),
          yearsExperience: parseInt(formData.yearsExperience),
        }),
      })

      if (!response.ok) {
        throw new Error('プロフィールの作成に失敗しました')
      }

      router.push('/dashboard')
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container max-w-4xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>メンタープロフィール作成</CardTitle>
          <CardDescription>
            メンターとしてのプロフィールを作成してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bio">自己紹介</Label>
              <Textarea
                id="bio"
                placeholder="あなたの経験やスキルについて教えてください"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                required
                rows={5}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hourlyRate">時給（円）</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  placeholder="5000"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearsExperience">経験年数</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  placeholder="5"
                  value={formData.yearsExperience}
                  onChange={(e) => setFormData({ ...formData, yearsExperience: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub URL</Label>
              <Input
                id="githubUrl"
                type="url"
                placeholder="https://github.com/username"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolioUrl">ポートフォリオURL</Label>
              <Input
                id="portfolioUrl"
                type="url"
                placeholder="https://your-portfolio.com"
                value={formData.portfolioUrl}
                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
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
                      onCheckedChange={() => handleCheckboxChange('techStacks', tech)}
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
              <Label>専門分野（複数選択可）</Label>
              <div className="grid grid-cols-2 gap-4">
                {SPECIALTIES.map((specialty) => (
                  <div key={specialty} className="flex items-center space-x-2">
                    <Checkbox
                      id={`specialty-${specialty}`}
                      checked={formData.specialties.includes(specialty)}
                      onCheckedChange={() => handleCheckboxChange('specialties', specialty)}
                    />
                    <label
                      htmlFor={`specialty-${specialty}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {specialty}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '作成中...' : 'プロフィール作成'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
