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
    <div className="min-h-screen bg-[#FAFBF9] pb-20">
      {children}
      <BottomNav tournamentId={id} />
    </div>
  )
}
