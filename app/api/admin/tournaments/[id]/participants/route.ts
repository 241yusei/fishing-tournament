import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { toCsv } from '@/lib/csv'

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
  const format = req.nextUrl.searchParams.get('format')

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('tournament_sessions')
    .select('participant_name, joined_at')
    .eq('tournament_id', tournamentId)
    .order('joined_at', { ascending: true })

  if (error) return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 })

  if (format === 'csv') {
    const rows = (data ?? []).map((s) => ({
      参加者名: s.participant_name,
      参加日時: s.joined_at,
    }))
    const csv = toCsv(rows)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="participants_${tournamentId}.csv"`,
      },
    })
  }

  return NextResponse.json({ participants: data ?? [] })
}
