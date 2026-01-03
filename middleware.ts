import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // For MVP: Simple client-side auth handling
  // In production, verify Firebase token server-side

  const protectedRoutes = ['/dashboard', '/checkout'];
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  );

  // For MVP, allow all routes (auth handled client-side)
  // In production, check auth token and redirect if needed
  if (isProtectedRoute) {
    // Add any server-side auth checks here in production
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/checkout/:path*'],
};
