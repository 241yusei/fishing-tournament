import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export const dynamic = 'force-dynamic'
import { createAdminClient } from '@/lib/supabase/admin'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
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
      <div className="bg-[#2E7D7E] text-white rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold leading-tight">{t.name}</h1>
          <Badge variant={t.status as 'active' | 'ended'} />
        </div>
        {t.description && <p className="text-white/80 text-sm mt-2">{t.description}</p>}
        <p className="text-white/70 text-sm mt-3">
          📅 {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
        </p>
        {t.target_fish.length > 0 && (
          <p className="text-white/70 text-sm mt-1">
            🐟 対象魚種: {t.target_fish.join('・')}
          </p>
        )}
        <p className="text-white/80 text-sm mt-3 font-medium">
          ようこそ、{session.participantName} さん！
        </p>
      </div>

      <div className="space-y-3">
        <Link href={`/tournament/${id}/post`}>
          <Button size="lg" className="w-full text-left justify-center gap-2">
            📤 釣果を投稿する
          </Button>
        </Link>
        <Link href={`/tournament/${id}/ranking`}>
          <Button variant="secondary" size="lg" className="w-full justify-center gap-2">
            🏆 ランキングを見る
          </Button>
        </Link>
        <Link href={`/tournament/${id}/my`}>
          <Button variant="ghost" size="md" className="w-full justify-center gap-2 text-gray-600">
            🎣 自分の投稿一覧
          </Button>
        </Link>
      </div>
    </div>
  )
}
