'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState, Suspense } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

function JoinForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tournamentId = searchParams.get('tournamentId') ?? ''
  // どの画面から来たか（投稿/マイ釣果）。成功後にそこへ戻す。
  const next = searchParams.get('next') ?? ''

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
      const dest =
        next === 'post' ? `/tournament/${tournamentId}/post`
        : next === 'my' ? `/tournament/${tournamentId}/my`
        : `/tournament/${tournamentId}`
      router.push(dest)
    } catch {
      setError('通信エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[#F2F4EF]/10">
        <div className="max-w-lg mx-auto px-4 pt-14 pb-8">
          <p className="label">ENTRY</p>
          <h1 className="font-display text-5xl leading-none mt-2 text-[#F2F4EF]">
            JOIN THE <span className="text-[#D4FF3F]">BATTLE</span>
          </h1>
          <p className="text-sm text-[#878E83] mt-3">お名前と大会パスワードを入力してください</p>
        </div>
      </header>

      <main className="flex-1 px-4 pt-8 max-w-lg mx-auto w-full">
        <form onSubmit={handleSubmit} className="space-y-6 animate-fade-up">
          <Input
            id="name"
            label="NAME — お名前"
            placeholder="例: 山田 太郎"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          <Input
            id="password"
            label="PASSWORD — 大会パスワード"
            type="password"
            placeholder="釣具店から受け取ったパスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div className="border border-[#FF5A48]/50 text-[#FF5A48] px-4 py-3 text-sm">
              {error}
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            エントリーする
          </Button>
        </form>
        <p className="text-center text-xs text-[#5A5F56] mt-6 tracking-wide">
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
