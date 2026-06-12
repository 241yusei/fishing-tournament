import { createAdminClient } from '@/lib/supabase/admin'
import { getTournamentSession } from '@/lib/auth/tournament-session'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { Tournament } from '@/lib/types'

export default async function TournamentInfoPage({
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

  // 閲覧はパスワード不要。参加者名はエントリー済みの場合のみ表示。
  const session = await getTournamentSession(id)

  return (
    <div className="max-w-lg mx-auto">
      <header className="px-4 pt-10 pb-4 border-b border-[#F2F4EF]/10">
        <h1 className="font-display text-5xl leading-none text-[#F2F4EF]">
          INF<span className="text-[#D4FF3F]">O</span>
        </h1>
      </header>

      <div className="px-4 pt-5 space-y-4">
        <div className="panel rounded-sm p-5 space-y-4 animate-fade-up">
          <div>
            <p className="label">TOURNAMENT</p>
            <p className="text-lg font-black text-[#F2F4EF] mt-1">{t.name}</p>
          </div>
          {t.description && (
            <div>
              <p className="label">DESCRIPTION</p>
              <p className="text-sm text-[#B8BDB3] whitespace-pre-wrap mt-1">{t.description}</p>
            </div>
          )}
          <div>
            <p className="label">PERIOD</p>
            <p className="text-sm text-[#B8BDB3] mt-1">
              {formatDate(t.starts_at)} — {formatDate(t.ends_at)}
            </p>
          </div>
          {t.target_fish.length > 0 && (
            <div>
              <p className="label mb-1.5">TARGET</p>
              <div className="flex flex-wrap gap-1.5">
                {t.target_fish.map((f) => (
                  <span key={f} className="px-2 py-0.5 text-[10px] font-bold tracking-wider border border-[#F2F4EF]/20 text-[#B8BDB3]">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <p className="label">STATUS</p>
            <Badge variant={t.status as 'active' | 'ended'} />
          </div>
          {session.valid && (
            <div>
              <p className="label">ANGLER</p>
              <p className="text-base font-black text-[#D4FF3F] mt-1">{session.participantName}</p>
            </div>
          )}
        </div>

        <div className="panel rounded-sm p-5 animate-fade-up" style={{ animationDelay: '0.08s' }}>
          <p className="label text-[#D4FF3F] mb-3">RULES — 投稿ルール</p>
          <ul className="space-y-3 text-sm text-[#B8BDB3]">
            <li className="flex gap-3"><span className="font-display text-[#D4FF3F]">01</span>釣った魚を専用メジャーで計測してください</li>
            <li className="flex gap-3"><span className="font-display text-[#D4FF3F]">02</span>魚とメジャーが写った写真を撮影してください</li>
            <li className="flex gap-3"><span className="font-display text-[#D4FF3F]">03</span>投稿はスタッフが確認後、ランキングに反映されます</li>
            <li className="flex gap-3"><span className="font-display text-[#D4FF3F]">04</span>ランキングは1人につきベスト記録1匹で集計されます</li>
            <li className="flex gap-3"><span className="font-display text-[#D4FF3F]">05</span>不正と判断された投稿は取り消す場合があります</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
