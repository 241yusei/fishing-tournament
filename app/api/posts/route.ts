import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: '入力が不足しています' }, { status: 400 })

  const { tournamentId, fishSpecies, fishLengthCm, location, photoPath, exifData } = body

  if (!tournamentId || !fishSpecies || !fishLengthCm || !location || !photoPath) {
    return NextResponse.json({ error: '必須項目を入力してください' }, { status: 400 })
  }

  const length = parseFloat(fishLengthCm)
  if (isNaN(length) || length <= 0) {
    return NextResponse.json({ error: '魚の長さが無効です' }, { status: 400 })
  }

  const session = await getTournamentSession(tournamentId)
  if (!session.valid) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const supabase = createAdminClient()

  // 大会期間内か確認
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('starts_at, ends_at, status')
    .eq('id', tournamentId)
    .single()

  if (!tournament || tournament.status !== 'active') {
    return NextResponse.json({ error: 'この大会は現在受付していません' }, { status: 400 })
  }

  // 日付のみで比較（タイムゾーンの影響を排除）
  const todayJST = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().split('T')[0]
  const startDate = tournament.starts_at.split('T')[0]
  const endDate = tournament.ends_at.split('T')[0]
  if (todayJST < startDate || todayJST > endDate) {
    return NextResponse.json({ error: '大会の開催期間外です' }, { status: 400 })
  }

  // 署名付きURLで公開用URLを生成（有効期限10年）
  const { data: urlData } = await supabase.storage
    .from('tournament-photos')
    .createSignedUrl(photoPath, 60 * 60 * 24 * 365 * 10)

  const photoUrl = urlData?.signedUrl ?? ''

  const { data: post, error } = await supabase
    .from('posts')
    .insert({
      tournament_id: tournamentId,
      session_id: session.sessionId,
      participant_name: session.participantName,
      fish_species: fishSpecies,
      fish_length_cm: length,
      location: location.trim(),
      photo_url: photoUrl,
      photo_path: photoPath,
      exif_taken_at: exifData?.takenAt ?? null,
      exif_lat: exifData?.lat ?? null,
      exif_lng: exifData?.lng ?? null,
      exif_raw: exifData?.raw ?? null,
    })
    .select('id')
    .single()

  if (error || !post) {
    console.error(error)
    return NextResponse.json({ error: '投稿に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ postId: post.id })
}
