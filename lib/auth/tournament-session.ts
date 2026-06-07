import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'

const COOKIE_PREFIX = 'ts_'
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}

export function getCookieName(tournamentId: string) {
  return `${COOKIE_PREFIX}${tournamentId}`
}

export async function setTournamentSession(
  tournamentId: string,
  sessionToken: string,
  expiresAt: Date
) {
  const cookieStore = await cookies()
  cookieStore.set(getCookieName(tournamentId), sessionToken, {
    ...COOKIE_OPTIONS,
    expires: expiresAt,
  })
}

export async function getTournamentSession(tournamentId: string): Promise<{
  valid: boolean
  sessionId?: string
  participantName?: string
}> {
  const cookieStore = await cookies()
  const token = cookieStore.get(getCookieName(tournamentId))?.value
  if (!token) return { valid: false }

  const supabase = createAdminClient()
  const { data } = await supabase
    .from('tournament_sessions')
    .select('id, participant_name, expires_at')
    .eq('tournament_id', tournamentId)
    .eq('session_token', token)
    .single()

  if (!data) return { valid: false }
  if (new Date(data.expires_at) < new Date()) return { valid: false }

  return { valid: true, sessionId: data.id, participantName: data.participant_name }
}

export async function clearTournamentSession(tournamentId: string) {
  const cookieStore = await cookies()
  cookieStore.delete(getCookieName(tournamentId))
}
