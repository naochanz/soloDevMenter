# SoloDevMenter

個人開発者向けメンタープラットフォームのMVP

## 概要

SoloDevMenterは、個人開発者がメンターからコードレビューやアドバイスを受けられるプラットフォームです。技術スタック別にメンターを検索し、構造化されたレビューフォームで質の高いフィードバックを受けることができます。

## 技術スタック

- **フロントエンド**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **バックエンド**: Next.js API Routes
- **データベース**: PostgreSQL (Prisma ORM)
- **認証**: Supabase Auth
- **決済**: Stripe
- **ホスティング**: Vercel (推奨)

## 主要機能

### 1. ユーザー認証
- Supabase Authを使用したメール/パスワード認証
- ログイン/サインアップ機能

### 2. メンタープロフィール作成
- 自己紹介、時給設定
- 技術スタック選択（複数選択可）
- 専門分野、経験年数
- GitHub/ポートフォリオURL

### 3. メンター検索
- 技術スタック別フィルタリング（AND条件検索）
- 評価順でソート
- メンタープロフィール詳細表示

### 4. レビュー依頼作成
- **必須チェックリスト**:
  - README.md完備
  - セットアップ手順明記
  - 環境変数サンプルファイル
  - 依存関係最新化
  - 実行可能な状態
  - ディレクトリ構造整理
- タイトル、詳細説明
- リポジトリURL
- 技術スタック選択
- 予想レビュー時間

### 5. 構造化レビューフォーム
- **5つの評価項目**（各1-5点 + コメント）:
  - コード品質
  - アーキテクチャ
  - セキュリティ
  - パフォーマンス
  - テスト
- 総合コメント
- 自動計算される総合スコア

### 6. 1対1メッセージ機能
- リアルタイムメッセージング（5秒ごと更新）
- 未読カウント表示
- 既読機能

### 7. Stripe決済
- Stripe Checkout統合
- 20%のプラットフォーム手数料
- Webhook対応

## セットアップ

### 前提条件

- Node.js 18以上
- PostgreSQL
- Supabaseアカウント
- Stripeアカウント

### インストール

1. リポジトリをクローン

```bash
git clone <repository-url>
cd soloDevMenter
```

2. 依存関係をインストール

```bash
npm install
```

3. 環境変数を設定

`.env.example`をコピーして`.env`を作成し、必要な値を設定します。

```bash
cp .env.example .env
```

必要な環境変数:
- `DATABASE_URL`: PostgreSQLデータベースURL
- `NEXT_PUBLIC_SUPABASE_URL`: SupabaseプロジェクトURL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase匿名キー
- `SUPABASE_SERVICE_ROLE_KEY`: Supabaseサービスロールキー
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe公開可能キー
- `STRIPE_SECRET_KEY`: Stripeシークレットキー
- `STRIPE_WEBHOOK_SECRET`: Stripe Webhookシークレット
- `NEXT_PUBLIC_APP_URL`: アプリケーションURL

4. Prismaマイグレーションを実行

```bash
npx prisma migrate dev
npx prisma generate
```

5. 開発サーバーを起動

```bash
npm run dev
```

アプリケーションは`http://localhost:3000`で起動します。

## データモデル

### User
ユーザーの基本情報

### MentorProfile
メンターのプロフィール情報（時給、技術スタック、専門分野など）

### ReviewRequest
レビュー依頼（タイトル、説明、チェックリスト、ステータス）

### Review
構造化レビュー（項目別スコア + コメント）

### MentorReview
メンターに対する評価

### Message
1対1メッセージ

### Payment
決済情報（金額、手数料、Stripe連携）

## ディレクトリ構造

```
soloDevMenter/
├── app/                    # Next.js App Router
│   ├── (auth)/            # 認証ページ
│   ├── api/               # APIルート
│   ├── dashboard/         # ダッシュボード
│   ├── mentors/           # メンター検索
│   ├── messages/          # メッセージ
│   ├── payment/           # 決済
│   ├── review/            # レビュー作成
│   └── review-request/    # レビュー依頼
├── components/            # Reactコンポーネント
│   └── ui/               # shadcn/uiコンポーネント
├── lib/                   # ユーティリティ
│   ├── prisma.ts         # Prismaクライアント
│   ├── supabase.ts       # Supabaseクライアント
│   └── utils.ts          # ヘルパー関数
├── prisma/               # Prismaスキーマ
│   └── schema.prisma
└── public/               # 静的ファイル
```

## 重要な制約

1. **レビュー依頼時のチェックリスト**: すべての項目を確認しないと依頼を送信できません
2. **技術スタック検索**: 複数選択した場合、AND条件で検索されます
3. **レビューフォーマット**: 5つの評価項目すべてにスコアとコメントが必須です
4. **プラットフォーム手数料**: 一律20%です

## Stripe Webhook設定

Stripeの本番環境で使用する場合、以下のエンドポイントにWebhookを設定してください:

```
https://your-domain.com/api/payments/webhook
```

監視するイベント:
- `checkout.session.completed`

## デプロイ

### Vercelへのデプロイ

1. Vercelアカウントを作成
2. GitHubリポジトリを接続
3. 環境変数を設定
4. デプロイ

### データベース設定

SupabaseまたはVercel Postgresを使用することを推奨します。

## ライセンス

MIT

## サポート

問題が発生した場合は、GitHubのIssuesでお知らせください。
