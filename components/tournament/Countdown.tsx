'use client'

import { useEffect, useState } from 'react'

interface CountdownProps {
  startsAt: string
  endsAt: string
}

function diffParts(targetMs: number, nowMs: number) {
  const ms = targetMs - nowMs
  if (ms <= 0) return null
  const days = Math.floor(ms / 86_400_000)
  const hours = Math.floor((ms % 86_400_000) / 3_600_000)
  const minutes = Math.floor((ms % 3_600_000) / 60_000)
  const seconds = Math.floor((ms % 60_000) / 1000)
  return { days, hours, minutes, seconds }
}

export function Countdown({ startsAt, endsAt }: CountdownProps) {
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNowMs(Date.now())
    // SSRとのハイドレーション不一致を避けるため初回tickもタイマー経由で行う
    const initial = setTimeout(tick, 0)
    const timer = setInterval(tick, 1000)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
    }
  }, [])

  if (nowMs === null) return <div className="h-[76px]" />

  const startMs = new Date(startsAt).getTime()
  const endMs = new Date(endsAt).getTime()

  let label: string
  let parts: ReturnType<typeof diffParts>
  if (nowMs < startMs) {
    label = 'STARTS IN'
    parts = diffParts(startMs, nowMs)
  } else {
    label = 'TIME REMAINING'
    parts = diffParts(endMs, nowMs)
  }

  if (!parts) {
    return (
      <div className="panel rounded-sm px-4 py-3 text-center">
        <p className="label">FINISHED</p>
        <p className="text-sm font-bold text-[#878E83] mt-1">この大会は終了しました — 最終結果はランキングへ</p>
      </div>
    )
  }

  const cells = [
    { v: parts.days, u: 'DAY' },
    { v: parts.hours, u: 'HRS' },
    { v: parts.minutes, u: 'MIN' },
    { v: parts.seconds, u: 'SEC' },
  ]

  return (
    <div className="panel rounded-sm px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="label">{label}</p>
        <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF3F] animate-live" />
      </div>
      <div className="flex items-baseline gap-4 mt-1">
        {cells.map((c, i) => (
          <div key={c.u} className="flex items-baseline gap-1">
            <span className="font-display text-4xl leading-none text-[#F2F4EF] tabular-nums">
              {String(c.v).padStart(2, '0')}
            </span>
            <span className="text-[9px] font-black tracking-widest text-[#5A5F56]">{c.u}</span>
            {i < cells.length - 1 && <span className="font-display text-2xl text-[#5A5F56] ml-2">:</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
