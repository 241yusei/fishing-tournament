'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { PhotoPicker } from '@/components/post/PhotoPicker'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ExifData } from '@/lib/exif'

const FISH_SPECIES = [
  'アジ', 'イワシ', 'サバ', 'タイ', 'ヒラメ', 'カレイ', 'ブリ', 'ハマチ',
  'マグロ', 'カツオ', 'タコ', 'イカ', 'シーバス(スズキ)', 'チヌ(クロダイ)',
  'メジナ', 'イサキ', 'アナゴ', 'ウナギ', 'コチ', 'キス', 'その他',
]

// 1ページ完結のウィザード。ページ遷移を挟まないので
// 写真ファイルや入力値がリロード以外で失われることはない。
export default function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [step, setStep] = useState(1)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [exif, setExif] = useState<ExifData | null>(null)

  const [fishSpecies, setFishSpecies] = useState('')
  const [customSpecies, setCustomSpecies] = useState('')
  const [fishLength, setFishLength] = useState('')
  const [location, setLocation] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const species = fishSpecies === 'その他' ? customSpecies : fishSpecies

  function handleSelect(selectedFile: File, selectedPreview: string, selectedExif: ExifData) {
    setFile(selectedFile)
    setPreview(selectedPreview)
    setExif(selectedExif)
  }

  function validateStep2() {
    const errs: Record<string, string> = {}
    if (!species.trim()) errs.species = '魚の種類を選択してください'
    const len = parseFloat(fishLength)
    if (!fishLength || isNaN(len) || len <= 0) errs.length = '正しい長さを入力してください'
    if (len > 500) errs.length = '長さが大きすぎます(500cm以下)'
    if (!location.trim()) errs.location = '場所を入力してください'
    return errs
  }

  function goStep3() {
    const errs = validateStep2()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setStep(3)
    window.scrollTo({ top: 0 })
  }

  async function handleSubmit() {
    if (!file) {
      setError('写真データが見つかりません。最初からやり直してください')
      setStep(1)
      return
    }
    setLoading(true)
    setError('')
    try {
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
          fishLengthCm: parseFloat(fishLength),
          location,
          photoPath: urlData.path,
          exifData: exif,
        }),
      })
      const postData = await postRes.json()
      if (!postRes.ok) { setError(postData.error); setLoading(false); return }

      router.push(`/tournament/${id}/my?posted=1`)
    } catch {
      setError('通信エラーが発生しました')
      setLoading(false)
    }
  }

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto pb-8">
      <StepIndicator current={step} total={3} />

      {step === 1 && (
        <div className="animate-fade-up">
          <h1 className="text-2xl font-black tracking-tight mb-2 mt-2">
            📷 <span className="text-gradient">写真を撮影する</span>
          </h1>
          <p className="text-sm text-gray-400 mb-6">
            釣った魚とメジャーが一緒に映った写真を撮影してください
          </p>

          <PhotoPicker onSelect={handleSelect} />

          <div className="mt-6">
            <Button
              size="lg"
              className="w-full"
              disabled={!file}
              onClick={() => { setStep(2); window.scrollTo({ top: 0 }) }}
            >
              次へ進む →
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-up">
          <h1 className="text-2xl font-black tracking-tight mb-6 mt-2">
            🐟 <span className="text-gradient">釣果情報を入力</span>
          </h1>

          {preview && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-6 bg-white/5">
              <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1.5 tracking-wide">魚の種類</label>
              <select
                value={fishSpecies}
                onChange={(e) => setFishSpecies(e.target.value)}
                className="w-full h-12 px-4 text-base rounded-xl border border-white/15 bg-white/5 text-[#E8F1F8] focus:outline-none focus:ring-2 focus:ring-cyan-400 [&>option]:bg-[#0B1830]"
              >
                <option value="">選択してください</option>
                {FISH_SPECIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {fishSpecies === 'その他' && (
                <Input
                  className="mt-2"
                  placeholder="魚の種類を入力"
                  value={customSpecies}
                  onChange={(e) => setCustomSpecies(e.target.value)}
                />
              )}
              {errors.species && <p className="mt-1 text-sm text-red-400">{errors.species}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1.5 tracking-wide">
                魚の長さ(cm)
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="500"
                  step="0.1"
                  placeholder="例: 42.5"
                  value={fishLength}
                  onChange={(e) => setFishLength(e.target.value)}
                  className="w-full h-12 px-4 pr-16 text-base rounded-xl border border-white/15 bg-white/5 text-[#E8F1F8] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">cm</span>
              </div>
              {errors.length && <p className="mt-1 text-sm text-red-400">{errors.length}</p>}
            </div>

            <Input
              id="location"
              label="釣れた場所"
              placeholder="例: 名古屋港・東防波堤"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              error={errors.location}
            />

            <Button size="lg" className="w-full" onClick={goStep3}>
              確認画面へ →
            </Button>
            <Button variant="ghost" size="md" className="w-full" onClick={() => setStep(1)}>
              ← 写真を選び直す
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-up">
          <h1 className="text-2xl font-black tracking-tight mb-6 mt-2">
            ✅ <span className="text-gradient">内容を確認</span>
          </h1>

          {preview && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-5 bg-white/5">
              <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
            </div>
          )}

          <div className="glass rounded-2xl p-5 space-y-3 mb-6">
            <Row label="魚の種類" value={species} />
            <Row label="長さ" value={`${fishLength} cm`} />
            <Row label="場所" value={location} />
          </div>

          {error && (
            <div className="bg-red-400/10 border border-red-400/30 text-red-300 rounded-xl px-4 py-3 text-sm mb-4">{error}</div>
          )}

          <div className="space-y-3">
            <Button variant="gold" size="lg" className="w-full" onClick={handleSubmit} loading={loading}>
              🎣 この釣果で勝負する!
            </Button>
            <Button variant="ghost" size="md" className="w-full" onClick={() => setStep(2)} disabled={loading}>
              ← 修正する
            </Button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-4">
            投稿後に店舗スタッフが内容を確認します
          </p>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-sm text-gray-500 flex-shrink-0">{label}</span>
      <span className="text-base font-bold text-white text-right">{value}</span>
    </div>
  )
}
