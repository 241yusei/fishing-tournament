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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: '認証が必要です' }, { status: 401 })

  const { id: postId } = await params
  const body = await req.json().catch(() => null)

  if (!body?.action || !['approve', 'reject'].includes(body.action)) {
    return NextResponse.json({ error: 'action は approve または reject を指定してください' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('posts')
    .update({
      status: body.action === 'approve' ? 'approved' : 'rejected',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      reject_reason: body.action === 'reject' ? (body.rejectReason ?? null) : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', postId)

  if (error) {
    console.error(error)
    return NextResponse.json({ error: '審査に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
