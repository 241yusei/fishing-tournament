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
    .select('id, fish_species, fish_length_cm, location, photo_url, status, reject_reason, created_at')
    .eq('tournament_id', tournamentId)
    .eq('session_id', session.sessionId)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ posts: data ?? [] })
}
