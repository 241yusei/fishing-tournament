import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params

  const session = await getTournamentSession(tournamentId)
  if (!session.valid) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('posts')
    .select('id, participant_name, fish_species, fish_length_cm, location, photo_url, created_at')
    .eq('tournament_id', tournamentId)
    .eq('status', 'approved')
    .order('fish_length_cm', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(500)

  if (error) {
    return NextResponse.json({ error: 'ランキングの取得に失敗しました' }, { status: 500 })
  }

  const posts = data ?? []

  // 1人1ベスト記録: 同一参加者は最大サイズの1件のみランキングに載せる
  // （同サイズなら先に投稿した方が上位）
  const seen = new Set<string>()
  const best = posts.filter((row) => {
    if (seen.has(row.participant_name)) return false
    seen.add(row.participant_name)
    return true
  })

  const newWindowMs = 24 * 60 * 60 * 1000
  const now = Date.now()

  const ranking = best.map((row, i) => ({
    rank: i + 1,
    is_new: now - new Date(row.created_at).getTime() < newWindowMs,
    post_id: row.id,
    participant_name: row.participant_name,
    fish_species: row.fish_species,
    fish_length_cm: row.fish_length_cm,
    location: row.location,
    photo_url: row.photo_url,
    created_at: row.created_at,
  }))

  const stats = {
    total_posts: posts.length,
    participants: best.length,
    top_length_cm: best[0]?.fish_length_cm ?? null,
  }

  return NextResponse.json({ ranking, stats })
}
