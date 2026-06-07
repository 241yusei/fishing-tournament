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
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  active: 'bg-[#2E7D7E]/10 text-[#2E7D7E]',
  ended: 'bg-gray-100 text-gray-600',
  draft: 'bg-gray-100 text-gray-500',
}

export function Badge({ variant, className }: { variant: BadgeVariant; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
        styles[variant],
        className
      )}
    >
      {labels[variant]}
    </span>
  )
}
