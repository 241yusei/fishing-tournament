'use client'

import { use, useEffect, useState } from 'react'
import { RankingCard } from '@/components/ranking/RankingCard'
import { RankingEntry } from '@/lib/types'

export default function RankingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [ranking, setRanking] = useState<RankingEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/tournaments/${id}/ranking`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else setRanking(data.ranking)
      })
      .catch(() => setError('通信エラーが発生しました'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-4">🏆 ランキング</h1>

      {loading && (
        <div className="text-center py-16 text-gray-400 animate-pulse">読み込み中...</div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>
      )}

      {!loading && !error && ranking.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-4">🎣</p>
          <p>まだ投稿がありません</p>
          <p className="text-sm mt-1">最初の釣果を投稿してみましょう！</p>
        </div>
      )}

      <div className="space-y-3">
        {ranking.map((entry) => (
          <RankingCard key={entry.post_id} entry={entry} />
        ))}
      </div>
    </div>
  )
}
