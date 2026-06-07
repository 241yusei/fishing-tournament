'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AdminPost } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/utils'

interface ReviewCardProps {
  post: AdminPost
  tournamentStartsAt: string
  tournamentEndsAt: string
  onAction: (postId: string, action: 'approve' | 'reject', reason?: string) => Promise<void>
}

export function ReviewCard({ post, tournamentStartsAt, tournamentEndsAt, onAction }: ReviewCardProps) {
  const [imgOpen, setImgOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [loading, setLoading] = useState(false)

  const isExifOutOfRange =
    post.exif_taken_at &&
    (new Date(post.exif_taken_at) < new Date(tournamentStartsAt) ||
      new Date(post.exif_taken_at) > new Date(tournamentEndsAt))

  async function handleAction(action: 'approve' | 'reject') {
    setLoading(true)
    await onAction(post.id, action, action === 'reject' ? rejectReason : undefined)
    setLoading(false)
    setShowRejectForm(false)
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          onClick={() => setImgOpen(true)}
          className="w-full aspect-video bg-gray-100 block"
          aria-label="写真を拡大"
        >
          <Image
            src={post.photo_url}
            alt={`${post.participant_name}の釣果`}
            width={400}
            height={300}
            className="w-full h-full object-cover"
            unoptimized
          />
        </button>

        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between">
            <p className="text-lg font-bold text-[#2C2C2C]">{post.participant_name}</p>
            <p className="text-[#2E7D7E] font-bold text-xl">{post.fish_length_cm} cm</p>
          </div>
          <p className="text-sm text-gray-600">
            {post.fish_species}・{post.location}
          </p>
          <p className="text-xs text-gray-400">投稿日時: {formatDateTime(post.created_at)}</p>

          {post.exif_taken_at && (
            <div className={`text-xs rounded-lg px-3 py-2 ${isExifOutOfRange ? 'bg-red-50 text-red-700 font-semibold' : 'bg-gray-50 text-gray-500'}`}>
              📷 撮影日時: {formatDateTime(post.exif_taken_at)}
              {isExifOutOfRange && ' ⚠️ 大会期間外'}
            </div>
          )}

          {post.exif_lat && post.exif_lng && (
            <p className="text-xs text-gray-400">
              📍 GPS: {post.exif_lat.toFixed(4)}, {post.exif_lng.toFixed(4)}
            </p>
          )}

          {showRejectForm ? (
            <div className="space-y-2 pt-2">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="却下理由（任意）"
                className="w-full border rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
                rows={3}
              />
              <div className="flex gap-2">
                <Button variant="danger" size="sm" className="flex-1" onClick={() => handleAction('reject')} loading={loading}>
                  却下する
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowRejectForm(false)}>
                  キャンセル
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                className="flex-1"
                onClick={() => handleAction('approve')}
                loading={loading}
              >
                ✓ 承認
              </Button>
              <Button
                variant="danger"
                size="md"
                className="flex-1"
                onClick={() => setShowRejectForm(true)}
                disabled={loading}
              >
                ✕ 却下
              </Button>
            </div>
          )}
        </div>
      </div>

      {imgOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setImgOpen(false)}
        >
          <Image
            src={post.photo_url}
            alt={`${post.participant_name}の釣果`}
            width={800}
            height={600}
            className="max-w-full max-h-[90vh] rounded-2xl object-contain"
            unoptimized
          />
        </div>
      )}
    </>
  )
}
