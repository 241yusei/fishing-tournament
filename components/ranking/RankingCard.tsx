'use client'

import { useState } from 'react'
import Image from 'next/image'
import { RankingEntry } from '@/lib/types'
import { MedalBadge } from './MedalBadge'
import { formatDateTime } from '@/lib/utils'

export function RankingCard({ entry }: { entry: RankingEntry }) {
  const [imgOpen, setImgOpen] = useState(false)

  return (
    <>
      <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex-shrink-0 flex items-center justify-center w-12">
          <MedalBadge rank={entry.rank} />
        </div>
        <button
          onClick={() => setImgOpen(true)}
          className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gray-100"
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
          <p className="text-lg font-bold text-[#2C2C2C] truncate">{entry.participant_name}</p>
          <p className="text-[#2E7D7E] font-semibold text-xl">{entry.fish_length_cm} cm</p>
          <p className="text-sm text-gray-500 truncate">{entry.fish_species}・{entry.location}</p>
          <p className="text-xs text-gray-400">{formatDateTime(entry.created_at)}</p>
        </div>
      </div>

      {imgOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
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
            <button
              className="absolute top-3 right-3 bg-white/20 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl"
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
