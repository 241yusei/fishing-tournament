'use client'

import { useState } from 'react'
import Image from 'next/image'
import { RankingEntry } from '@/lib/types'
import { MedalBadge } from './MedalBadge'
import { formatDateTime } from '@/lib/utils'

export function RankingCard({ entry }: { entry: RankingEntry }) {
  const [imgOpen, setImgOpen] = useState(false)
  const isNew = entry.is_new ?? false
  const isTop3 = entry.rank <= 3

  return (
    <>
      <div
        className={`flex items-center gap-3 p-4 rounded-2xl glass ${
          entry.rank === 1 ? 'border-amber-400/40 bg-amber-400/5' : ''
        }`}
      >
        <div className="flex-shrink-0 flex items-center justify-center w-12">
          <MedalBadge rank={entry.rank} />
        </div>
        <button
          onClick={() => setImgOpen(true)}
          className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-white/5 ${
            isTop3 ? 'ring-2 ring-offset-2 ring-offset-[#060E1C] ' + (entry.rank === 1 ? 'ring-amber-400/70' : entry.rank === 2 ? 'ring-gray-300/50' : 'ring-orange-400/50') : ''
          }`}
          aria-label="写真を拡大"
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
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-base font-bold text-white truncate">{entry.participant_name}</p>
            {isNew && (
              <span className="flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-black bg-cyan-400/20 text-cyan-300 border border-cyan-400/40">
                NEW
              </span>
            )}
          </div>
          <p className={`font-black text-2xl tracking-tight ${entry.rank === 1 ? 'text-gradient-gold' : 'text-gradient'}`}>
            {entry.fish_length_cm}
            <span className="text-sm font-bold ml-0.5">cm</span>
          </p>
          <p className="text-xs text-gray-400 truncate">{entry.fish_species}・{entry.location}</p>
          <p className="text-[10px] text-gray-500">{formatDateTime(entry.created_at)}</p>
        </div>
      </div>

      {imgOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setImgOpen(false)}
        >
          <div className="relative max-w-lg w-full">
            <Image
              src={entry.photo_url}
              alt={`${entry.participant_name}の釣果`}
              width={800}
              height={600}
              className="w-full rounded-2xl object-contain"
              unoptimized
            />
            <div className="absolute bottom-3 left-3 glass rounded-xl px-3 py-1.5 text-sm font-bold text-white">
              {entry.participant_name}・{entry.fish_length_cm}cm
            </div>
            <button
              className="absolute top-3 right-3 bg-white/15 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl"
              onClick={() => setImgOpen(false)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}
