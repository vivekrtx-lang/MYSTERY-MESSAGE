import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
export { default } from 'next-auth/middleware';

export async function middleware(request: NextRequest) {
  // Browser cookie se JWT token decode karta hai (NEXTAUTH_SECRET automatically use hota hai)
  const token = await getToken({ req: request });
  const url = request.nextUrl;

  // Case 1: Logged in hai (token exists) aur auth/home page khol raha hai -> dashboard bhej do
  if (
    token &&
    (url.pathname.startsWith('/sign-in') ||
      url.pathname.startsWith('/sign-up') ||
      url.pathname.startsWith('/verify') ||
      url.pathname === '/')
  ) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Case 2: Logged out hai (token null) aur /dashboard khol raha hai -> sign-in bhej do
  if (!token && url.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  // Case 3: Baaki sab normal aage badhne do
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/sign-in',
    '/sign-up',
    '/',
    '/verify/:path*',
  ],
};