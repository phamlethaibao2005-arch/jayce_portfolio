import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // `app/[locale]/layout.tsx` is this app's only layout (a top-level
    // dynamic segment), so there's no static root shell to compose a 404
    // page from for URLs that don't match any route at all. This enables
    // `app/global-not-found.tsx` to handle that case. See
    // node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
