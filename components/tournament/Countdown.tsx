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

  if (nowMs === null) return <div className="h-[72px]" />

  const startMs = new Date(startsAt).getTime()
  const endMs = new Date(endsAt).getTime()

  let label: string
  let parts: ReturnType<typeof diffParts>
  if (nowMs < startMs) {
    label = '開始まで'
    parts = diffParts(startMs, nowMs)
  } else {
    label = '終了まで'
    parts = diffParts(endMs, nowMs)
  }

  if (!parts) {
    return (
      <div className="glass rounded-xl px-4 py-3 text-center">
        <p className="text-sm font-bold text-gray-400">この大会は終了しました</p>
        <p className="text-xs text-gray-500 mt-0.5">最終結果はランキングをチェック!</p>
      </div>
    )
  }

  const cells = [
    { v: parts.days, u: 'DAYS' },
    { v: parts.hours, u: 'HRS' },
    { v: parts.minutes, u: 'MIN' },
    { v: parts.seconds, u: 'SEC' },
  ]

  return (
    <div className="glass rounded-xl px-4 py-3">
      <p className="text-[10px] font-bold text-cyan-300 tracking-widest text-center mb-1.5">
        ⏳ {label}
      </p>
      <div className="flex items-center justify-center gap-3">
        {cells.map((c) => (
          <div key={c.u} className="text-center min-w-[44px]">
            <p className="text-2xl font-black text-gradient tabular-nums leading-none">
              {String(c.v).padStart(2, '0')}
            </p>
            <p className="text-[9px] font-bold text-gray-500 tracking-widest mt-1">{c.u}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
