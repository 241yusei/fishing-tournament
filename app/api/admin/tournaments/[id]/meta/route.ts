import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { normalizePassword } from '@/lib/auth/password'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const adminSb = createAdminClient()
  const { data } = await adminSb.from('admin_profiles').select('id').eq('id', user.id).single()
  return data ? user : null
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id } = await params
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('tournaments')
    .select('id, name, description, starts_at, ends_at, target_fish, status')
    .eq('id', id)
    .single()

  if (!data) return NextResponse.json({ error: '大会が見つかりません' }, { status: 404 })
  return NextResponse.json({ tournament: data })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id } = await params
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: '入力が不正です' }, { status: 400 })

  if (!body.name?.trim() || !body.startsAt || !body.endsAt) {
    return NextResponse.json({ error: '必須項目を入力してください' }, { status: 400 })
  }
  if (new Date(body.startsAt) >= new Date(body.endsAt)) {
    return NextResponse.json({ error: '終了日時は開始日時より後に設定してください' }, { status: 400 })
  }
  if (body.status && !['draft', 'active', 'ended'].includes(body.status)) {
    return NextResponse.json({ error: '公開設定が不正です' }, { status: 400 })
  }

  const update: Record<string, unknown> = {
    name: body.name.trim(),
    description: body.description ?? null,
    starts_at: body.startsAt,
    ends_at: body.endsAt,
    target_fish: body.targetFish ?? [],
    updated_at: new Date().toISOString(),
  }
  if (body.status) update.status = body.status
  // パスワードは入力があったときのみ再設定（空欄なら据え置き）
  if (typeof body.password === 'string' && body.password.length > 0) {
    update.password_hash = await bcrypt.hash(normalizePassword(body.password), 12)
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('tournaments').update(update).eq('id', id)

  if (error) {
    console.error(error)
    return NextResponse.json({ error: '大会の更新に失敗しました' }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id } = await params
  const supabase = createAdminClient()
  // tournament_sessions / posts は ON DELETE CASCADE で一緒に削除される
  const { error } = await supabase.from('tournaments').delete().eq('id', id)

  if (error) {
    console.error(error)
    return NextResponse.json({ error: '大会の削除に失敗しました' }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}
