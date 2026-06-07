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
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-10 pb-6">
        <h1 className="text-xl font-bold max-w-2xl mx-auto">＋ 大会を作成</h1>
      </header>
      <main className="px-4 py-6 max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input id="name" label="大会名 *" placeholder="例: 春の釣り大会2025" value={name} onChange={(e) => setName(e.target.value)} />
          <div>
            <label className="block text-base font-medium text-[#2C2C2C] mb-1">説明</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-[#2C2C2C] text-base focus:outline-none focus:ring-2 focus:ring-[#2E7D7E] resize-none"
              rows={3}
              placeholder="大会のルールや説明を入力してください"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Input id="password" label="大会パスワード *" type="text" placeholder="参加者に配布するパスワード" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-base font-medium text-[#2C2C2C] mb-1">開始日時 *</label>
              <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E7D7E]" />
            </div>
            <div>
              <label className="block text-base font-medium text-[#2C2C2C] mb-1">終了日時 *</label>
              <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2E7D7E]" />
            </div>
          </div>
          <div>
            <label className="block text-base font-medium text-[#2C2C2C] mb-2">対象魚種（任意）</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_FISH.map((fish) => (
                <button
                  type="button" key={fish}
                  onClick={() => toggleFish(fish)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    targetFish.includes(fish)
                      ? 'bg-[#2E7D7E] text-white border-[#2E7D7E]'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-[#2E7D7E]'
                  }`}
                >
                  {fish}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">未選択の場合は全魚種が対象</p>
          </div>
          <div>
            <label className="block text-base font-medium text-[#2C2C2C] mb-2">公開設定</label>
            <div className="flex gap-3">
              {(['active', 'draft'] as const).map((s) => (
                <button type="button" key={s} onClick={() => setStatus(s)}
                  className={`flex-1 h-12 rounded-xl border text-sm font-medium transition-colors ${
                    status === s ? 'bg-[#2E7D7E] text-white border-[#2E7D7E]' : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {s === 'active' ? '今すぐ公開' : '下書き保存'}
                </button>
              ))}
            </div>
          </div>
          {error && <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            大会を作成する
          </Button>
          <Button type="button" variant="ghost" size="md" className="w-full text-gray-400" onClick={() => router.back()}>
            キャンセル
          </Button>
        </form>
      </main>
    </div>
  )
}
