'use client'

import { useState } from 'react'
import Image from 'next/image'
import { RankingEntry } from '@/lib/types'

interface PodiumProps {
  entries: RankingEntry[] // 上位3件（1〜3位）
}

const podiumConfig = [
  // 表示順: 2位（左）→ 1位（中央）→ 3位（右）
  { rank: 2, height: 'h-20', photo: 'w-16 h-16', ring: 'ring-gray-300/60', bar: 'bg-gradient-to-t from-gray-500/20 to-gray-300/30', medal: '🥈' },
  { rank: 1, height: 'h-28', photo: 'w-20 h-20', ring: 'ring-amber-400', bar: 'bg-gradient-to-t from-amber-500/20 to-amber-300/40', medal: '👑' },
  { rank: 3, height: 'h-16', photo: 'w-16 h-16', ring: 'ring-orange-400/60', bar: 'bg-gradient-to-t from-orange-500/20 to-orange-300/30', medal: '🥉' },
]

export function Podium({ entries }: PodiumProps) {
  const [openEntry, setOpenEntry] = useState<RankingEntry | null>(null)
  const byRank = new Map(entries.map((e) => [e.rank, e]))

  return (
    <>
      <div className="flex items-end justify-center gap-3 px-2">
        {podiumConfig.map(({ rank, height, photo, ring, bar, medal }) => {
          const entry = byRank.get(rank)
          if (!entry) return <div key={rank} className="flex-1" />
          return (
            <div key={rank} className="flex-1 flex flex-col items-center animate-fade-up" style={{ animationDelay: `${rank * 0.1}s` }}>
              <span className={`mb-1 ${rank === 1 ? 'text-2xl' : 'text-lg'}`}>{medal}</span>
              <button
                onClick={() => setOpenEntry(entry)}
                className={`${photo} rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-[#060E1C] ${ring} ${rank === 1 ? 'glow-gold' : ''}`}
                aria-label={`${entry.participant_name}の写真を拡大`}
              >
                <Image
                  src={entry.photo_url}
                  alt={`${entry.participant_name}の釣果`}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </button>
              <p className="mt-2 text-xs font-bold text-white truncate max-w-full px-1">
                {entry.participant_name}
              </p>
              <p className={`font-black tracking-tight ${rank === 1 ? 'text-xl text-gradient-gold' : 'text-base text-gradient'}`}>
                {entry.fish_length_cm}<span className="text-[10px] font-bold">cm</span>
              </p>
              <p className="text-[10px] text-gray-500 truncate max-w-full px-1 mb-2">{entry.fish_species}</p>
              <div className={`w-full ${height} ${bar} rounded-t-xl border border-white/10 border-b-0 flex items-start justify-center pt-2`}>
                <span className="text-2xl font-black text-white/30">{rank}</span>
              </div>
            </div>
          )
        })}
      </div>

      {openEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setOpenEntry(null)}
        >
          <div className="relative max-w-lg w-full">
            <Image
              src={openEntry.photo_url}
              alt={`${openEntry.participant_name}の釣果`}
              width={800}
              height={600}
              className="w-full rounded-2xl object-contain"
              unoptimized
            />
            <div className="absolute bottom-3 left-3 glass rounded-xl px-3 py-1.5 text-sm font-bold text-white">
              {openEntry.rank}位 {openEntry.participant_name}・{openEntry.fish_length_cm}cm
            </div>
            <button
              className="absolute top-3 right-3 bg-white/15 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl"
              onClick={() => setOpenEntry(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}
