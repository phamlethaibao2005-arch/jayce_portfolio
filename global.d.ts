import type { routing } from "@/i18n/routing";
import type messages from "@/messages/en.json";

// Augments next-intl's `AppConfig` (from `use-intl/core`, re-exported by
// `next-intl` via `export *`) so `Locale` and `Messages` are no longer typed
// as bare `string` / `Record<string, any>`. Without this, a typo'd
// translation key (e.g. `t("comon.buildingInProgres")`) compiles clean and
// only fails at runtime.
//
// Pattern per next-intl's own type declarations:
// node_modules/use-intl/dist/types/core/AppConfig.d.ts
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
