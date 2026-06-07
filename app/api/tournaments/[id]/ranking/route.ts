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
    .limit(200)

  if (error) {
    return NextResponse.json({ error: 'ランキングの取得に失敗しました' }, { status: 500 })
  }

  const ranking = (data ?? []).map((row, i) => ({
    rank: i + 1,
    post_id: row.id,
    participant_name: row.participant_name,
    fish_species: row.fish_species,
    fish_length_cm: row.fish_length_cm,
    location: row.location,
    photo_url: row.photo_url,
    created_at: row.created_at,
  }))

  return NextResponse.json({ ranking })
}
