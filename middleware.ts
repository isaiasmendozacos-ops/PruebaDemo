import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function middleware(req) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });
  const { data: { session } } = await supabase.auth.getSession();

  const protectedPaths = ['/student-dashboard', '/professor-dashboard', '/create-course'];
  if (protectedPaths.some(path => req.nextUrl.pathname.startsWith(path)) && !session) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return res;
}

export const config = {
  matcher: [
    '/student-dashboard/:path*',
    '/professor-dashboard/:path*',
    '/create-course/:path*',
    '/api/:path*' // 🔒 protege todas tus rutas API también
  ]
};
