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
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-10 pb-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">参加者一覧</h1>
          <Button variant="secondary" size="sm" className="border-white text-white hover:bg-white/10" onClick={downloadCsv}>
            CSV出力
          </Button>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto">
        {loading && <p className="text-center py-16 text-gray-400 animate-pulse">読み込み中...</p>}

        <p className="text-sm text-gray-500 mb-4">参加者数: {participants.length}人</p>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {participants.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between px-5 py-4 border-b last:border-0 border-gray-50"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#2E7D7E]/10 text-[#2E7D7E] flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </span>
                <p className="font-medium text-[#2C2C2C]">{p.participant_name}</p>
              </div>
              <p className="text-xs text-gray-400">{formatDateTime(p.joined_at)}</p>
            </div>
          ))}
          {!loading && participants.length === 0 && (
            <p className="text-center py-12 text-gray-400">参加者がいません</p>
          )}
        </div>
      </main>
    </div>
  )
}
