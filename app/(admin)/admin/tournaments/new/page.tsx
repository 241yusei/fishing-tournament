'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const COMMON_FISH = ['タイ', 'ヒラメ', 'ブリ', 'アジ', 'サバ', 'シーバス', 'カレイ']

export default function NewTournamentPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [password, setPassword] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [targetFish, setTargetFish] = useState<string[]>([])
  const [status, setStatus] = useState<'active' | 'draft'>('active')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function toggleFish(fish: string) {
    setTargetFish((prev) =>
      prev.includes(fish) ? prev.filter((f) => f !== fish) : [...prev, fish]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !password || !startsAt || !endsAt) {
      setError('必須項目をすべて入力してください')
      return
    }
    if (new Date(startsAt) >= new Date(endsAt)) {
      setError('終了日時は開始日時より後に設定してください')
      return
    }
    setError('')
    setLoading(true)
    const res = await fetch('/api/admin/tournaments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, password, startsAt, endsAt, targetFish, status }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setLoading(false); return }
    router.push('/admin/dashboard')
  }

  return (
    <div className="min-h-screen">
      <header className="px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <p className="text-[10px] font-black tracking-[0.3em] text-cyan-400">ADMIN</p>
          <h1 className="text-2xl font-black tracking-tight">
            ＋ <span className="text-gradient">大会を作成</span>
          </h1>
        </div>
      </header>
      <main className="px-4 pb-12 max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="glass rounded-2xl p-5 space-y-5">
          <Input id="name" label="大会名 *" placeholder="例: 春の釣り大会2026" value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-1.5 tracking-wide">説明</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#E8F1F8] placeholder-gray-500 text-base focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-none"
              rows={3}
              placeholder="大会のルールや説明を入力してください"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Input id="password" label="大会パスワード *" type="text" placeholder="参加者に配布するパスワード" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1.5 tracking-wide">開始日時 *</label>
              <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-white/15 bg-white/5 text-[#E8F1F8] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 [color-scheme:dark]" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1.5 tracking-wide">終了日時 *</label>
              <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-white/15 bg-white/5 text-[#E8F1F8] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 [color-scheme:dark]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2 tracking-wide">対象魚種(任意)</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_FISH.map((fish) => (
                <button
                  type="button" key={fish}
                  onClick={() => toggleFish(fish)}
                  className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
                    targetFish.includes(fish)
                      ? 'bg-cyan-400/20 text-cyan-300 border-cyan-400/50'
                      : 'bg-white/5 text-gray-400 border-white/15 hover:border-cyan-400/40'
                  }`}
                >
                  {fish}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">未選択の場合は全魚種が対象</p>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-300 mb-2 tracking-wide">公開設定</label>
            <div className="flex gap-3">
              {(['active', 'draft'] as const).map((s) => (
                <button type="button" key={s} onClick={() => setStatus(s)}
                  className={`flex-1 h-12 rounded-xl border text-sm font-bold transition-colors ${
                    status === s
                      ? 'bg-cyan-400/20 text-cyan-300 border-cyan-400/50'
                      : 'bg-white/5 text-gray-400 border-white/15'
                  }`}
                >
                  {s === 'active' ? '今すぐ公開' : '下書き保存'}
                </button>
              ))}
            </div>
          </div>
          {error && <div className="bg-red-400/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm">{error}</div>}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            大会を作成する
          </Button>
          <Button type="button" variant="ghost" size="md" className="w-full" onClick={() => router.back()}>
            キャンセル
          </Button>
        </form>
      </main>
    </div>
  )
}
