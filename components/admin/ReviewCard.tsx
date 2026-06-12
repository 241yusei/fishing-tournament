'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AdminPost } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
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
    tournamentStartsAt &&
    tournamentEndsAt &&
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
      <div className="glass rounded-2xl overflow-hidden">
        <button
          onClick={() => setImgOpen(true)}
          className="w-full aspect-video bg-white/5 block relative"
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
          <div className="absolute top-3 right-3">
            <Badge variant={post.status} />
          </div>
        </button>

        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between">
            <p className="text-lg font-black text-white">{post.participant_name}</p>
            <p className="text-gradient font-black text-2xl tracking-tight">
              {post.fish_length_cm}<span className="text-sm font-bold">cm</span>
            </p>
          </div>
          <p className="text-sm text-gray-400">
            {post.fish_species}・{post.location}
          </p>
          <p className="text-xs text-gray-500">投稿日時: {formatDateTime(post.created_at)}</p>

          {post.exif_taken_at ? (
            <div className={`text-xs rounded-lg px-3 py-2 ${isExifOutOfRange ? 'bg-red-400/10 border border-red-400/40 text-red-300 font-bold' : 'bg-white/5 text-gray-400'}`}>
              📷 撮影日時: {formatDateTime(post.exif_taken_at)}
              {isExifOutOfRange && ' ⚠️ 大会期間外'}
            </div>
          ) : (
            <div className="text-xs rounded-lg px-3 py-2 bg-amber-400/10 border border-amber-400/30 text-amber-300">
              📷 撮影日時のEXIF情報なし(スクリーンショット等の可能性)
            </div>
          )}

          {post.exif_lat && post.exif_lng && (
            <a
              href={`https://www.google.com/maps?q=${post.exif_lat},${post.exif_lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs text-cyan-400 underline"
            >
              📍 GPS: {post.exif_lat.toFixed(4)}, {post.exif_lng.toFixed(4)}(地図で確認)
            </a>
          )}

          {post.status === 'rejected' && post.reject_reason && (
            <div className="text-xs rounded-lg px-3 py-2 bg-red-400/10 text-red-300">
              却下理由: {post.reject_reason}
            </div>
          )}

          {showRejectForm ? (
            <div className="space-y-2 pt-2">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="却下理由(任意・参加者に表示されます)"
                className="w-full border border-white/15 bg-white/5 text-[#E8F1F8] placeholder-gray-500 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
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
          ) : post.status === 'pending' ? (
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
          ) : (
            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                className="flex-1"
                onClick={() => (post.status === 'approved' ? setShowRejectForm(true) : handleAction('approve'))}
                disabled={loading}
              >
                {post.status === 'approved' ? '↩ 却下に変更' : '↩ 承認に変更'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {imgOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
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
