import { redirect } from 'next/navigation'
import { getTournamentSession } from '@/lib/auth/tournament-session'

export const dynamic = 'force-dynamic'

// 「自分の釣果」は本人特定のためセッションが必要。
// 未エントリーならパスワード入力へ誘導し、成功後この画面へ戻す。
export default async function MyLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getTournamentSession(id)
  if (!session.valid) redirect(`/join?tournamentId=${id}&next=my`)
  return <>{children}</>
}
