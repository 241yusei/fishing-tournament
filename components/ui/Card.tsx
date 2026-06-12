import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('panel rounded-lg', className)}
      {...props}
    >
      {children}
    </div>
  )
}
