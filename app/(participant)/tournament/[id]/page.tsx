import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export const dynamic = 'force-dynamic'
import { createAdminClient } from '@/lib/supabase/admin'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Countdown } from '@/components/tournament/Countdown'
import { formatDate } from '@/lib/utils'
import { Tournament } from '@/lib/types'

export default async function TournamentTopPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getTournamentSession(id)
  if (!session.valid) redirect(`/join?tournamentId=${id}`)

  const supabase = createAdminClient()
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('id, name, description, starts_at, ends_at, status, target_fish')
    .eq('id', id)
    .single()

  if (!tournament) redirect('/')

  const t = tournament as Tournament

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      {/* ヒーロー */}
      <div className="relative overflow-hidden rounded-2xl glass p-6 mb-4 animate-fade-up">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-cyan-400/10 blur-2xl pointer-events-none" />
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-black leading-tight tracking-tight text-white">{t.name}</h1>
          <Badge variant={t.status as 'active' | 'ended'} className="flex-shrink-0 mt-1" />
        </div>
        {t.description && <p className="text-gray-400 text-sm mt-2">{t.description}</p>}
        <p className="text-gray-400 text-xs mt-3">
          📅 {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
        </p>
        {t.target_fish.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {t.target_fish.map((f) => (
              <span key={f} className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-400/10 text-cyan-300 border border-cyan-400/25">
                🐟 {f}
              </span>
            ))}
          </div>
        )}
        <p className="text-sm mt-4 font-bold">
          <span className="text-gradient">⚡ {session.participantName}</span>
          <span className="text-gray-300"> さん、エントリー中</span>
        </p>
      </div>

      {/* カウントダウン */}
      <div className="mb-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <Countdown startsAt={t.starts_at} endsAt={t.ends_at} />
      </div>

      <div className="space-y-3 animate-fade-up" style={{ animationDelay: '0.2s' }}>
        {t.status === 'active' ? (
          <Link href={`/tournament/${id}/post`} className="block">
            <Button variant="gold" size="lg" className="w-full justify-center gap-2">
              🎣 釣果を投稿する
            </Button>
          </Link>
        ) : (
          <div className="glass rounded-xl px-4 py-3 text-center text-sm text-gray-400">
            この大会の投稿受付は終了しました
          </div>
        )}
        <Link href={`/tournament/${id}/ranking`} className="block">
          <Button variant="primary" size="lg" className="w-full justify-center gap-2">
            🏆 ランキングを見る
          </Button>
        </Link>
        <Link href={`/tournament/${id}/my`} className="block">
          <Button variant="secondary" size="md" className="w-full justify-center gap-2">
            📸 自分の釣果一覧
          </Button>
        </Link>
      </div>
    </div>
  )
}
