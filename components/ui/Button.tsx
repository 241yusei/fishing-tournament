import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gold'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-bold rounded-xl transition-all active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060E1C] disabled:opacity-50 disabled:cursor-not-allowed'

    const variants = {
      primary: 'bg-gradient-to-r from-cyan-500 to-sky-500 text-[#04121F] hover:from-cyan-400 hover:to-sky-400 glow-cyan focus-visible:ring-cyan-400',
      gold: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#1F1303] hover:from-amber-300 hover:to-yellow-400 glow-gold focus-visible:ring-amber-400',
      secondary: 'glass text-cyan-300 hover:bg-white/10 focus-visible:ring-cyan-400',
      danger: 'bg-red-500/90 text-white hover:bg-red-500 focus-visible:ring-red-400',
      ghost: 'bg-transparent text-gray-300 hover:bg-white/5 focus-visible:ring-white/30',
    }

    const sizes = {
      sm: 'text-sm px-4 h-10 min-h-[40px]',
      md: 'text-base px-6 h-12 min-h-[48px]',
      lg: 'text-lg px-8 h-14 min-h-[56px]',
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
