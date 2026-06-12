import { cn } from '@/lib/utils'

type BadgeVariant = 'pending' | 'approved' | 'rejected' | 'active' | 'ended' | 'draft'

const labels: Record<BadgeVariant, string> = {
  pending: '審査待ち',
  approved: '承認済み',
  rejected: '却下',
  active: '開催中',
  ended: '終了',
  draft: '下書き',
}

const styles: Record<BadgeVariant, string> = {
  pending: 'bg-amber-400/15 text-amber-300 border border-amber-400/30',
  approved: 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30',
  rejected: 'bg-red-400/15 text-red-300 border border-red-400/30',
  active: 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/40',
  ended: 'bg-white/10 text-gray-300 border border-white/15',
  draft: 'bg-white/10 text-gray-400 border border-white/15',
}

export function Badge({ variant, className }: { variant: BadgeVariant; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide',
        styles[variant],
        className
      )}
    >
      {variant === 'active' && (
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-live" />
      )}
      {labels[variant]}
    </span>
  )
}
