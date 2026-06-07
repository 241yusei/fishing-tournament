'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { Button } from '@/components/ui/Button'

export default function PostStep3Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [preview, setPreview] = useState('')
  const [species, setSpecies] = useState('')
  const [length, setLength] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const p = sessionStorage.getItem(`post_${id}_preview`)
    const s = sessionStorage.getItem(`post_${id}_species`)
    const l = sessionStorage.getItem(`post_${id}_length`)
    const loc = sessionStorage.getItem(`post_${id}_location`)
    if (!p || !s || !l || !loc) { router.push(`/tournament/${id}/post`); return }
    setPreview(p); setSpecies(s); setLength(l); setLocation(loc)
  }, [id, router])

  async function handleSubmit() {
    setLoading(true)
    setError('')
    try {
      const file = (window as unknown as Record<string, unknown>)[`post_file_${id}`] as File | undefined
      const exifRaw = sessionStorage.getItem(`post_${id}_exif`)
      const exif = exifRaw ? JSON.parse(exifRaw) : null

      if (!file) {
        setError('写真データが見つかりません。最初からやり直してください')
        setLoading(false)
        return
      }

      // 1. 署名付きアップロードURL取得
      const urlRes = await fetch('/api/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tournamentId: id, fileName: file.name }),
      })
      const urlData = await urlRes.json()
      if (!urlRes.ok) { setError(urlData.error); setLoading(false); return }

      // 2. 画像をアップロード
      const uploadRes = await fetch(urlData.signedUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      })
      if (!uploadRes.ok) {
        setError('写真のアップロードに失敗しました')
        setLoading(false)
        return
      }

      // 3. 投稿データを送信
      const postRes = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tournamentId: id,
          fishSpecies: species,
          fishLengthCm: parseFloat(length),
          location,
          photoPath: urlData.path,
          exifData: exif,
        }),
      })
      const postData = await postRes.json()
      if (!postRes.ok) { setError(postData.error); setLoading(false); return }

      // セッションストレージをクリア
      ;['preview', 'exif', 'species', 'length', 'location', 'file_name'].forEach((k) =>
        sessionStorage.removeItem(`post_${id}_${k}`)
      )
      delete (window as unknown as Record<string, unknown>)[`post_file_${id}`]

      router.push(`/tournament/${id}/my?posted=1`)
    } catch {
      setError('通信エラーが発生しました')
      setLoading(false)
    }
  }

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto pb-8">
      <StepIndicator current={3} total={3} />
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-6 mt-2">✅ 内容を確認</h1>

      {preview && (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-5 bg-gray-100">
          <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 mb-6">
        <Row label="魚の種類" value={species} />
        <Row label="長さ" value={`${length} cm`} />
        <Row label="場所" value={location} />
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>
      )}

      <div className="space-y-3">
        <Button size="lg" className="w-full" onClick={handleSubmit} loading={loading}>
          📤 投稿する
        </Button>
        <Button variant="ghost" size="md" className="w-full text-gray-400" onClick={() => router.back()} disabled={loading}>
          ← 修正する
        </Button>
      </div>

      <p className="text-center text-xs text-gray-400 mt-4">
        投稿後に店舗スタッフが内容を確認します
      </p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-sm text-gray-500 flex-shrink-0">{label}</span>
      <span className="text-base font-medium text-[#2C2C2C] text-right">{value}</span>
    </div>
  )
}
