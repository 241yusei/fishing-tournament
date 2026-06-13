import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
import { createAdminClient } from '@/lib/supabase/admin'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Tournament } from '@/lib/types'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin')
  const adminSb = createAdminClient()
  const { data } = await adminSb.from('admin_profiles').select('id').eq('id', user.id).single()
  if (!data) redirect('/admin')
  return user
}

export default async function AdminDashboardPage() {
  const user = await requireAdmin()

  const supabase = createAdminClient()
  const { data: tournaments } = await supabase
    .from('tournaments')
    .select('id, name, starts_at, ends_at, status')
    .order('created_at', { ascending: false })

  // 審査待ち件数を集計
  const { data: pendingCounts } = await supabase
    .from('posts')
    .select('tournament_id')
    .eq('status', 'pending')

  const pendingByTournament = (pendingCounts ?? []).reduce<Record<string, number>>((acc, r) => {
    acc[r.tournament_id] = (acc[r.tournament_id] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-10 pb-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">🎣 管理ダッシュボード</h1>
            <p className="text-white/70 text-sm">{user.email}</p>
          </div>
          <Link href="/admin/tournaments/new">
            <Button variant="secondary" size="sm" className="border-white text-white hover:bg-white/10">
              ＋ 大会作成
            </Button>
          </Link>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto space-y-4">
        {(!tournaments || tournaments.length === 0) ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">📋</p>
            <p>大会がまだ作成されていません</p>
            <Link href="/admin/tournaments/new" className="mt-4 inline-block">
              <Button size="md">最初の大会を作成する</Button>
            </Link>
          </div>
        ) : (
          (tournaments as Tournament[]).map((t) => {
            const pending = pendingByTournament[t.id] ?? 0
            return (
              <div key={t.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-[#2C2C2C] truncate">{t.name}</h2>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
                    </p>
                  </div>
                  <Badge variant={t.status as 'active' | 'ended' | 'draft'} />
                </div>
                {pending > 0 && (
                  <div className="bg-yellow-50 text-yellow-700 rounded-lg px-3 py-2 text-sm font-medium mb-3">
                    ⚠️ 審査待ち: {pending}件
                  </div>
                )}
                <div className="flex gap-2">
                  <Link href={`/admin/tournaments/${t.id}/review`} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full">審査する</Button>
                  </Link>
                  <Link href={`/admin/tournaments/${t.id}/participants`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">参加者</Button>
                  </Link>
                  <Link href={`/admin/tournaments/${t.id}/edit`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">編集</Button>
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </main>
    </div>
  )
}
