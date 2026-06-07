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
  { href: '/post', label: '投稿', icon: '📤', highlight: true },
  { href: '/my', label: 'マイ投稿', icon: '🎣' },
  { href: '/info', label: '大会情報', icon: 'ℹ️' },
]

export function BottomNav({ tournamentId }: BottomNavProps) {
  const pathname = usePathname()
  const base = `/tournament/${tournamentId}`

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 pb-safe">
      <div className="flex max-w-lg mx-auto">
        {tabs.map((tab) => {
          const href = `${base}${tab.href}`
          const isActive = tab.href === '' ? pathname === base : pathname.startsWith(href)

          return (
            <Link
              key={tab.href}
              href={href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[56px] text-xs font-medium transition-colors',
                isActive ? 'text-[#2E7D7E]' : 'text-gray-400 hover:text-gray-600',
                tab.highlight && !isActive && 'relative'
              )}
            >
              {tab.highlight && !isActive ? (
                <span className="w-12 h-12 -mt-4 rounded-full bg-[#2E7D7E] flex items-center justify-center text-xl shadow-lg">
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
