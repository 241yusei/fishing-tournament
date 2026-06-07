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
    <div className="min-h-screen bg-[#FAFBF9] flex flex-col">
      <header className="bg-[#2E7D7E] text-white px-4 pt-12 pb-8">
        <h1 className="text-2xl font-bold">🎣 大会に参加する</h1>
        <p className="text-white/70 text-sm mt-1">お名前とパスワードを入力してください</p>
      </header>

      <main className="flex-1 px-4 pt-8 max-w-lg mx-auto w-full">
        <form onSubmit={handleSubmit} className="space-y-5">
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
            <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            大会に参加する
          </Button>
        </form>
        <p className="text-center text-sm text-gray-400 mt-6">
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
