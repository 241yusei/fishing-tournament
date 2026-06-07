# 釣り大会アプリ

釣具店向けの釣り大会Webアプリです。参加者がスマホから釣果を投稿し、長さでランキングを競います。

## 機能

- **参加者向け**：パスワードでゲスト参加 → 釣果投稿（写真・魚種・長さ・場所）→ ランキング確認
- **管理者向け**：大会作成・投稿審査（承認/却下）・参加者一覧CSV出力
- **不正防止**：EXIF情報（撮影日時・GPS）の記録と管理者フラグ表示

## 技術スタック

- **フロントエンド**: Next.js 16 (App Router) + Tailwind CSS
- **バックエンド/DB**: Supabase (PostgreSQL + Storage + Auth)
- **ホスティング**: Vercel

## セットアップ

### 1. Supabase プロジェクト作成

[app.supabase.com](https://app.supabase.com) でプロジェクトを作成し、SQL Editorで以下のマイグレーションを順番に実行してください。

```
supabase/migrations/001_create_tournaments.sql
supabase/migrations/002_create_sessions.sql
supabase/migrations/003_create_posts.sql
supabase/migrations/004_admin_profiles.sql
supabase/migrations/005_storage.sql
```

### 2. 環境変数設定

`.env.local.example` を `.env.local` にコピーして Supabase の認証情報を入力してください。

```bash
cp .env.local.example .env.local
```

### 3. 管理者アカウント作成

Supabase Authentication でメール+パスワードの管理者ユーザーを作成後、SQL Editorで管理者登録：

```sql
insert into admin_profiles (id, role)
values ('<auth.users の id>', 'super_admin');
```

### 4. 開発サーバー起動

```bash
npm install
npm run dev
```

## 使い方

### 大会を開催する

1. `/admin` にアクセスして管理者ログイン
2. 「＋ 大会作成」から大会名・期間・パスワードを設定
3. パスワードを参加者に配布（店頭・メール等）

### 参加者の流れ

1. トップページから大会を選択
2. お名前とパスワードを入力して参加
3. 「📤 投稿する」からカメラで撮影して釣果を投稿
4. 「🏆 ランキング」で順位確認

### 管理者の審査フロー

1. `/admin/dashboard` で審査待ち件数を確認
2. 「審査する」から写真・EXIF情報を確認して承認/却下
3. 承認するとすぐランキングに反映される

## ディレクトリ構成

```
app/
├── (participant)/        # 参加者向けページ
│   ├── join/             # 大会参加（パスワード入力）
│   └── tournament/[id]/
│       ├── ranking/      # ランキング
│       ├── post/         # 釣果投稿（3ステップ）
│       ├── my/           # マイ投稿
│       └── info/         # 大会情報
├── (admin)/              # 管理者向けページ
│   └── admin/
│       ├── dashboard/
│       ├── tournaments/new/
│       └── tournaments/[id]/review/
├── api/                  # API Routes
└── page.tsx              # 大会一覧トップ

components/
├── ui/        (Button, Input, Card, Badge, StepIndicator)
├── ranking/   (RankingCard, MedalBadge)
├── post/      (PhotoPicker)
├── admin/     (ReviewCard)
└── layout/    (BottomNav)

lib/
├── supabase/  (client, server, admin)
├── auth/      (tournament-session)
├── exif.ts
├── image.ts
├── csv.ts
└── types.ts

supabase/migrations/  # DBスキーマ
```
