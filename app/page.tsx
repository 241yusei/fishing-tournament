import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { Tournament } from '@/lib/types'

export default async function HomePage() {
  const supabase = createAdminClient()
  const { data: tournaments } = await supabase
    .from('tournaments')
    .select('id, name, description, starts_at, ends_at, status')
    .neq('status', 'draft')
    .order('starts_at', { ascending: false })

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-12 pb-8">
        <h1 className="text-2xl font-bold">🎣 釣り大会</h1>
        <p className="text-[#2E7D7E]/80 text-sm mt-1 text-white/70">
          参加したい大会を選んでください
        </p>
      </header>

      <main className="px-4 py-6 max-w-lg mx-auto space-y-4">
        {(!tournaments || tournaments.length === 0) ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">🎣</p>
            <p className="text-lg">現在開催中の大会はありません</p>
          </div>
        ) : (
          (tournaments as Tournament[]).map((t) => (
            <Link key={t.id} href={`/join?tournamentId=${t.id}`}>
              <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer active:scale-[0.98]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-[#2C2C2C] truncate">{t.name}</h2>
                    {t.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{t.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      {formatDate(t.starts_at)} 〜 {formatDate(t.ends_at)}
                    </p>
                  </div>
                  <Badge variant={t.status as 'active' | 'ended' | 'draft'} className="flex-shrink-0" />
                </div>
              </Card>
            </Link>
          ))
        )}
      </main>
    </div>
  )
}
