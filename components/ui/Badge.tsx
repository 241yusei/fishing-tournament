import { cn } from '@/lib/utils'

type BadgeVariant = 'pending' | 'approved' | 'rejected' | 'active' | 'ended' | 'draft'

const labels: Record<BadgeVariant, string> = {
  pending: '審査待ち',
  approved: '承認済み',
  rejected: '却下',
  active: 'LIVE',
  ended: '終了',
  draft: '下書き',
}

const styles: Record<BadgeVariant, string> = {
  pending: 'text-amber-300 border-amber-300/40',
  approved: 'text-[#D4FF3F] border-[#D4FF3F]/40',
  rejected: 'text-[#FF5A48] border-[#FF5A48]/40',
  active: 'text-[#0A0B09] bg-[#D4FF3F] border-[#D4FF3F]',
  ended: 'text-[#878E83] border-[#878E83]/40',
  draft: 'text-[#878E83] border-[#878E83]/40',
}

export function Badge({ variant, className }: { variant: BadgeVariant; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 border text-[11px] font-black tracking-[0.15em] uppercase',
        styles[variant],
        className
      )}
    >
      {variant === 'active' && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#0A0B09] animate-live" />
      )}
      {labels[variant]}
    </span>
  )
}
