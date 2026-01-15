import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { rateLimit } from '@/lib/rate-limit'

const isProtectedRoute = createRouteMatcher(['/dashboard(.*)', '/admin(.*)'])
const isApiRoute = createRouteMatcher(['/api(.*)'])

// Initialize rate limiter: 100 requests per minute per IP
const limiter = rateLimit({
  interval: 60 * 1000, // 60 seconds
  uniqueTokenPerInterval: 500, // Max 500 users per second
})

export default clerkMiddleware(async (auth, req) => {
  // 1. Security Headers (OWASP)
  const headers = new Headers(req.headers);
  const response = NextResponse.next({
    request: {
      headers: headers,
    },
  });

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Basic CSP - relaxed for now to prevent blocking Clerk redirects/scripts
  // response.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://clerk.browser.v8.dev https://challenges.cloudflare.com https://*.clerk.accounts.dev; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://img.clerk.com; connect-src 'self' https://clerk.browser.v8.dev https://clerk.siddarthvijayanand.com https://*.clerk.accounts.dev; font-src 'self'; frame-src 'self' https://challenges.cloudflare.com");

  // 2. Rate Limiting for API Routes (skip for internal read operations)
  if (isApiRoute(req)) {
    // Only rate limit write operations and scan endpoints more strictly
    // Allow normal dashboard API calls without strict limits
    const isHeavyOperation = req.url.includes('/api/scan-url') ||
      req.url.includes('/api/scan-repo') ||
      req.method === 'POST' && req.url.includes('/api/onboarding');

    const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
    const limit = isHeavyOperation ? 40 : 200; // Relaxed limits: 40/min for scans, 200/min for others
    const { isRateLimited, limit: rateLimit, currentUsage } = limiter.check(limit, ip);

    if (isRateLimited) {
      return new NextResponse(JSON.stringify({ error: "Too Many Requests", retryAfter: 60 }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "X-RateLimit-Limit": rateLimit.toString(),
          "X-RateLimit-Remaining": Math.max(0, rateLimit - currentUsage).toString(),
        }
      });
    }
  }

  if (isProtectedRoute(req)) await auth.protect()

  return response;
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
