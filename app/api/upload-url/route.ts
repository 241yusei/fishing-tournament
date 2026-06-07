import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body?.tournamentId || !body?.fileName) {
    return NextResponse.json({ error: '入力が不足しています' }, { status: 400 })
  }

  const { tournamentId, fileName } = body

  const session = await getTournamentSession(tournamentId)
  if (!session.valid) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const ext = (fileName as string).split('.').pop()?.toLowerCase() ?? 'webp'
  const path = `${tournamentId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`

  const supabase = createAdminClient()
  const { data, error } = await supabase.storage
    .from('tournament-photos')
    .createSignedUploadUrl(path)

  if (error || !data) {
    console.error(error)
    return NextResponse.json({ error: 'アップロードURLの生成に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ signedUrl: data.signedUrl, path })
}
