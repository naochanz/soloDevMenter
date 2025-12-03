'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function PaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reviewRequestId = searchParams.get('reviewRequestId')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reviewRequest, setReviewRequest] = useState<any>(null)

  useEffect(() => {
    if (reviewRequestId) {
      loadReviewRequest()
    }
  }, [reviewRequestId])

  const loadReviewRequest = async () => {
    try {
      const response = await fetch(`/api/review-requests?id=${reviewRequestId}`)
      const data = await response.json()
      setReviewRequest(data)
    } catch (error) {
      console.error('Error loading review request:', error)
      setError('レビュー依頼の読み込みに失敗しました')
    }
  }

  const handlePayment = async () => {
    if (!reviewRequestId) return

    setLoading(true)
    setError(null)

    try {
      // Stripe Checkoutセッションを作成
      const response = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviewRequestId,
        }),
      })

      if (!response.ok) {
        throw new Error('決済セッションの作成に失敗しました')
      }

      const { url } = await response.json()

      // Stripe Checkoutページにリダイレクト
      window.location.href = url
    } catch (error: any) {
      setError(error.message)
      setLoading(false)
    }
  }

  if (!reviewRequestId || !reviewRequest) {
    return (
      <div className="container max-w-2xl py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              {error || '読み込み中...'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const platformFee = Math.floor(reviewRequest.price * 0.2) // 20%の手数料
  const mentorAmount = reviewRequest.price - platformFee

  return (
    <div className="container max-w-2xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>支払い確認</CardTitle>
          <CardDescription>
            以下の内容で支払いを行います
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-semibold">レビュー依頼</h3>
            <p className="text-lg">{reviewRequest.title}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">メンター</h3>
            <p>{reviewRequest.mentor.user.name}</p>
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between">
              <span>レビュー料金</span>
              <span>¥{reviewRequest.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>プラットフォーム手数料 (20%)</span>
              <span>¥{platformFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>メンターへの支払い</span>
              <span>¥{mentorAmount.toLocaleString()}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>合計</span>
              <span>¥{reviewRequest.price.toLocaleString()}</span>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button
            onClick={handlePayment}
            className="w-full"
            disabled={loading}
            size="lg"
          >
            {loading ? '処理中...' : 'Stripeで支払う'}
          </Button>

          <p className="text-sm text-muted-foreground text-center">
            安全なStripe決済を使用しています
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
