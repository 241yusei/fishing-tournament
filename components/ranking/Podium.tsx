'use client'

import { useState } from 'react'
import Image from 'next/image'
import { RankingEntry } from '@/lib/types'

interface PodiumProps {
  entries: RankingEntry[] // 上位3件(1〜3位)
}

// 1位は写真フルブリードの主役カード、2・3位は2カラムで続く
export function Podium({ entries }: PodiumProps) {
  const [openEntry, setOpenEntry] = useState<RankingEntry | null>(null)
  const first = entries.find((e) => e.rank === 1)
  const runners = entries.filter((e) => e.rank === 2 || e.rank === 3)

  return (
    <>
      {first && (
        <button
          onClick={() => setOpenEntry(first)}
          className="relative block w-full aspect-[16/10] overflow-hidden rounded-sm border border-[#D4FF3F]/40 text-left animate-fade-up"
        >
          <Image
            src={first.photo_url}
            alt={`${first.participant_name}の釣果`}
            fill
            className="object-cover"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B09] via-[#0A0B09]/30 to-transparent" />
          <span className="absolute top-0 left-0 clip-tag bg-[#D4FF3F] text-[#0A0B09] pl-3 pr-5 py-1 text-[11px] font-black tracking-[0.2em]">
            LEADER
          </span>
          <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-5xl leading-none text-[#D4FF3F]">01</p>
              <p className="text-base font-black text-white truncate mt-1">{first.participant_name}</p>
              <p className="text-xs text-[#B8BDB3] truncate">{first.fish_species}・{first.location}</p>
            </div>
            <p className="font-display text-6xl leading-none text-white flex-shrink-0">
              {first.fish_length_cm}
              <span className="text-xl text-[#878E83] ml-1">cm</span>
            </p>
          </div>
        </button>
      )}

      {runners.length > 0 && (
        <div className="grid grid-cols-2 gap-px bg-[#F2F4EF]/8 border border-[#F2F4EF]/8 mt-3 animate-fade-up" style={{ animationDelay: '0.08s' }}>
          {runners.map((e) => (
            <button
              key={e.post_id}
              onClick={() => setOpenEntry(e)}
              className="relative bg-[#0A0B09] p-3 text-left"
            >
              <div className="flex items-center gap-3">
                <span className={`font-display text-3xl leading-none ${e.rank === 2 ? 'text-[#F2F4EF]' : 'text-[#878E83]'}`}>
                  {String(e.rank).padStart(2, '0')}
                </span>
                <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#121410] flex-shrink-0">
                  <Image
                    src={e.photo_url}
                    alt={`${e.participant_name}の釣果`}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                </div>
              </div>
              <p className="text-xs font-bold text-[#F2F4EF] truncate mt-2">{e.participant_name}</p>
              <p className="font-display text-2xl leading-none text-[#F2F4EF] mt-0.5">
                {e.fish_length_cm}<span className="text-xs text-[#878E83] ml-0.5">cm</span>
              </p>
              <p className="text-[10px] text-[#5A5F56] truncate">{e.fish_species}</p>
            </button>
          ))}
        </div>
      )}

      {openEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setOpenEntry(null)}
        >
          <div className="relative max-w-lg w-full">
            <Image
              src={openEntry.photo_url}
              alt={`${openEntry.participant_name}の釣果`}
              width={800}
              height={600}
              className="w-full rounded-sm object-contain"
              unoptimized
            />
            <div className="absolute bottom-3 left-3 bg-[#0A0B09]/90 border border-[#F2F4EF]/15 px-3 py-1.5 text-sm font-bold text-[#F2F4EF]">
              <span className="font-display text-[#D4FF3F] mr-2">{String(openEntry.rank).padStart(2, '0')}</span>
              {openEntry.participant_name}・{openEntry.fish_length_cm}cm
            </div>
            <button
              className="absolute top-3 right-3 bg-[#0A0B09]/80 border border-[#F2F4EF]/20 text-white w-10 h-10 flex items-center justify-center text-lg"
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
