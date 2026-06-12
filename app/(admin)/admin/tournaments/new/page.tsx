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

  const dateInputClass =
    'w-full h-12 px-3 rounded-sm border border-[#F2F4EF]/15 bg-[#0A0B09] text-[#F2F4EF] text-sm focus:outline-none focus:border-[#D4FF3F] [color-scheme:dark]'

  return (
    <div className="min-h-screen">
      <header className="border-b border-[#F2F4EF]/10">
        <div className="max-w-lg mx-auto px-4 pt-12 pb-6">
          <p className="label">ADMIN CONSOLE</p>
          <h1 className="font-display text-5xl leading-none mt-1 text-[#F2F4EF]">
            NEW <span className="text-[#D4FF3F]">GAME</span>
          </h1>
        </div>
      </header>
      <main className="px-4 py-6 max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input id="name" label="NAME — 大会名 *" placeholder="例: 春の釣り大会2026" value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="label block mb-2">DESCRIPTION — 説明</label>
            <textarea
              className="w-full px-4 py-3 rounded-sm border border-[#F2F4EF]/15 bg-[#0A0B09] text-[#F2F4EF] placeholder-[#5A5F56] text-base focus:outline-none focus:border-[#D4FF3F] resize-none"
              rows={3}
              placeholder="大会のルールや説明を入力してください"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Input id="password" label="PASSWORD — 大会パスワード *" type="text" placeholder="参加者に配布するパスワード" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label block mb-2">START *</label>
              <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={dateInputClass} />
            </div>
            <div>
              <label className="label block mb-2">END *</label>
              <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={dateInputClass} />
            </div>
          </div>
          <div>
            <label className="label block mb-2">TARGET — 対象魚種(任意)</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_FISH.map((fish) => (
                <button
                  type="button" key={fish}
                  onClick={() => toggleFish(fish)}
                  className={`px-3 py-1.5 text-xs font-black tracking-wider border transition-colors ${
                    targetFish.includes(fish)
                      ? 'bg-[#D4FF3F] text-[#0A0B09] border-[#D4FF3F]'
                      : 'text-[#878E83] border-[#F2F4EF]/15 hover:border-[#D4FF3F]/50'
                  }`}
                >
                  {fish}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#5A5F56] mt-1.5">未選択の場合は全魚種が対象</p>
          </div>
          <div>
            <label className="label block mb-2">VISIBILITY — 公開設定</label>
            <div className="flex gap-2">
              {(['active', 'draft'] as const).map((s) => (
                <button type="button" key={s} onClick={() => setStatus(s)}
                  className={`flex-1 h-12 border text-sm font-black tracking-wider transition-colors ${
                    status === s
                      ? 'bg-[#D4FF3F] text-[#0A0B09] border-[#D4FF3F]'
                      : 'text-[#878E83] border-[#F2F4EF]/15'
                  }`}
                >
                  {s === 'active' ? '今すぐ公開' : '下書き保存'}
                </button>
              ))}
            </div>
          </div>
          {error && <div className="border border-[#FF5A48]/50 text-[#FF5A48] px-4 py-3 text-sm">{error}</div>}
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
