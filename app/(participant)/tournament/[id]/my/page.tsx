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
    const text = `${post.fish_species} ${post.fish_length_cm}cm を釣り上げました! #釣り大会`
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
    <div className="max-w-lg mx-auto">
      <header className="px-4 pt-10 pb-4 border-b border-[#F2F4EF]/10">
        <h1 className="font-display text-5xl leading-none text-[#F2F4EF]">
          MY <span className="text-[#D4FF3F]">CATCH</span>
        </h1>
      </header>

      <div className="px-4 pt-5">
        {justPosted && (
          <div className="border border-[#D4FF3F]/50 bg-[#D4FF3F]/5 text-[#D4FF3F] px-4 py-3 text-sm font-bold mb-4 animate-fade-up">
            投稿が完了しました — 審査後にランキングに反映されます
          </div>
        )}

        {personalBest && (
          <div className="panel rounded-sm p-4 mb-5 flex items-center justify-between gap-4 animate-fade-up">
            <div className="min-w-0">
              <p className="label text-[#D4FF3F]">PERSONAL BEST</p>
              <p className="text-xs text-[#878E83] truncate mt-1">{personalBest.fish_species}・{personalBest.location}</p>
            </div>
            <p className="font-display text-5xl leading-none text-[#D4FF3F] flex-shrink-0">
              {personalBest.fish_length_cm}<span className="text-lg text-[#878E83] ml-1">cm</span>
            </p>
          </div>
        )}

        {loading && <p className="text-center py-16 text-[#5A5F56] animate-pulse text-sm">LOADING...</p>}

        {!loading && posts.length === 0 && (
          <div className="text-center py-20">
            <p className="font-display text-5xl text-[#1E211C]">NO CATCH YET</p>
            <p className="text-sm text-[#878E83] mt-2">最初の1匹を投稿しよう</p>
          </div>
        )}

        <div className="space-y-4 pb-4">
          {posts.map((post, i) => (
            <div key={post.id} className="panel rounded-sm overflow-hidden animate-fade-up" style={{ animationDelay: `${Math.min(i * 0.05, 0.3)}s` }}>
              <div className="relative w-full h-48 bg-[#121410]">
                <Image
                  src={post.photo_url}
                  alt={`${post.fish_species}の写真`}
                  fill
                  className="object-cover"
                  unoptimized
                />
                {personalBest?.id === post.id && (
                  <span className="absolute top-0 left-0 clip-tag bg-[#D4FF3F] text-[#0A0B09] pl-3 pr-5 py-1 text-[10px] font-black tracking-[0.2em]">
                    BEST
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-black text-[#F2F4EF]">
                    {post.fish_species}
                    <span className="font-display text-2xl ml-2 align-middle">{post.fish_length_cm}<span className="text-xs text-[#878E83]">cm</span></span>
                  </p>
                  <Badge variant={post.status} />
                </div>
                <p className="text-sm text-[#878E83]">{post.location}</p>
                <p className="text-[10px] text-[#5A5F56] mt-1">{formatDateTime(post.created_at)}</p>
                {post.status === 'rejected' && post.reject_reason && (
                  <div className="mt-2 border border-[#FF5A48]/40 text-[#FF5A48] px-3 py-2 text-sm">
                    却下理由: {post.reject_reason}
                  </div>
                )}
                {post.status === 'approved' && (
                  <button
                    onClick={() => share(post)}
                    className="mt-3 w-full border border-[#F2F4EF]/20 py-2.5 text-xs font-black tracking-[0.2em] text-[#F2F4EF] hover:border-[#D4FF3F] hover:text-[#D4FF3F] transition-colors"
                  >
                    SHARE — この釣果をシェア
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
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
