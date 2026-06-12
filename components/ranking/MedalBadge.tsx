const medalStyles: Record<number, { ring: string; label: string }> = {
  1: { ring: 'bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-600 text-[#3B2A00] glow-gold', label: '1位' },
  2: { ring: 'bg-gradient-to-br from-gray-100 via-gray-300 to-gray-500 text-[#2C2C2C]', label: '2位' },
  3: { ring: 'bg-gradient-to-br from-orange-200 via-orange-400 to-amber-700 text-[#3B1C00]', label: '3位' },
}

export function MedalBadge({ rank }: { rank: number }) {
  const medal = medalStyles[rank]
  if (medal) {
    return (
      <span
        aria-label={medal.label}
        className={`w-11 h-11 rounded-full flex items-center justify-center text-lg font-black ${medal.ring}`}
      >
        {rank}
      </span>
    )
  }
  return (
    <span className="w-10 h-10 rounded-full bg-white/8 border border-white/10 flex items-center justify-center text-base font-bold text-gray-400">
      {rank}
    </span>
  )
}
