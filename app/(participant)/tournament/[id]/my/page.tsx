'use client'

import { use, useEffect, useState, Suspense } from 'react'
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

function MyPosts({ id }: { id: string }) {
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

  const approved = posts.filter((p) => p.status === 'approved')
  const personalBest = approved.length > 0
    ? approved.reduce((a, b) => (a.fish_length_cm >= b.fish_length_cm ? a : b))
    : null

  async function share(post: MyPost) {
    const text = `🎣 ${post.fish_species} ${post.fish_length_cm}cm を釣り上げました! #釣り大会`
    if (navigator.share) {
      try {
        await navigator.share({ text })
      } catch {
        // ユーザーがキャンセルした場合は何もしない
      }
    } else {
      await navigator.clipboard.writeText(text)
      alert('シェア用テキストをコピーしました')
    }
  }

  return (
    <div className="px-4 pt-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-black tracking-tight mb-4">
        📸 <span className="text-gradient">マイ釣果</span>
      </h1>

      {justPosted && (
        <div className="bg-emerald-400/10 border border-emerald-400/30 text-emerald-300 rounded-xl px-4 py-3 text-sm mb-4 animate-fade-up">
          🎉 投稿が完了しました! 審査後にランキングに反映されます
        </div>
      )}

      {personalBest && (
        <div className="glass rounded-2xl p-4 mb-5 border-amber-400/30 flex items-center gap-4 animate-fade-up">
          <span className="text-3xl">🏅</span>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black tracking-widest text-amber-300">PERSONAL BEST — 自己ベスト</p>
            <p className="text-2xl font-black text-gradient-gold tracking-tight">
              {personalBest.fish_length_cm}<span className="text-sm font-bold ml-0.5">cm</span>
            </p>
            <p className="text-xs text-gray-400 truncate">{personalBest.fish_species}・{personalBest.location}</p>
          </div>
        </div>
      )}

      {loading && <p className="text-center py-16 text-gray-500 animate-pulse">読み込み中...</p>}

      {!loading && posts.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-4 animate-float">🎣</p>
          <p className="font-bold text-gray-300">まだ釣果がありません</p>
          <p className="text-sm mt-1">最初の1匹を投稿しよう!</p>
        </div>
      )}

      <div className="space-y-4 pb-4">
        {posts.map((post, i) => (
          <div key={post.id} className="glass rounded-2xl overflow-hidden animate-fade-up" style={{ animationDelay: `${Math.min(i * 0.06, 0.4)}s` }}>
            <div className="relative w-full h-48 bg-white/5">
              <Image
                src={post.photo_url}
                alt={`${post.fish_species}の写真`}
                fill
                className="object-cover"
                unoptimized
              />
              {personalBest?.id === post.id && (
                <span className="absolute top-3 left-3 px-2 py-1 rounded-lg text-[10px] font-black bg-amber-400/90 text-[#3B2A00]">
                  🏅 自己ベスト
                </span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-black text-white">
                  {post.fish_species}・<span className="text-gradient">{post.fish_length_cm}cm</span>
                </p>
                <Badge variant={post.status} />
              </div>
              <p className="text-sm text-gray-400">{post.location}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDateTime(post.created_at)}</p>
              {post.status === 'rejected' && post.reject_reason && (
                <div className="mt-2 bg-red-400/10 border border-red-400/30 text-red-300 rounded-lg px-3 py-2 text-sm">
                  却下理由: {post.reject_reason}
                </div>
              )}
              {post.status === 'approved' && (
                <button
                  onClick={() => share(post)}
                  className="mt-3 w-full glass rounded-xl py-2.5 text-sm font-bold text-cyan-300 hover:bg-white/10 transition-colors"
                >
                  🔗 この釣果をシェアする
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MyPostsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <Suspense>
      <MyPosts id={id} />
    </Suspense>
  )
}
