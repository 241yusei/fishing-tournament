import Link from 'next/link'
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
      <header className="border-b border-[#F2F4EF]/10">
        <div className="max-w-lg mx-auto px-4 pt-14 pb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-full scanline pointer-events-none" />
          <p className="label">FISHING TOURNAMENT</p>
          <h1 className="font-display text-7xl leading-[0.9] mt-2">
            <span className="text-[#F2F4EF]">FISH</span>
            <br />
            <span className="text-[#D4FF3F]">BATTLE</span>
          </h1>
          <p className="text-sm text-[#878E83] mt-3 font-medium">
            釣果を投稿して、ランキングの頂点を獲れ。
          </p>
        </div>
      </header>

      <main className="px-4 py-8 max-w-lg mx-auto space-y-3">
        {isSetupNeeded ? (
          <div className="panel rounded-sm p-6 space-y-4">
            <p className="label text-amber-300">SETUP REQUIRED</p>
            <p className="font-bold text-[#F2F4EF]">Supabase の設定をして本番環境を構築してください</p>
            <ol className="text-sm text-[#878E83] space-y-2 list-decimal list-inside">
              <li>app.supabase.com でプロジェクトを作成</li>
              <li><code className="bg-white/10 px-1">.env.local.example</code> → <code className="bg-white/10 px-1">.env.local</code> にコピーして入力</li>
              <li><code className="bg-white/10 px-1">supabase/migrations/</code> の SQL を順番に実行</li>
              <li>管理者アカウントを <code className="bg-white/10 px-1">admin_profiles</code> テーブルに登録</li>
            </ol>
            <Link href="/admin" className="block border border-[#F2F4EF]/20 px-4 py-3 text-sm text-[#D4FF3F] font-bold text-center hover:border-[#D4FF3F] transition-colors">
              管理者ページを確認する →
            </Link>
          </div>
        ) : tournaments.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-5xl text-[#1E211C]">NO GAMES</p>
            <p className="text-sm text-[#878E83] mt-2">現在開催中の大会はありません</p>
            <Link href="/admin/dashboard" className="mt-4 inline-block text-sm text-[#D4FF3F] underline underline-offset-4">
              管理者ページで大会を作成する
            </Link>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <p className="label pt-2 pb-1 text-[#D4FF3F]">— ENTRY OPEN</p>
            )}
            {active.map((t, i) => (
              <TournamentCard key={t.id} t={t} delay={i * 0.06} />
            ))}
            {ended.length > 0 && (
              <p className="label pt-6 pb-1">— ARCHIVES</p>
            )}
            {ended.map((t, i) => (
              <TournamentCard key={t.id} t={t} delay={i * 0.06} />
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
    <Link href={`/tournament/${t.id}`} className="block animate-fade-up" style={{ animationDelay: `${delay}s` }}>
      <div
        className={`panel rounded-sm p-5 transition-colors active:scale-[0.99] ${
          isActive ? 'hover:border-[#D4FF3F]/60' : 'opacity-50 hover:opacity-80'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-[#F2F4EF] leading-snug">{t.name}</h2>
            {t.description && (
              <p className="text-sm text-[#878E83] mt-1 line-clamp-2">{t.description}</p>
            )}
            <p className="text-[11px] text-[#5A5F56] mt-3 font-medium tracking-wide">
              {formatDate(t.starts_at)} — {formatDate(t.ends_at)}
            </p>
          </div>
          <Badge variant={t.status as 'active' | 'ended' | 'draft'} className="flex-shrink-0" />
        </div>
        <p className={`mt-3 text-xs font-black tracking-[0.2em] ${isActive ? 'text-[#D4FF3F]' : 'text-[#5A5F56]'}`}>
          {isActive ? 'VIEW & ENTRY →' : 'RESULT →'}
        </p>
      </div>
    </Link>
  )
}
