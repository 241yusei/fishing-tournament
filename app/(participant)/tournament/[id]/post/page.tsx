'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PhotoPicker } from '@/components/post/PhotoPicker'
import { StepIndicator } from '@/components/ui/StepIndicator'
import { Button } from '@/components/ui/Button'
import { ExifData } from '@/lib/exif'

export default function PostStep1Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [exif, setExif] = useState<ExifData | null>(null)

  function handleSelect(selectedFile: File, _preview: string, selectedExif: ExifData) {
    setFile(selectedFile)
    setExif(selectedExif)
  }

  function handleNext() {
    if (!file || !exif) return
    // sessionStorageで次のステップに渡す
    sessionStorage.setItem(`post_${id}_file_name`, file.name)
    sessionStorage.setItem(`post_${id}_exif`, JSON.stringify(exif))
    // ファイル自体はセッションに保存できないのでIndexedDB的に扱う
    // シンプルのため Blob URL を渡す
    const url = URL.createObjectURL(file)
    sessionStorage.setItem(`post_${id}_preview`, url)
    sessionStorage.setItem(`post_${id}_file_type`, file.type)
    sessionStorage.setItem(`post_${id}_file_size`, String(file.size))
    // ファイルはwindow上の一時変数として保持
    ;(window as unknown as Record<string, unknown>)[`post_file_${id}`] = file
    router.push(`/tournament/${id}/post/step2`)
  }

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <StepIndicator current={1} total={3} />
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-2 mt-2">📷 写真を撮影する</h1>
      <p className="text-sm text-gray-500 mb-6">
        釣った魚とメジャーが一緒に映った写真を撮影してください
      </p>

      <PhotoPicker onSelect={handleSelect} />

      <div className="mt-6">
        <Button
          size="lg"
          className="w-full"
          disabled={!file}
          onClick={handleNext}
        >
          次へ進む →
        </Button>
      </div>
    </div>
  )
}
