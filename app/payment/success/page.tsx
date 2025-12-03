'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function PaymentSuccessPage() {
  const router = useRouter()

  useEffect(() => {
    // 5秒後にダッシュボードにリダイレクト
    const timeout = setTimeout(() => {
      router.push('/dashboard')
    }, 5000)

    return () => clearTimeout(timeout)
  }, [router])

  return (
    <div className="container max-w-2xl py-8">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 text-6xl">✓</div>
          <CardTitle className="text-2xl">支払いが完了しました</CardTitle>
          <CardDescription>
            レビュー依頼が正常に送信されました
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">
            メンターがレビューを開始します。進捗はダッシュボードで確認できます。
          </p>
          <Button onClick={() => router.push('/dashboard')} className="w-full">
            ダッシュボードに移動
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
