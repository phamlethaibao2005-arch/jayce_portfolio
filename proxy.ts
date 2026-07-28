import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Excludes root-level metadata file-convention routes (icon/apple-icon
  // have no file extension in their URL, so `.*\\..*` alone doesn't catch
  // them — without this they'd get redirected to a nonexistent `/en/icon`
  // by the locale-prefix logic below) alongside the existing api/_next/
  // _vercel/static-file exclusions.
  matcher: [
    "/((?!api|_next|_vercel|icon|apple-icon|manifest\\.webmanifest|sitemap\\.xml|robots\\.txt|.*\\..*).*)",
  ],
};
