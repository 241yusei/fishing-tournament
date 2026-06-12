import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { Tournament } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function getTournaments(): Promise<Tournament[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return []
  }
  try {
    const { createAdminClient } = await import('@/lib/supabase/admin')
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('tournaments')
      .select('id, name, description, starts_at, ends_at, status, target_fish')
      .neq('status', 'draft')
      .order('starts_at', { ascending: false })
    return (data ?? []) as Tournament[]
  } catch {
    return []
  }
}

export default async function HomePage() {
  const tournaments = await getTournaments()
  const isSetupNeeded = !process.env.NEXT_PUBLIC_SUPABASE_URL
  const active = tournaments.filter((t) => t.status === 'active')
  const ended = tournaments.filter((t) => t.status !== 'active')

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden px-4 pt-14 pb-10">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[480px] h-[280px] rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />
        <div className="max-w-lg mx-auto relative">
          <p className="text-[11px] font-black tracking-[0.3em] text-cyan-400 mb-1">FISHING BATTLE</p>
          <h1 className="text-4xl font-black tracking-tight leading-tight">
            🎣 <span className="text-gradient">釣り大会</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            釣果を投稿してランキングの頂点を目指せ
          </p>
        </div>
      </header>

      <main className="px-4 pb-12 max-w-lg mx-auto space-y-4">
        {isSetupNeeded ? (
          <Card className="p-6 space-y-4 border-amber-400/30">
            <div className="flex items-center gap-3">
              <span className="text-3xl">⚙️</span>
              <div>
                <p className="font-bold text-white">セットアップが必要です</p>
                <p className="text-sm text-gray-400">Supabase の設定をして本番環境を構築してください</p>
              </div>
            </div>
            <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
              <li>app.supabase.com でプロジェクトを作成</li>
              <li><code className="bg-white/10 px-1 rounded">.env.local.example</code> → <code className="bg-white/10 px-1 rounded">.env.local</code> にコピーして入力</li>
              <li><code className="bg-white/10 px-1 rounded">supabase/migrations/</code> の SQL を順番に実行</li>
              <li>管理者アカウントを <code className="bg-white/10 px-1 rounded">admin_profiles</code> テーブルに登録</li>
            </ol>
            <Link href="/admin" className="block">
              <div className="glass rounded-xl px-4 py-3 text-sm text-cyan-300 font-bold text-center hover:bg-white/10 transition-colors">
                → 管理者ページを確認する
              </div>
            </Link>
          </Card>
        ) : tournaments.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-5xl mb-4 animate-float">🎣</p>
            <p className="text-lg font-bold text-gray-300">現在開催中の大会はありません</p>
            <Link href="/admin/dashboard" className="mt-4 inline-block text-sm text-cyan-400 underline">
              管理者ページで大会を作成する
            </Link>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <p className="text-xs font-black tracking-widest text-cyan-400 pt-2">⚡ ENTRY OPEN — 開催中の大会</p>
            )}
            {active.map((t, i) => (
              <TournamentCard key={t.id} t={t} delay={i * 0.08} />
            ))}
            {ended.length > 0 && (
              <p className="text-xs font-black tracking-widest text-gray-500 pt-4">ARCHIVES — 終了した大会</p>
            )}
            {ended.map((t, i) => (
              <TournamentCard key={t.id} t={t} delay={i * 0.08} />
            ))}
          </>
        )}
      </main>
    </div>
  )
}

function TournamentCard({ t, delay }: { t: Tournament; delay: number }) {
  const isActive = t.status === 'active'
  return (
    <Link href={`/join?tournamentId=${t.id}`} className="block animate-fade-up" style={{ animationDelay: `${delay}s` }}>
      <Card
        className={`p-5 transition-all cursor-pointer active:scale-[0.98] hover:bg-white/10 ${
          isActive ? 'border-cyan-400/30' : 'opacity-70'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-white truncate">{t.name}</h2>
            {t.description && (
              <p className="text-sm text-gray-400 mt-1 line-clamp-2">{t.description}</p>
            )}
            <p className="text-xs text-gray-500 mt-2">
              📅 {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
            </p>
          </div>
          <Badge variant={t.status as 'active' | 'ended' | 'draft'} className="flex-shrink-0" />
        </div>
        {isActive && (
          <p className="mt-3 text-sm font-bold text-cyan-300">→ タップしてエントリー</p>
        )}
      </Card>
    </Link>
  )
}
