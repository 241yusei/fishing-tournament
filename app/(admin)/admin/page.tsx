'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) {
      setError('メールアドレスかパスワードが正しくありません')
      setLoading(false)
      return
    }
    router.push('/admin/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-5xl animate-float inline-block">🎣</span>
          <h1 className="text-2xl font-black tracking-tight mt-3">
            <span className="text-gradient">管理者ログイン</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">釣り大会管理システム</p>
        </div>
        <form onSubmit={handleLogin} className="glass rounded-2xl p-5 space-y-4">
          <Input
            id="email"
            label="メールアドレス"
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            id="password"
            label="パスワード"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {error && (
            <div className="bg-red-400/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm">{error}</div>
          )}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            ログイン
          </Button>
        </form>
      </div>
    </div>
  )
}
