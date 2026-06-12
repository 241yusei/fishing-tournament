'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface BottomNavProps {
  tournamentId: string
}

function Icon({ name, className }: { name: string; className?: string }) {
  const common = {
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    viewBox: '0 0 24 24',
  }
  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
        </svg>
      )
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3" />
          <path d="M12 14v4M8 21h8M10 18h4" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...common} strokeWidth={2.2}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'camera':
      return (
        <svg {...common}>
          <path d="M4 8h3l2-3h6l2 3h3v12H4V8Z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      )
    case 'info':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      )
    default:
      return null
  }
}

const tabs = [
  { href: '', label: 'HOME', icon: 'home' },
  { href: '/ranking', label: 'RANK', icon: 'trophy' },
  { href: '/post', label: 'POST', icon: 'plus', highlight: true },
  { href: '/my', label: 'MY', icon: 'camera' },
  { href: '/info', label: 'INFO', icon: 'info' },
]

export function BottomNav({ tournamentId }: BottomNavProps) {
  const pathname = usePathname()
  const base = `/tournament/${tournamentId}`

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0B09]/95 backdrop-blur-md border-t border-[#F2F4EF]/10 pb-safe">
      <div className="flex max-w-lg mx-auto">
        {tabs.map((tab) => {
          const href = `${base}${tab.href}`
          const isActive = tab.href === '' ? pathname === base : pathname.startsWith(href)

          return (
            <Link
              key={tab.href}
              href={href}
              className={cn(
                'relative flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[58px] text-[9px] font-black tracking-[0.2em] transition-colors',
                isActive ? 'text-[#D4FF3F]' : 'text-[#5A5F56] hover:text-[#878E83]'
              )}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-[#D4FF3F]" />
              )}
              {tab.highlight ? (
                <span
                  className={cn(
                    'w-11 h-11 -mt-5 rounded-sm flex items-center justify-center transition-colors',
                    isActive ? 'bg-[#E2FF70] text-[#0A0B09]' : 'bg-[#D4FF3F] text-[#0A0B09]'
                  )}
                >
                  <Icon name={tab.icon} className="w-5 h-5" />
                </span>
              ) : (
                <Icon name={tab.icon} className="w-5 h-5" />
              )}
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
