import { redirect } from 'next/navigation'

// 投稿フローは /post の1ページ完結ウィザードに統合された
export default async function PostStep2Redirect({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/tournament/${id}/post`)
}
