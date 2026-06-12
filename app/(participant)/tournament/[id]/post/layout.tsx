import { redirect } from 'next/navigation'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export const dynamic = 'force-dynamic'

// 投稿（＝参加）にはパスワード認証済みセッションが必要。
// 未エントリーならパスワード入力へ誘導し、成功後この投稿画面へ戻す。
export default async function PostLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getTournamentSession(id)
  if (!session.valid) redirect(`/join?tournamentId=${id}&next=post`)
  return <>{children}</>
}
