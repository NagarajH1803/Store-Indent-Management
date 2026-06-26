import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'shopms_secret_key_change_in_production_2024');
const COOKIE_NAME = 'shopms_token';

const publicPaths = ['/', '/login', '/register', '/api/auth/login', '/api/auth/register'];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Allow public paths and static files
  if (
    publicPaths.includes(pathname) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/img') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    // Role-based access control
    if (pathname.startsWith('/dashboard') && payload.role !== 'MANAGER') {
      return NextResponse.redirect(new URL('/products', request.url));
    }
    if (pathname.startsWith('/users') && payload.role !== 'MANAGER') {
      return NextResponse.redirect(new URL('/products', request.url));
    }
    if (pathname.startsWith('/categories') && payload.role !== 'MANAGER') {
      return NextResponse.redirect(new URL('/products', request.url));
    }

    // Add user info to headers for API routes
    const response = NextResponse.next();
    response.headers.set('x-user-id', payload.userId.toString());
    response.headers.set('x-user-role', payload.role);
    response.headers.set('x-user-name', payload.fullName);
    response.headers.set('x-username', payload.username);
    return response;
  } catch {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete(COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
