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
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id } = await params
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('tournaments')
    .select('id, name, starts_at, ends_at, status')
    .eq('id', id)
    .single()

  if (!data) return NextResponse.json({ error: '大会が見つかりません' }, { status: 404 })
  return NextResponse.json({ tournament: data })
}
