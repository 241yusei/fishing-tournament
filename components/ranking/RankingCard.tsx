'use client'

import { useState } from 'react'
import Image from 'next/image'
import { RankingEntry } from '@/lib/types'
import { MedalBadge } from './MedalBadge'
import { formatDateTime } from '@/lib/utils'

export function RankingCard({ entry }: { entry: RankingEntry }) {
  const [imgOpen, setImgOpen] = useState(false)
  const isNew = entry.is_new ?? false

  return (
    <>
      <div className="flex items-center gap-4 px-4 py-3 border-b border-[#F2F4EF]/8">
        <div className="flex-shrink-0 w-10 text-right">
          <MedalBadge rank={entry.rank} />
        </div>
        <button
          onClick={() => setImgOpen(true)}
          className="flex-shrink-0 w-14 h-14 rounded-sm overflow-hidden bg-[#121410]"
          aria-label="写真を拡大"
        >
          <Image
            src={entry.photo_url}
            alt={`${entry.participant_name}の釣果`}
            width={56}
            height={56}
            className="w-full h-full object-cover"
            unoptimized
          />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-[#F2F4EF] truncate">{entry.participant_name}</p>
            {isNew && (
              <span className="flex-shrink-0 clip-tag bg-[#D4FF3F] text-[#0A0B09] px-1.5 pr-2.5 py-px text-[9px] font-black tracking-widest">
                NEW
              </span>
            )}
          </div>
          <p className="text-xs text-[#878E83] truncate mt-0.5">
            {entry.fish_species}・{entry.location}
          </p>
          <p className="text-[10px] text-[#5A5F56]">{formatDateTime(entry.created_at)}</p>
        </div>
        <div className="flex-shrink-0 text-right">
          <p className="font-display text-3xl leading-none text-[#F2F4EF]">
            {entry.fish_length_cm}
            <span className="text-sm text-[#878E83] ml-1">cm</span>
          </p>
        </div>
      </div>

      {imgOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setImgOpen(false)}
        >
          <div className="relative max-w-lg w-full">
            <Image
              src={entry.photo_url}
              alt={`${entry.participant_name}の釣果`}
              width={800}
              height={600}
              className="w-full rounded-sm object-contain"
              unoptimized
            />
            <div className="absolute bottom-3 left-3 bg-[#0A0B09]/90 border border-[#F2F4EF]/15 px-3 py-1.5 text-sm font-bold text-[#F2F4EF]">
              <span className="font-display text-[#D4FF3F] mr-2">{String(entry.rank).padStart(2, '0')}</span>
              {entry.participant_name}・{entry.fish_length_cm}cm
            </div>
            <button
              className="absolute top-3 right-3 bg-[#0A0B09]/80 border border-[#F2F4EF]/20 text-white w-10 h-10 flex items-center justify-center text-lg"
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
