'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const COMMON_FISH = ['タイ', 'ヒラメ', 'ブリ', 'アジ', 'サバ', 'シーバス', 'カレイ']

// ISO文字列を datetime-local 入力用（ローカル時刻 "YYYY-MM-DDTHH:mm"）に変換
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EditTournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [password, setPassword] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [targetFish, setTargetFish] = useState<string[]>([])
  const [status, setStatus] = useState<'active' | 'draft' | 'ended'>('active')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      const res = await fetch(`/api/admin/tournaments/${id}/meta`)
      if (!res.ok) {
        if (active) { setError('大会情報の取得に失敗しました'); setFetching(false) }
        return
      }
      const { tournament } = await res.json()
      if (!active) return
      setName(tournament.name ?? '')
      setDescription(tournament.description ?? '')
      setStartsAt(toLocalInput(tournament.starts_at))
      setEndsAt(toLocalInput(tournament.ends_at))
      setTargetFish(tournament.target_fish ?? [])
      setStatus(tournament.status ?? 'active')
      setFetching(false)
    })()
    return () => { active = false }
  }, [id])

  function toggleFish(fish: string) {
    setTargetFish((prev) =>
      prev.includes(fish) ? prev.filter((f) => f !== fish) : [...prev, fish]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !startsAt || !endsAt) {
      setError('必須項目をすべて入力してください')
      return
    }
    if (new Date(startsAt) >= new Date(endsAt)) {
      setError('終了日時は開始日時より後に設定してください')
      return
    }
    setError('')
    setLoading(true)
    const res = await fetch(`/api/admin/tournaments/${id}/meta`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, password, startsAt, endsAt, targetFish, status }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? '更新に失敗しました'); setLoading(false); return }
    router.push('/admin/dashboard')
  }

  async function handleDelete() {
    if (!confirm('この大会を削除しますか？\n参加者・投稿データもすべて削除され、元に戻せません。')) return
    setError('')
    setDeleting(true)
    const res = await fetch(`/api/admin/tournaments/${id}/meta`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) { setError(data.error ?? '削除に失敗しました'); setDeleting(false); return }
    router.push('/admin/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-10 pb-6">
        <h1 className="text-xl font-bold max-w-2xl mx-auto">大会を編集</h1>
      </header>
      <main className="px-4 py-6 max-w-lg mx-auto">
        {fetching ? (
          <p className="text-center py-16 text-gray-400 animate-pulse">読み込み中...</p>
        ) : (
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
            <Input id="password" label="大会パスワード（変更する場合のみ入力）" type="text" placeholder="空欄のままなら変更しません" value={password} onChange={(e) => setPassword(e.target.value)} />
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
                {(['active', 'draft', 'ended'] as const).map((s) => (
                  <button type="button" key={s} onClick={() => setStatus(s)}
                    className={`flex-1 h-12 rounded-xl border text-sm font-medium transition-colors ${
                      status === s ? 'bg-[#2E7D7E] text-white border-[#2E7D7E]' : 'bg-white text-gray-600 border-gray-300'
                    }`}
                  >
                    {s === 'active' ? '公開中' : s === 'draft' ? '下書き' : '終了'}
                  </button>
                ))}
              </div>
            </div>
            {error && <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              変更を保存する
            </Button>
            <Button type="button" variant="ghost" size="md" className="w-full text-gray-400" onClick={() => router.back()}>
              キャンセル
            </Button>

            <div className="pt-6 mt-2 border-t border-gray-200">
              <p className="text-sm text-gray-400 mb-2">この大会を削除すると、参加者・投稿データもすべて失われます。</p>
              <Button type="button" variant="ghost" size="md" className="w-full text-red-600 hover:bg-red-50" loading={deleting} onClick={handleDelete}>
                大会を削除する
              </Button>
            </div>
          </form>
        )}
      </main>
    </div>
  )
}
