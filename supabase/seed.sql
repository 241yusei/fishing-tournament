-- 開発用テストデータ
-- 管理者ユーザーは Supabase Auth で作成してから admin_profiles に追加する

-- テスト大会（ハッシュは 'password123' のbcrypt）
insert into tournaments (name, description, password_hash, starts_at, ends_at, target_fish, status)
values
  (
    '春の釣り大会2025',
    '春の大物を狙え！メジャーで計測した写真を投稿してください。',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfHrKZFKjYD4.k2',
    '2025-04-01 00:00:00+09',
    '2025-06-30 23:59:59+09',
    ARRAY['タイ', 'ヒラメ', 'ブリ', 'アジ'],
    'active'
  ),
  (
    'ビギナーズカップ',
    '初心者歓迎！気軽に参加してください。',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfHrKZFKjYD4.k2',
    '2025-04-01 00:00:00+09',
    '2025-06-30 23:59:59+09',
    '{}',
    'active'
  );
