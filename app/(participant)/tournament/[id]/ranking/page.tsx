'use client'

import { use, useEffect, useState, useMemo } from 'react'
import { RankingCard } from '@/components/ranking/RankingCard'
import { Podium } from '@/components/ranking/Podium'
import { RankingEntry } from '@/lib/types'

interface RankingStats {
  total_posts: number
  participants: number
  top_length_cm: number | null
}

const REFRESH_INTERVAL_MS = 30_000

export default function RankingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [ranking, setRanking] = useState<RankingEntry[]>([])
  const [stats, setStats] = useState<RankingStats | null>(null)
  const [speciesFilter, setSpeciesFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  useEffect(() => {
    const load = () =>
      fetch(`/api/tournaments/${id}/ranking`)
        .then((r) => r.json())
        .then((data) => {
          if (data.error) {
            setError(data.error)
          } else {
            setError('')
            setRanking(data.ranking)
            setStats(data.stats ?? null)
            setUpdatedAt(new Date())
          }
        })
        .catch(() => setError('通信エラーが発生しました'))
        .finally(() => setLoading(false))

    const initial = setTimeout(load, 0)
    const timer = setInterval(load, REFRESH_INTERVAL_MS)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
    }
  }, [id])

  const speciesList = useMemo(
    () => Array.from(new Set(ranking.map((e) => e.fish_species))),
    [ranking]
  )

  const filtered = useMemo(() => {
    if (speciesFilter === 'all') return ranking
    return ranking
      .filter((e) => e.fish_species === speciesFilter)
      .map((e, i) => ({ ...e, rank: i + 1 }))
  }, [ranking, speciesFilter])

  const top3 = filtered.slice(0, 3)
  const rest = filtered.slice(3)

  return (
    <div className="max-w-lg mx-auto">
      <header className="px-4 pt-10 pb-4 border-b border-[#F2F4EF]/10">
        <div className="flex items-end justify-between">
          <h1 className="font-display text-5xl leading-none text-[#F2F4EF]">
            RANK<span className="text-[#D4FF3F]">ING</span>
          </h1>
          <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-[#5A5F56] pb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF3F] animate-live" />
            {updatedAt
              ? `UPDATED ${updatedAt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}`
              : 'AUTO REFRESH'}
          </div>
        </div>
        <p className="text-[11px] text-[#5A5F56] mt-2">1人につきベスト記録1匹でランキング・30秒ごとに自動更新</p>

        {stats && (
          <div className="grid grid-cols-3 mt-4 border border-[#F2F4EF]/10 divide-x divide-[#F2F4EF]/10">
            <StatBox label="ANGLERS" value={`${stats.participants}`} />
            <StatBox label="CATCHES" value={`${stats.total_posts}`} />
            <StatBox label="TOP SIZE" value={stats.top_length_cm != null ? `${stats.top_length_cm}` : '--'} volt />
          </div>
        )}
      </header>

      <div className="px-4 pt-5">
        {speciesList.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4">
            {['all', ...speciesList].map((s) => (
              <button
                key={s}
                onClick={() => setSpeciesFilter(s)}
                className={`flex-shrink-0 px-3 py-1 text-[11px] font-black tracking-wider border transition-colors ${
                  speciesFilter === s
                    ? 'bg-[#D4FF3F] text-[#0A0B09] border-[#D4FF3F]'
                    : 'text-[#878E83] border-[#F2F4EF]/15'
                }`}
              >
                {s === 'all' ? 'ALL' : s}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="text-center py-16 text-[#5A5F56] animate-pulse text-sm">LOADING...</div>
        )}

        {error && (
          <div className="border border-[#FF5A48]/50 text-[#FF5A48] px-4 py-3 text-sm">{error}</div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="font-display text-5xl text-[#1E211C]">NO CATCH YET</p>
            <p className="text-sm text-[#878E83] mt-2">最初の1匹を釣り上げてリーダーになろう</p>
          </div>
        )}

        {!loading && !error && top3.length > 0 && (
          <div className="mb-5">
            <Podium entries={top3} />
          </div>
        )}

        {rest.length > 0 && (
          <div className="border-t border-[#F2F4EF]/8 pb-4">
            {rest.map((entry) => (
              <RankingCard key={entry.post_id} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatBox({ label, value, volt }: { label: string; value: string; volt?: boolean }) {
  return (
    <div className="px-3 py-2.5">
      <p className="text-[9px] font-black tracking-[0.2em] text-[#5A5F56]">{label}</p>
      <p className={`font-display text-3xl leading-none mt-1 ${volt ? 'text-[#D4FF3F]' : 'text-[#F2F4EF]'}`}>
        {value}
      </p>
    </div>
  )
}
