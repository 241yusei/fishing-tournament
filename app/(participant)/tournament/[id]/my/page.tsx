'use client'

import { use, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Badge } from '@/components/ui/Badge'
import { PostStatus } from '@/lib/types'
import { formatDateTime } from '@/lib/utils'

interface MyPost {
  id: string
  fish_species: string
  fish_length_cm: number
  location: string
  photo_url: string
  status: PostStatus
  reject_reason: string | null
  created_at: string
}

export default function MyPostsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const justPosted = searchParams.get('posted') === '1'

  const [posts, setPosts] = useState<MyPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/tournaments/${id}/my-posts`)
      .then((r) => r.json())
      .then((data) => setPosts(data.posts ?? []))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-[#2C2C2C] mb-4">🎣 マイ投稿</h1>

      {justPosted && (
        <div className="bg-green-50 text-green-700 rounded-xl px-4 py-3 text-sm mb-4">
          ✅ 投稿が完了しました！審査後にランキングに反映されます
        </div>
      )}

      {loading && <p className="text-center py-16 text-gray-400 animate-pulse">読み込み中...</p>}

      {!loading && posts.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-4">🎣</p>
          <p>まだ投稿がありません</p>
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="relative w-full h-48 bg-gray-100">
              <Image
                src={post.photo_url}
                alt={`${post.fish_species}の写真`}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-[#2C2C2C]">
                  {post.fish_species}・{post.fish_length_cm} cm
                </p>
                <Badge variant={post.status} />
              </div>
              <p className="text-sm text-gray-500">{post.location}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDateTime(post.created_at)}</p>
              {post.status === 'rejected' && post.reject_reason && (
                <div className="mt-2 bg-red-50 text-red-700 rounded-lg px-3 py-2 text-sm">
                  却下理由: {post.reject_reason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
