'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

const TECH_STACKS = [
  'React', 'Next.js', 'Vue.js', 'Angular', 'TypeScript', 'JavaScript',
  'Node.js', 'Python', 'Ruby', 'Go', 'Java', 'PHP',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
  'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes',
  'GraphQL', 'REST API', 'tRPC'
]

interface MentorProfile {
  id: string
  bio: string
  hourlyRate: number
  yearsExperience: number
  techStacks: string[]
  specialties: string[]
  rating: number
  reviewCount: number
  githubUrl?: string
  portfolioUrl?: string
  user: {
    name: string
    email: string
    avatarUrl?: string
  }
}

export default function MentorsPage() {
  const [selectedTechStacks, setSelectedTechStacks] = useState<string[]>([])
  const [mentors, setMentors] = useState<MentorProfile[]>([])
  const [loading, setLoading] = useState(false)

  const handleTechStackToggle = (tech: string) => {
    setSelectedTechStacks(prev =>
      prev.includes(tech)
        ? prev.filter(t => t !== tech)
        : [...prev, tech]
    )
  }

  const searchMentors = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedTechStacks.length > 0) {
        params.append('techStacks', selectedTechStacks.join(','))
      }

      const response = await fetch(`/api/mentor-profiles?${params}`)
      const data = await response.json()
      setMentors(data)
    } catch (error) {
      console.error('Error fetching mentors:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchMentors()
  }, [])

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">メンターを探す</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* フィルターサイドバー */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>技術スタックで絞り込み</CardTitle>
              <CardDescription>
                複数選択でAND検索
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {TECH_STACKS.map((tech) => (
                  <div key={tech} className="flex items-center space-x-2">
                    <Checkbox
                      id={`filter-${tech}`}
                      checked={selectedTechStacks.includes(tech)}
                      onCheckedChange={() => handleTechStackToggle(tech)}
                    />
                    <Label
                      htmlFor={`filter-${tech}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {tech}
                    </Label>
                  </div>
                ))}
              </div>

              <Button onClick={searchMentors} className="w-full" disabled={loading}>
                {loading ? '検索中...' : '検索'}
              </Button>

              {selectedTechStacks.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedTechStacks([])
                    searchMentors()
                  }}
                  className="w-full"
                >
                  フィルターをクリア
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* メンターリスト */}
        <div className="lg:col-span-3">
          <div className="space-y-4">
            {mentors.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  {loading ? '読み込み中...' : 'メンターが見つかりませんでした'}
                </CardContent>
              </Card>
            ) : (
              mentors.map((mentor) => (
                <Card key={mentor.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{mentor.user.name}</CardTitle>
                        <CardDescription>
                          {mentor.yearsExperience}年の経験 • ¥{mentor.hourlyRate.toLocaleString()}/時間
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center">
                          <span className="text-2xl font-bold">{mentor.rating.toFixed(1)}</span>
                          <span className="text-yellow-500 ml-1">★</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {mentor.reviewCount}件のレビュー
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4">{mentor.bio}</p>

                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">技術スタック</h4>
                      <div className="flex flex-wrap gap-2">
                        {mentor.techStacks.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">専門分野</h4>
                      <div className="flex flex-wrap gap-2">
                        {mentor.specialties.map((specialty) => (
                          <span
                            key={specialty}
                            className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-sm"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button asChild>
                        <a href={`/review-request?mentorId=${mentor.id}`}>
                          レビューを依頼
                        </a>
                      </Button>
                      {mentor.githubUrl && (
                        <Button variant="outline" asChild>
                          <a href={mentor.githubUrl} target="_blank" rel="noopener noreferrer">
                            GitHub
                          </a>
                        </Button>
                      )}
                      {mentor.portfolioUrl && (
                        <Button variant="outline" asChild>
                          <a href={mentor.portfolioUrl} target="_blank" rel="noopener noreferrer">
                            ポートフォリオ
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
