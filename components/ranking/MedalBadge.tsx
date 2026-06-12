export function MedalBadge({ rank }: { rank: number }) {
  const top3: Record<number, string> = {
    1: 'text-[#D4FF3F]',
    2: 'text-[#F2F4EF]',
    3: 'text-[#878E83]',
  }
  return (
    <span
      aria-label={`${rank}位`}
      className={`font-display text-3xl leading-none ${top3[rank] ?? 'text-[#5A5F56]'}`}
    >
      {String(rank).padStart(2, '0')}
    </span>
  )
}
