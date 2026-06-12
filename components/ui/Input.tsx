import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="label block mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full h-12 px-4 text-base rounded-sm border bg-[#0A0B09] text-[#F2F4EF] placeholder-[#5A5F56]',
            'focus:outline-none focus:border-[#D4FF3F] transition-colors',
            error ? 'border-[#FF5A48]/70' : 'border-[#F2F4EF]/15',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-[#FF5A48]">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
