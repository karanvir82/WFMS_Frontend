// app/middleware.ts
import { getSession } from 'next-auth/react';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const session = await getSession({ req : req as any });
  const pathname = req.nextUrl.pathname;

  if (!session) {
    return NextResponse.redirect(new URL('/', req.url)); // Redirect to login
  }

  // const role = session.user.role;
  const role = (session.user as { role?: string })?.role;
  

  const rolePaths: { [key   : string]: string } = {
    admin: '/admin',
    pm: '/pm',
    employee: '/employee',
  };
  if (!role || !(role in rolePaths)) {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }

  if (pathname === '/dashboard') {
    return NextResponse.redirect(new URL(`${rolePaths[role]}/dashboard`, req.url));
  }

  if (pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }
  if (pathname.startsWith('/pm') && role !== 'pm') {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }
  if (pathname.startsWith('/employee') && role !== 'employee') {
    return NextResponse.redirect(new URL('/unauthorized', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard', '/admin/:path*', '/pm/:path*', '/employee/:path*'],
};