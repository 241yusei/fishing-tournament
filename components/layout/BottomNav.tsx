'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface BottomNavProps {
  tournamentId: string
}

const tabs = [
  { href: '', label: 'ホーム', icon: '🏠' },
  { href: '/ranking', label: 'ランキング', icon: '🏆' },
  { href: '/post', label: '投稿', icon: '🎣', highlight: true },
  { href: '/my', label: 'マイ釣果', icon: '📸' },
  { href: '/info', label: '大会情報', icon: 'ℹ️' },
]

export function BottomNav({ tournamentId }: BottomNavProps) {
  const pathname = usePathname()
  const base = `/tournament/${tournamentId}`

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#081224]/90 backdrop-blur-xl border-t border-white/10 pb-safe">
      <div className="flex max-w-lg mx-auto">
        {tabs.map((tab) => {
          const href = `${base}${tab.href}`
          const isActive = tab.href === '' ? pathname === base : pathname.startsWith(href)

          return (
            <Link
              key={tab.href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[56px] text-[10px] font-bold transition-colors',
                isActive ? 'text-cyan-300' : 'text-gray-500 hover:text-gray-300'
              )}
            >
              {tab.highlight ? (
                <span
                  className={cn(
                    'w-12 h-12 -mt-5 rounded-full flex items-center justify-center text-xl transition-all',
                    isActive
                      ? 'bg-gradient-to-br from-amber-400 to-yellow-500 glow-gold scale-105'
                      : 'bg-gradient-to-br from-cyan-500 to-sky-600 glow-cyan'
                  )}
                >
                  {tab.icon}
                </span>
              ) : (
                <span className="text-xl">{tab.icon}</span>
              )}
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
