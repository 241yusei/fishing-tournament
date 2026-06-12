const STEP_LABELS = ['PHOTO', 'DATA', 'CONFIRM']

export function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="py-4">
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-display text-2xl text-[#D4FF3F] leading-none">
          {String(current).padStart(2, '0')}
        </span>
        <span className="label">
          {STEP_LABELS[current - 1] ?? ''} — {current} / {total}
        </span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: total }, (_, i) => i + 1).map((step) => (
          <div
            key={step}
            className={`h-[3px] flex-1 transition-colors ${
              step <= current ? 'bg-[#D4FF3F]' : 'bg-[#F2F4EF]/10'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
