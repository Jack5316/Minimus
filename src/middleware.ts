import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 
// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const allCookies = request.cookies.getAll()
  console.log(allCookies) // => [{ name: 'nextjs', value: 'fast' }]
  return NextResponse.redirect(new URL('/', request.url))
}
 
// See "Matching Paths" below to learn more
//update upload to only logged in users
export const config = {
  matcher: ['/creations/upload',],
}