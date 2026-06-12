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
        <div className="relative w-full aspect-[4/3] rounded-sm overflow-hidden bg-[#121410] border border-[#D4FF3F]/50">
          <Image src={preview} alt="釣果写真" fill className="object-cover" unoptimized />
          <button
            onClick={() => {
              setPreview(null)
              if (inputRef.current) inputRef.current.value = ''
            }}
            className="absolute top-3 right-3 bg-[#0A0B09]/80 border border-[#F2F4EF]/20 text-white w-9 h-9 flex items-center justify-center text-lg"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="w-full aspect-[4/3] rounded-sm border border-dashed border-[#D4FF3F]/50 bg-[#D4FF3F]/[0.03] flex flex-col items-center justify-center gap-3 hover:bg-[#D4FF3F]/[0.07] transition-colors"
        >
          <svg className="w-12 h-12 text-[#D4FF3F]" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M4 8h3l2-3h6l2 3h3v12H4V8Z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="text-base font-black text-[#F2F4EF] tracking-wide">写真を撮影する</span>
          <span className="label">TAP TO OPEN CAMERA</span>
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
        <p className="text-center text-sm text-[#878E83] mt-2 animate-pulse">写真を処理中...</p>
      )}
    </div>
  )
}
