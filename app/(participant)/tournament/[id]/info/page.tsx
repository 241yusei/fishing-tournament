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
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-4">ℹ️ 大会情報</h1>

      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div>
          <p className="text-sm text-gray-400">大会名</p>
          <p className="text-lg font-bold text-[#2C2C2C]">{t.name}</p>
        </div>
        {t.description && (
          <div>
            <p className="text-sm text-gray-400">説明</p>
            <p className="text-base text-[#2C2C2C] whitespace-pre-wrap">{t.description}</p>
          </div>
        )}
        <div>
          <p className="text-sm text-gray-400">開催期間</p>
          <p className="text-base text-[#2C2C2C]">
            {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
          </p>
        </div>
        {t.target_fish.length > 0 && (
          <div>
            <p className="text-sm text-gray-400">対象魚種</p>
            <p className="text-base text-[#2C2C2C]">{t.target_fish.join('・')}</p>
          </div>
        )}
        <div className="flex items-center gap-2">
          <p className="text-sm text-gray-400">ステータス</p>
          <Badge variant={t.status as 'active' | 'ended'} />
        </div>
        <div>
          <p className="text-sm text-gray-400">参加者名</p>
          <p className="text-base font-medium text-[#2E7D7E]">{session.participantName}</p>
        </div>
      </div>

      <div className="bg-[#2E7D7E]/5 rounded-2xl p-5 mt-4">
        <h2 className="font-bold text-[#2E7D7E] mb-2">📏 投稿ルール</h2>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>・釣った魚を専用メジャーで計測してください</li>
          <li>・魚とメジャーが写った写真を撮影してください</li>
          <li>・投稿はスタッフが確認後、ランキングに反映されます</li>
          <li>・不正と判断された投稿は取り消す場合があります</li>
        </ul>
      </div>
    </div>
  )
}
