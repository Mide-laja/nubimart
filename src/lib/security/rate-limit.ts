import { NextResponse } from 'next/server';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

// Periodic cleanup prevents unbounded memory growth in long-lived Node runtimes.
function pruneExpired(now: number) {
  if (buckets.size < 500) return;
  buckets.forEach((entry, key) => {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  });
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

/**
 * Applies a simple fixed-window rate limit per action bucket + client IP.
 * Returns a 429 NextResponse when exceeded, or null when permitted.
 */
export function enforceRateLimit(
  req: Request,
  bucketName: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const now = Date.now();
  pruneExpired(now);

  const ip = getClientIp(req);
  const key = `${bucketName}:${ip}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (current.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfterSec) },
      }
    );
  }

  current.count += 1;
  return null;
}
