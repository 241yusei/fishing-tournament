import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const adminSb = createAdminClient()
  const { data } = await adminSb
    .from('admin_profiles')
    .select('id')
    .eq('id', user.id)
    .single()
  return data ? user : null
}

export async function GET() {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('tournaments')
    .select('id, name, starts_at, ends_at, status, target_fish, created_at')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 })
  return NextResponse.json({ tournaments: data ?? [] })
}

export async function POST(req: NextRequest) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body?.name || !body?.password || !body?.startsAt || !body?.endsAt) {
    return NextResponse.json({ error: '必須項目を入力してください' }, { status: 400 })
  }

  const passwordHash = await bcrypt.hash(body.password, 12)

  // datetime-local の値はタイムゾーンなし → JST として扱うため +09:00 を付与
  const toJST = (dt: string) => dt.includes('+') ? dt : `${dt}:00+09:00`

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('tournaments')
    .insert({
      name: body.name,
      description: body.description ?? null,
      password_hash: passwordHash,
      starts_at: toJST(body.startsAt),
      ends_at: toJST(body.endsAt),
      target_fish: body.targetFish ?? [],
      status: body.status ?? 'active',
      created_by: user.id,
    })
    .select('id')
    .single()

  if (error || !data) {
    console.error(error)
    return NextResponse.json({ error: '大会の作成に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ tournamentId: data.id })
}
