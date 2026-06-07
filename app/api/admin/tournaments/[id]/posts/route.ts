import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const adminSb = createAdminClient()
  const { data } = await adminSb.from('admin_profiles').select('id').eq('id', user.id).single()
  return data ? user : null
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id: tournamentId } = await params
  const status = req.nextUrl.searchParams.get('status') ?? 'pending'

  const supabase = createAdminClient()
  let query = supabase
    .from('posts')
    .select('id, participant_name, fish_species, fish_length_cm, location, photo_url, photo_path, exif_taken_at, exif_lat, exif_lng, status, reject_reason, created_at')
    .eq('tournament_id', tournamentId)
    .order('created_at', { ascending: true })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 })
  return NextResponse.json({ posts: data ?? [] })
}
