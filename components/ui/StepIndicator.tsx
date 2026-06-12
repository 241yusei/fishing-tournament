const STEP_LABELS = ['写真', '釣果情報', '確認']

export function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {Array.from({ length: total }, (_, i) => i + 1).map((step) => (
        <div key={step} className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step < current
                  ? 'bg-gradient-to-br from-cyan-400 to-sky-500 text-[#04121F]'
                  : step === current
                  ? 'bg-gradient-to-br from-cyan-400 to-sky-500 text-[#04121F] glow-cyan ring-2 ring-cyan-300/50 ring-offset-2 ring-offset-[#060E1C]'
                  : 'bg-white/10 text-gray-500 border border-white/10'
              }`}
            >
              {step < current ? '✓' : step}
            </div>
            <span className={`text-[10px] font-medium ${step <= current ? 'text-cyan-300' : 'text-gray-600'}`}>
              {STEP_LABELS[step - 1] ?? ''}
            </span>
          </div>
          {step < total && (
            <div
              className={`w-10 h-0.5 rounded -mt-4 ${step < current ? 'bg-gradient-to-r from-cyan-400 to-sky-500' : 'bg-white/10'}`}
            />
          )}
        </div>
      ))}
    </div>
  )
}
