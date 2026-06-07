export function MedalBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-3xl" aria-label="1位">🥇</span>
  if (rank === 2) return <span className="text-3xl" aria-label="2位">🥈</span>
  if (rank === 3) return <span className="text-3xl" aria-label="3位">🥉</span>
  return (
    <span className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-600">
      {rank}
    </span>
  )
}
