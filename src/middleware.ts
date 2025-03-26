import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
// import jwt from 'jsonwebtoken'

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  
  const sessionToken = request.cookies.get('session')?.value;

  if (!sessionToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    // Decode the JWT (use the secret key from environment variables)
    //const user = jwt.verify(sessionToken, process.env.JWT_SECRET!);

    // Allow the request to proceed to the next handler
    return NextResponse.next();
  } catch (error) {
    // If JWT is invalid or expired, redirect to the login page
    console.error("JWT verification failed:", error);
    return NextResponse.redirect(new URL('/login', request.url));
  }

}

// See "Matching Paths" below to learn more
//update upload to only logged in users
export const config = {
  matcher: ['/creations/upload', '/profile/:path*'],
}