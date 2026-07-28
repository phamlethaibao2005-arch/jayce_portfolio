// Falls back to localhost for local dev/build — set NEXT_PUBLIC_SITE_URL
// in production (spec 10 §2) so metadata/sitemap/robots use the real domain.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
