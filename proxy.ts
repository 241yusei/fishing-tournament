import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(_req: NextRequest) {
  // 大会セッション検証と管理者認証は各 Server Component / API Route 内で行う
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
