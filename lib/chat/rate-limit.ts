const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const PER_MINUTE_LIMIT = 10;
const PER_HOUR_LIMIT = 60;

type Bucket = { timestamps: number[] };

// In-memory sliding window per IP. Good enough for a single serverless
// instance; resets on cold start (accepted trade-off — see spec 07 §5.3).
// Upgrade path if this ever matters: Upstash Redis, same call signature.
const buckets = new Map<string, Bucket>();

export function checkRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSec?: number;
} {
  const now = Date.now();
  const bucket = buckets.get(ip) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < HOUR_MS);

  const lastMinute = bucket.timestamps.filter((t) => now - t < MINUTE_MS);
  if (lastMinute.length >= PER_MINUTE_LIMIT) {
    const oldest = Math.min(...lastMinute);
    buckets.set(ip, bucket);
    return { allowed: false, retryAfterSec: Math.ceil((oldest + MINUTE_MS - now) / 1000) };
  }

  if (bucket.timestamps.length >= PER_HOUR_LIMIT) {
    const oldest = Math.min(...bucket.timestamps);
    buckets.set(ip, bucket);
    return { allowed: false, retryAfterSec: Math.ceil((oldest + HOUR_MS - now) / 1000) };
  }

  bucket.timestamps.push(now);
  buckets.set(ip, bucket);
  return { allowed: true };
}
