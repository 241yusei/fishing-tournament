import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { setTournamentSession } from '@/lib/auth/tournament-session'
import { normalizePassword } from '@/lib/auth/password'

// レート制限: 同一IPから15分以内に5回まで
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 })
    return true
  }
  if (entry.count >= 5) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'しばらく時間をおいてから再試行してください' },
      { status: 429 }
    )
  }

  const body = await req.json().catch(() => null)
  if (!body?.tournamentId || !body?.password || !body?.participantName) {
    return NextResponse.json({ error: '入力が不足しています' }, { status: 400 })
  }

  const { tournamentId, password, participantName } = body

  if (typeof participantName !== 'string' || participantName.trim().length === 0) {
    return NextResponse.json({ error: 'お名前を入力してください' }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data: tournament } = await supabase
    .from('tournaments')
    .select('id, password_hash, starts_at, ends_at, status')
    .eq('id', tournamentId)
    .single()

  const ERR = { error: 'パスワードが違うか、大会が見つかりません' }

  if (!tournament || tournament.status === 'draft') {
    return NextResponse.json(ERR, { status: 401 })
  }

  const match = await bcrypt.compare(normalizePassword(password), tournament.password_hash)
  if (!match) return NextResponse.json(ERR, { status: 401 })

  const sessionToken = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(tournament.ends_at)
  expiresAt.setDate(expiresAt.getDate() + 1)

  const ipHash = crypto.createHash('sha256').update(ip).digest('hex')

  const { error: insertError } = await supabase.from('tournament_sessions').insert({
    tournament_id: tournamentId,
    participant_name: participantName.trim(),
    session_token: sessionToken,
    ip_hash: ipHash,
    expires_at: expiresAt.toISOString(),
  })

  if (insertError) {
    console.error(insertError)
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 })
  }

  await setTournamentSession(tournamentId, sessionToken, expiresAt)

  return NextResponse.json({ success: true, tournamentId })
}
