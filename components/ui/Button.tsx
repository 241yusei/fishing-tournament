import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gold'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-black tracking-wider rounded-sm transition-all active:scale-[0.98] active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B09] disabled:opacity-40 disabled:cursor-not-allowed'

    const variants = {
      primary: 'bg-[#D4FF3F] text-[#0A0B09] hover:bg-[#E2FF70] focus-visible:ring-[#D4FF3F]',
      // gold は primary の強調版として残置(後方互換)
      gold: 'bg-[#D4FF3F] text-[#0A0B09] hover:bg-[#E2FF70] focus-visible:ring-[#D4FF3F] shadow-[0_0_32px_rgba(212,255,63,0.25)]',
      secondary: 'bg-transparent text-[#F2F4EF] border border-[#F2F4EF]/25 hover:border-[#D4FF3F] hover:text-[#D4FF3F] focus-visible:ring-[#D4FF3F]',
      danger: 'bg-transparent text-[#FF5A48] border border-[#FF5A48]/50 hover:bg-[#FF5A48]/10 focus-visible:ring-[#FF5A48]',
      ghost: 'bg-transparent text-[#878E83] hover:text-[#F2F4EF] focus-visible:ring-white/30',
    }

    const sizes = {
      sm: 'text-xs px-4 h-10 min-h-[40px]',
      md: 'text-sm px-6 h-12 min-h-[48px]',
      lg: 'text-base px-8 h-14 min-h-[56px]',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
