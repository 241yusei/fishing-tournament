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
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-black tracking-tight">
          🏆 <span className="text-gradient-gold">RANKING</span>
        </h1>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-live" />
          {updatedAt
            ? `${updatedAt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} 更新・30秒ごとに自動更新`
            : '自動更新'}
        </div>
      </div>
      <p className="text-xs text-gray-500 mb-4">1人につきベスト記録1匹でランキングされます</p>

      {stats && (
        <div className="grid grid-cols-3 gap-2 mb-5">
          <StatBox label="参加者" value={`${stats.participants}`} unit="人" />
          <StatBox label="承認釣果" value={`${stats.total_posts}`} unit="匹" />
          <StatBox label="トップ記録" value={stats.top_length_cm != null ? `${stats.top_length_cm}` : '-'} unit="cm" gold />
        </div>
      )}

      {speciesList.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4">
          {['all', ...speciesList].map((s) => (
            <button
              key={s}
              onClick={() => setSpeciesFilter(s)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors border ${
                speciesFilter === s
                  ? 'bg-cyan-400/20 text-cyan-300 border-cyan-400/50'
                  : 'glass text-gray-400 border-white/10'
              }`}
            >
              {s === 'all' ? 'すべて' : s}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-16 text-gray-500 animate-pulse">読み込み中...</div>
      )}

      {error && (
        <div className="bg-red-400/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm">{error}</div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-4 animate-float">🎣</p>
          <p className="text-base font-bold text-gray-300">まだ釣果がありません</p>
          <p className="text-sm mt-1">最初の1匹を釣り上げてヒーローになろう!</p>
        </div>
      )}

      {!loading && !error && top3.length > 0 && (
        <div className="mb-6">
          <Podium entries={top3} />
        </div>
      )}

      <div className="space-y-3 pb-4">
        {rest.map((entry, i) => (
          <div key={entry.post_id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i * 0.05, 0.5)}s` }}>
            <RankingCard entry={entry} />
          </div>
        ))}
      </div>
    </div>
  )
}

function StatBox({ label, value, unit, gold }: { label: string; value: string; unit: string; gold?: boolean }) {
  return (
    <div className="glass rounded-xl px-2 py-3 text-center">
      <p className="text-[10px] text-gray-500 font-bold tracking-wider mb-0.5">{label}</p>
      <p className={`text-xl font-black tracking-tight ${gold ? 'text-gradient-gold' : 'text-gradient'}`}>
        {value}
        <span className="text-[10px] font-bold ml-0.5">{unit}</span>
      </p>
    </div>
  )
}
