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
      <header className="border-b border-[#F2F4EF]/10">
        <div className="max-w-2xl mx-auto px-4 pt-12 pb-6 flex items-end justify-between">
          <div>
            <p className="label">ADMIN CONSOLE</p>
            <h1 className="font-display text-5xl leading-none mt-1 text-[#F2F4EF]">
              ANG<span className="text-[#D4FF3F]">LERS</span>
            </h1>
          </div>
          <Button variant="secondary" size="sm" onClick={downloadCsv}>
            CSV出力
          </Button>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto">
        {loading && <p className="text-center py-16 text-[#5A5F56] animate-pulse text-sm">LOADING...</p>}

        <p className="label mb-4">TOTAL — {participants.length}人</p>

        <div className="panel rounded-sm overflow-hidden">
          {participants.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between px-5 py-3.5 border-b last:border-0 border-[#F2F4EF]/8"
            >
              <div className="flex items-center gap-4">
                <span className="font-display text-xl text-[#5A5F56] w-8 text-right">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="font-bold text-[#F2F4EF]">{p.participant_name}</p>
              </div>
              <p className="text-[11px] text-[#5A5F56]">{formatDateTime(p.joined_at)}</p>
            </div>
          ))}
          {!loading && participants.length === 0 && (
            <p className="text-center py-12 text-[#5A5F56] text-sm">参加者がいません</p>
          )}
        </div>
      </main>
    </div>
  )
}
