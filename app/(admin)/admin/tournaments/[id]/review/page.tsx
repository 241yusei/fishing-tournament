'use client'

import { use, useEffect, useState, useCallback } from 'react'
import { ReviewCard } from '@/components/admin/ReviewCard'
import { AdminPost } from '@/lib/types'

interface TournamentMeta {
  name: string
  starts_at: string
  ends_at: string
}

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [posts, setPosts] = useState<AdminPost[]>([])
  const [tournament, setTournament] = useState<TournamentMeta | null>(null)
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending')
  const [loading, setLoading] = useState(true)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    const [postsRes, tRes] = await Promise.all([
      fetch(`/api/admin/tournaments/${id}/posts?status=${filter}`),
      fetch(`/api/admin/tournaments/${id}/meta`).catch(() => null),
    ])
    const postsData = await postsRes.json()
    setPosts(postsData.posts ?? [])
    if (tRes?.ok) {
      const tData = await tRes.json()
      setTournament(tData.tournament)
    }
    setLoading(false)
  }, [id, filter])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  async function handleAction(postId: string, action: 'approve' | 'reject', reason?: string) {
    await fetch(`/api/admin/posts/${postId}/review`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, rejectReason: reason }),
    })
    setPosts((prev) => prev.filter((p) => p.id !== postId))
  }

  const filterLabels = {
    pending: '審査待ち',
    approved: '承認済み',
    rejected: '却下',
    all: 'すべて',
  }

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      <header className="bg-[#2E7D7E] text-white px-4 pt-10 pb-4 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-lg font-bold">審査ダッシュボード</h1>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {(Object.keys(filterLabels) as (keyof typeof filterLabels)[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === f ? 'bg-white text-[#2E7D7E]' : 'bg-white/20 text-white'
                }`}
              >
                {filterLabels[f]}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto">
        {loading && <p className="text-center py-16 text-gray-400 animate-pulse">読み込み中...</p>}

        {!loading && posts.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">✅</p>
            <p>{filter === 'pending' ? '審査待ちの投稿はありません' : '該当する投稿がありません'}</p>
          </div>
        )}

        <div className="space-y-4">
          {posts.map((post) => (
            <ReviewCard
              key={post.id}
              post={post}
              tournamentStartsAt={tournament?.starts_at ?? ''}
              tournamentEndsAt={tournament?.ends_at ?? ''}
              onAction={handleAction}
            />
          ))}
        </div>
      </main>
    </div>
  )
}
