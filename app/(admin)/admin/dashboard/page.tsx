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

  // 審査待ち・参加者数を集計
  const [{ data: pendingCounts }, { data: sessionCounts }] = await Promise.all([
    supabase.from('posts').select('tournament_id').eq('status', 'pending'),
    supabase.from('tournament_sessions').select('tournament_id'),
  ])

  const countBy = (rows: { tournament_id: string }[] | null) =>
    (rows ?? []).reduce<Record<string, number>>((acc, r) => {
      acc[r.tournament_id] = (acc[r.tournament_id] ?? 0) + 1
      return acc
    }, {})

  const pendingByTournament = countBy(pendingCounts)
  const participantsByTournament = countBy(sessionCounts)
  const totalPending = (pendingCounts ?? []).length

  return (
    <div className="min-h-screen">
      <header className="px-4 pt-12 pb-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black tracking-[0.3em] text-cyan-400">ADMIN</p>
            <h1 className="text-2xl font-black tracking-tight">
              🎣 <span className="text-gradient">管理ダッシュボード</span>
            </h1>
            <p className="text-gray-500 text-xs mt-1">{user.email}</p>
          </div>
          <Link href="/admin/tournaments/new">
            <Button variant="primary" size="sm">＋ 大会作成</Button>
          </Link>
        </div>
      </header>

      <main className="px-4 pb-12 max-w-2xl mx-auto space-y-4">
        {totalPending > 0 && (
          <div className="glass rounded-xl px-4 py-3 border-amber-400/40 flex items-center gap-2 text-sm font-bold text-amber-300">
            ⚠️ 全大会で審査待ちが {totalPending} 件あります
          </div>
        )}

        {(!tournaments || tournaments.length === 0) ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-5xl mb-4 animate-float">📋</p>
            <p className="font-bold text-gray-300">大会がまだ作成されていません</p>
            <Link href="/admin/tournaments/new" className="mt-4 inline-block">
              <Button size="md">最初の大会を作成する</Button>
            </Link>
          </div>
        ) : (
          (tournaments as Tournament[]).map((t) => {
            const pending = pendingByTournament[t.id] ?? 0
            const participants = participantsByTournament[t.id] ?? 0
            return (
              <div key={t.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-black text-white truncate">{t.name}</h2>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}・参加 {participants} 人
                    </p>
                  </div>
                  <Badge variant={t.status as 'active' | 'ended' | 'draft'} />
                </div>
                {pending > 0 && (
                  <div className="bg-amber-400/10 border border-amber-400/30 text-amber-300 rounded-lg px-3 py-2 text-sm font-bold mb-3">
                    ⚠️ 審査待ち: {pending}件
                  </div>
                )}
                <div className="flex gap-2">
                  <Link href={`/admin/tournaments/${t.id}/review`} className="flex-1">
                    <Button variant={pending > 0 ? 'gold' : 'primary'} size="sm" className="w-full">
                      審査する{pending > 0 ? ` (${pending})` : ''}
                    </Button>
                  </Link>
                  <Link href={`/admin/tournaments/${t.id}/participants`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">参加者</Button>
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
