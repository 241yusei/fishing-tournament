'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { extractExif, ExifData } from '@/lib/exif'
import { resizeAndConvert } from '@/lib/image'
import { Button } from '@/components/ui/Button'

interface PhotoPickerProps {
  onSelect: (file: File, preview: string, exif: ExifData) => void
}

export function PhotoPicker({ onSelect }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setProcessing(true)
    try {
      const exif = await extractExif(file)
      const resized = await resizeAndConvert(file)
      const resizedFile = new File([resized], file.name.replace(/\.[^.]+$/, '.webp'), {
        type: 'image/webp',
      })
      const dataUrl = URL.createObjectURL(resized)
      setPreview(dataUrl)
      onSelect(resizedFile, dataUrl, exif)
    } catch (err) {
      console.error(err)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleChange}
      />
      {preview ? (
        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white/5 ring-2 ring-cyan-400/40 ring-offset-2 ring-offset-[#060E1C]">
          <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
          <button
            onClick={() => {
              setPreview(null)
              if (inputRef.current) inputRef.current.value = ''
            }}
            className="absolute top-3 right-3 bg-black/60 text-white rounded-full w-9 h-9 flex items-center justify-center text-lg"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-cyan-400/40 bg-cyan-400/5 flex flex-col items-center justify-center gap-3 text-cyan-300 hover:bg-cyan-400/10 transition-colors"
        >
          <span className="text-5xl animate-float">📷</span>
          <span className="text-base font-bold">写真を撮影する</span>
          <span className="text-sm text-gray-500">タップしてカメラを起動</span>
        </button>
      )}
      {!preview && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full mt-2"
          onClick={() => {
            if (inputRef.current) {
              inputRef.current.removeAttribute('capture')
              inputRef.current.click()
              // 次回はまたcaptureを戻す
              setTimeout(() => inputRef.current?.setAttribute('capture', 'environment'), 1000)
            }
          }}
        >
          ギャラリーから選ぶ
        </Button>
      )}
      {processing && (
        <p className="text-center text-sm text-gray-400 mt-2 animate-pulse">写真を処理中...</p>
      )}
    </div>
  )
}
