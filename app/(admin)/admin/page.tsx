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
        <div className="mb-8">
          <p className="label">ADMIN CONSOLE</p>
          <h1 className="font-display text-5xl leading-none mt-2 text-[#F2F4EF]">
            FISH<span className="text-[#D4FF3F]">BATTLE</span>
          </h1>
          <p className="text-sm text-[#878E83] mt-2">釣り大会管理システム</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-5">
          <Input
            id="email"
            label="EMAIL"
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            id="password"
            label="PASSWORD"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {error && (
            <div className="border border-[#FF5A48]/50 text-[#FF5A48] px-4 py-3 text-sm">{error}</div>
          )}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            ログイン
          </Button>
        </form>
      </div>
    </div>
  )
}
