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

  const supabase = createAdminClient()
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('id, name, description, starts_at, ends_at, status, target_fish')
    .eq('id', id)
    .single()

  if (!tournament) redirect('/')

  const t = tournament as Tournament

  // 閲覧はパスワード不要。セッションがあれば「エントリー済み」として投稿導線を出す。
  const session = await getTournamentSession(id)
  const isEntered = session.valid
  const isActive = t.status === 'active'

  return (
    <div className="max-w-lg mx-auto">
      {/* ヒーロー */}
      <header className="border-b border-[#F2F4EF]/10 px-4 pt-12 pb-6 relative overflow-hidden animate-fade-up">
        <div className="absolute top-0 right-0 w-32 h-full scanline pointer-events-none" />
        <div className="flex items-start justify-between gap-3">
          <p className="label">TOURNAMENT</p>
          <Badge variant={t.status as 'active' | 'ended'} />
        </div>
        <h1 className="text-3xl font-black leading-tight tracking-tight text-[#F2F4EF] mt-2">{t.name}</h1>
        {t.description && <p className="text-sm text-[#878E83] mt-2">{t.description}</p>}
        <p className="text-[11px] text-[#5A5F56] mt-3 font-medium tracking-wide">
          {formatDate(t.starts_at)} — {formatDate(t.ends_at)}
        </p>
        {t.target_fish.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {t.target_fish.map((f) => (
              <span key={f} className="px-2 py-0.5 text-[10px] font-bold tracking-wider border border-[#F2F4EF]/20 text-[#B8BDB3]">
                {f}
              </span>
            ))}
          </div>
        )}
        {isEntered && (
          <p className="mt-4 text-sm font-bold text-[#F2F4EF]">
            <span className="text-[#D4FF3F]">{session.participantName}</span> — エントリー中
          </p>
        )}
      </header>

      <div className="px-4 pt-5 pb-4 space-y-5">
        {/* カウントダウン */}
        <div className="animate-fade-up" style={{ animationDelay: '0.08s' }}>
          <Countdown startsAt={t.starts_at} endsAt={t.ends_at} />
        </div>

        <div className="space-y-3 animate-fade-up" style={{ animationDelay: '0.16s' }}>
          {!isActive ? (
            <div className="panel rounded-sm px-4 py-3 text-center text-sm text-[#878E83]">
              この大会の投稿受付は終了しました
            </div>
          ) : isEntered ? (
            <Link href={`/tournament/${id}/post`} className="block">
              <Button variant="gold" size="lg" className="w-full justify-center">
                釣果を投稿する
              </Button>
            </Link>
          ) : (
            <Link href={`/join?tournamentId=${id}&next=post`} className="block">
              <Button variant="gold" size="lg" className="w-full justify-center">
                エントリーして投稿する
              </Button>
            </Link>
          )}

          <Link href={`/tournament/${id}/ranking`} className="block">
            <Button variant="secondary" size="lg" className="w-full justify-center">
              ランキングを見る
            </Button>
          </Link>

          {isEntered ? (
            <Link href={`/tournament/${id}/my`} className="block">
              <Button variant="ghost" size="md" className="w-full justify-center">
                自分の釣果一覧
              </Button>
            </Link>
          ) : (
            <Link href={`/tournament/${id}/info`} className="block">
              <Button variant="ghost" size="md" className="w-full justify-center">
                大会情報・ルールを見る
              </Button>
            </Link>
          )}
        </div>

        {!isEntered && isActive && (
          <p className="text-center text-[11px] text-[#5A5F56] animate-fade-up" style={{ animationDelay: '0.24s' }}>
            閲覧は自由・釣果の投稿には店頭で配布されるパスワードが必要です
          </p>
        )}
      </div>
    </div>
  )
}
