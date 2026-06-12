'use client'

import { use, useEffect, useState, useMemo } from 'react'
import { ReviewCard } from '@/components/admin/ReviewCard'
import { AdminPost } from '@/lib/types'

interface TournamentMeta {
  name: string
  starts_at: string
  ends_at: string
}

type Filter = 'pending' | 'approved' | 'rejected' | 'all'

const filterLabels: Record<Filter, string> = {
  pending: '審査待ち',
  approved: '承認済み',
  rejected: '却下',
  all: 'すべて',
}

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [posts, setPosts] = useState<AdminPost[]>([])
  const [tournament, setTournament] = useState<TournamentMeta | null>(null)
  const [filter, setFilter] = useState<Filter>('pending')
  const [loading, setLoading] = useState(true)

  // 全件取得してクライアント側でフィルタ(タブ切替が即時+件数表示のため)
  useEffect(() => {
    fetch(`/api/admin/tournaments/${id}/posts?status=all`)
      .then((r) => r.json())
      .then((data) => setPosts(data.posts ?? []))
      .finally(() => setLoading(false))

    fetch(`/api/admin/tournaments/${id}/meta`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) setTournament(data.tournament) })
      .catch(() => {})
  }, [id])

  async function handleAction(postId: string, action: 'approve' | 'reject', reason?: string) {
    const res = await fetch(`/api/admin/posts/${postId}/review`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, rejectReason: reason }),
    })
    if (!res.ok) {
      alert('審査の更新に失敗しました。再度お試しください')
      return
    }
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, status: action === 'approve' ? 'approved' : 'rejected', reject_reason: reason ?? null }
          : p
      )
    )
  }

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { pending: 0, approved: 0, rejected: 0, all: posts.length }
    for (const p of posts) c[p.status as Exclude<Filter, 'all'>]++
    return c
  }, [posts])

  const visible = filter === 'all' ? posts : posts.filter((p) => p.status === filter)

  return (
    <div className="min-h-screen">
      <header className="bg-[#0A0B09]/95 backdrop-blur-md border-b border-[#F2F4EF]/10 px-4 pt-12 pb-4 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto">
          <p className="label">ADMIN CONSOLE{tournament ? ` — ${tournament.name}` : ''}</p>
          <h1 className="font-display text-4xl leading-none mt-1 text-[#F2F4EF]">
            RE<span className="text-[#D4FF3F]">VIEW</span>
          </h1>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {(Object.keys(filterLabels) as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-shrink-0 px-3 py-1.5 text-xs font-black tracking-wider border transition-colors ${
                  filter === f
                    ? 'bg-[#D4FF3F] text-[#0A0B09] border-[#D4FF3F]'
                    : 'text-[#878E83] border-[#F2F4EF]/15'
                }`}
              >
                {filterLabels[f]}
                <span className={`ml-1.5 ${filter !== f && f === 'pending' && counts[f] > 0 ? 'text-amber-300' : 'opacity-60'}`}>
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto">
        {loading && <p className="text-center py-16 text-[#5A5F56] animate-pulse text-sm">LOADING...</p>}

        {!loading && visible.length === 0 && (
          <div className="text-center py-20">
            <p className="font-display text-5xl text-[#1E211C]">ALL CLEAR</p>
            <p className="text-sm text-[#878E83] mt-2">{filter === 'pending' ? '審査待ちの投稿はありません' : '該当する投稿がありません'}</p>
          </div>
        )}

        <div className="space-y-4 pb-8">
          {visible.map((post) => (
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
