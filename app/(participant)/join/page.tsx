'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState, Suspense } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

function JoinForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tournamentId = searchParams.get('tournamentId') ?? ''

  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('お名前を入力してください'); return }
    if (!password) { setError('パスワードを入力してください'); return }

    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tournamentId, password, participantName: name }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'エラーが発生しました')
        return
      }
      router.push(`/tournament/${tournamentId}`)
    } catch {
      setError('通信エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="relative overflow-hidden px-4 pt-14 pb-8">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[480px] h-[280px] rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />
        <div className="max-w-lg mx-auto relative">
          <p className="text-[11px] font-black tracking-[0.3em] text-cyan-400 mb-1">ENTRY</p>
          <h1 className="text-3xl font-black tracking-tight">
            🎣 <span className="text-gradient">大会に参加する</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">お名前と大会パスワードを入力してください</p>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 max-w-lg mx-auto w-full">
        <form onSubmit={handleSubmit} className="glass rounded-2xl p-5 space-y-5 animate-fade-up">
          <Input
            id="name"
            label="お名前"
            placeholder="例: 山田 太郎"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          <Input
            id="password"
            label="大会パスワード"
            type="password"
            placeholder="釣具店から受け取ったパスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div className="bg-red-400/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            ⚡ エントリーする
          </Button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          パスワードは店頭でお受け取りいただけます
        </p>
      </main>
    </div>
  )
}

export default function JoinPage() {
  return (
    <Suspense>
      <JoinForm />
    </Suspense>
  )
}
