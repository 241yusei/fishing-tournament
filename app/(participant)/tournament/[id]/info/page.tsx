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
  const session = await getTournamentSession(id)
  if (!session.valid) redirect(`/join?tournamentId=${id}`)

  const supabase = createAdminClient()
  const { data: tournament } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', id)
    .single()

  if (!tournament) redirect('/')
  const t = tournament as Tournament

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-black tracking-tight mb-4">
        ℹ️ <span className="text-gradient">大会情報</span>
      </h1>

      <div className="glass rounded-2xl p-5 space-y-4 animate-fade-up">
        <div>
          <p className="text-xs font-bold text-gray-500 tracking-wide">大会名</p>
          <p className="text-lg font-black text-white">{t.name}</p>
        </div>
        {t.description && (
          <div>
            <p className="text-xs font-bold text-gray-500 tracking-wide">説明</p>
            <p className="text-base text-gray-300 whitespace-pre-wrap">{t.description}</p>
          </div>
        )}
        <div>
          <p className="text-xs font-bold text-gray-500 tracking-wide">開催期間</p>
          <p className="text-base text-gray-200">
            {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
          </p>
        </div>
        {t.target_fish.length > 0 && (
          <div>
            <p className="text-xs font-bold text-gray-500 tracking-wide mb-1">対象魚種</p>
            <div className="flex flex-wrap gap-1.5">
              {t.target_fish.map((f) => (
                <span key={f} className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-400/10 text-cyan-300 border border-cyan-400/25">
                  🐟 {f}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold text-gray-500 tracking-wide">ステータス</p>
          <Badge variant={t.status as 'active' | 'ended'} />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 tracking-wide">参加者名</p>
          <p className="text-base font-bold text-gradient">{session.participantName}</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-5 mt-4 border-cyan-400/20 animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="font-black text-cyan-300 mb-3">📏 投稿ルール</h2>
        <ul className="space-y-2.5 text-sm text-gray-300">
          <li className="flex gap-2"><span className="text-cyan-400 font-black">1.</span>釣った魚を専用メジャーで計測してください</li>
          <li className="flex gap-2"><span className="text-cyan-400 font-black">2.</span>魚とメジャーが写った写真を撮影してください</li>
          <li className="flex gap-2"><span className="text-cyan-400 font-black">3.</span>投稿はスタッフが確認後、ランキングに反映されます</li>
          <li className="flex gap-2"><span className="text-cyan-400 font-black">4.</span>ランキングは1人につきベスト記録1匹で集計されます</li>
          <li className="flex gap-2"><span className="text-cyan-400 font-black">5.</span>不正と判断された投稿は取り消す場合があります</li>
        </ul>
      </div>
    </div>
  )
}
