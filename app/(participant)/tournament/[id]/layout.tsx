import { BottomNav } from '@/components/layout/BottomNav'

export default async function TournamentLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <div className="min-h-screen pb-24">
      {children}
      <BottomNav tournamentId={id} />
    </div>
  )
}
