export function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {Array.from({ length: total }, (_, i) => i + 1).map((step) => (
        <div key={step} className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
              step < current
                ? 'bg-[#2E7D7E] text-white'
                : step === current
                ? 'bg-[#2E7D7E] text-white ring-2 ring-[#2E7D7E] ring-offset-2'
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {step < current ? '✓' : step}
          </div>
          {step < total && (
            <div
              className={`w-8 h-1 rounded ${step < current ? 'bg-[#2E7D7E]' : 'bg-gray-200'}`}
            />
          )}
        </div>
      ))}
    </div>
  )
}
