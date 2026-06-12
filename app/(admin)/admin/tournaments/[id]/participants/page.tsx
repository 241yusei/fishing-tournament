'use client'

import { use, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/utils'

interface Participant {
  participant_name: string
  joined_at: string
}

export default function ParticipantsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/admin/tournaments/${id}/participants`)
      .then((r) => r.json())
      .then((data) => setParticipants(data.participants ?? []))
      .finally(() => setLoading(false))
  }, [id])

  function downloadCsv() {
    window.location.href = `/api/admin/tournaments/${id}/participants?format=csv`
  }

  return (
    <div className="min-h-screen">
      <header className="px-4 pt-12 pb-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black tracking-[0.3em] text-cyan-400">ADMIN</p>
            <h1 className="text-2xl font-black tracking-tight">
              <span className="text-gradient">参加者一覧</span>
            </h1>
          </div>
          <Button variant="secondary" size="sm" onClick={downloadCsv}>
            CSV出力
          </Button>
        </div>
      </header>

      <main className="px-4 pb-12 max-w-2xl mx-auto">
        {loading && <p className="text-center py-16 text-gray-500 animate-pulse">読み込み中...</p>}

        <p className="text-sm text-gray-400 mb-4 font-bold">参加者数: {participants.length}人</p>

        <div className="glass rounded-2xl overflow-hidden">
          {participants.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between px-5 py-4 border-b last:border-0 border-white/5"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-cyan-400/15 text-cyan-300 flex items-center justify-center text-sm font-black">
                  {i + 1}
                </span>
                <p className="font-bold text-white">{p.participant_name}</p>
              </div>
              <p className="text-xs text-gray-500">{formatDateTime(p.joined_at)}</p>
            </div>
          ))}
          {!loading && participants.length === 0 && (
            <p className="text-center py-12 text-gray-500">参加者がいません</p>
          )}
        </div>
      </main>
    </div>
  )
}
