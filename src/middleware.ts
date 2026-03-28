import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Define public paths that don't require authentication
    const isPublicPath = path === '/login' || path === '/api/auth/login';

    const session = request.cookies.get('session')?.value;
    const decoded = session ? await decrypt(session) : null;

    // If the path is not public and there's no valid session, redirect to login
    if (!isPublicPath && !decoded) {
        // Only redirect if it's a page request, not an API request
        if (!path.startsWith('/api/')) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // If the user is authenticated and tries to access login, redirect to dashboard
    if (isPublicPath && decoded && path === '/login') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
