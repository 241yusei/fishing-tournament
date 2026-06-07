'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const FISH_SPECIES = [
  'アジ', 'イワシ', 'サバ', 'タイ', 'ヒラメ', 'カレイ', 'ブリ', 'ハマチ',
  'マグロ', 'カツオ', 'タコ', 'イカ', 'シーバス（スズキ）', 'チヌ（クロダイ）',
  'メジナ', 'イサキ', 'アナゴ', 'ウナギ', 'コチ', 'キス', 'その他',
]

export default function PostStep2Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [preview, setPreview] = useState('')
  const [fishSpecies, setFishSpecies] = useState('')
  const [customSpecies, setCustomSpecies] = useState('')
  const [fishLength, setFishLength] = useState('')
  const [location, setLocation] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const storedPreview = sessionStorage.getItem(`post_${id}_preview`)
    if (!storedPreview) { router.push(`/tournament/${id}/post`); return }
    setPreview(storedPreview)
  }, [id, router])

  function validate() {
    const errs: Record<string, string> = {}
    const species = fishSpecies === 'その他' ? customSpecies : fishSpecies
    if (!species.trim()) errs.species = '魚の種類を選択してください'
    const len = parseFloat(fishLength)
    if (!fishLength || isNaN(len) || len <= 0) errs.length = '正しい長さを入力してください'
    if (len > 500) errs.length = '長さが大きすぎます（500cm以下）'
    if (!location.trim()) errs.location = '場所を入力してください'
    return errs
  }

  function handleNext() {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    const species = fishSpecies === 'その他' ? customSpecies : fishSpecies
    sessionStorage.setItem(`post_${id}_species`, species)
    sessionStorage.setItem(`post_${id}_length`, fishLength)
    sessionStorage.setItem(`post_${id}_location`, location)
    router.push(`/tournament/${id}/post/step3`)
  }

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto pb-8">
      <StepIndicator current={2} total={3} />
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-6 mt-2">🐟 釣果情報を入力</h1>

      {preview && (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-6 bg-gray-100">
          <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label className="block text-base font-medium text-[#2C2C2C] mb-1">魚の種類</label>
          <select
            value={fishSpecies}
            onChange={(e) => setFishSpecies(e.target.value)}
            className="w-full h-12 px-4 text-base rounded-xl border border-gray-300 bg-white text-[#2C2C2C] focus:outline-none focus:ring-2 focus:ring-[#2E7D7E]"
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
          {errors.species && <p className="mt-1 text-sm text-red-600">{errors.species}</p>}
        </div>

        <div>
          <label className="block text-base font-medium text-[#2C2C2C] mb-1">
            魚の長さ（cm）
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
              className="w-full h-12 px-4 pr-16 text-base rounded-xl border border-gray-300 bg-white text-[#2C2C2C] focus:outline-none focus:ring-2 focus:ring-[#2E7D7E]"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">cm</span>
          </div>
          {errors.length && <p className="mt-1 text-sm text-red-600">{errors.length}</p>}
        </div>

        <Input
          id="location"
          label="釣れた場所"
          placeholder="例: 名古屋港・東防波堤"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          error={errors.location}
        />

        <Button size="lg" className="w-full" onClick={handleNext}>
          確認画面へ →
        </Button>
        <Button variant="ghost" size="md" className="w-full text-gray-400" onClick={() => router.back()}>
          ← 戻る
        </Button>
      </div>
    </div>
  )
}
