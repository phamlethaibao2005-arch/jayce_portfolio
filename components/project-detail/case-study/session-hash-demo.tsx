"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Cookie, Database, KeyRound, RefreshCw, Skull, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const toHex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(text: string) {
  return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

type Attempt = { who: "user" | "attacker"; ok: boolean } | null;

export function SessionHashDemo() {
  const t = useTranslations("projectPage.cs.session");
  const [token, setToken] = useState("");
  const [stored, setStored] = useState("");
  const [leaked, setLeaked] = useState(false);
  const [attempt, setAttempt] = useState<Attempt>(null);

  const issue = async () => {
    const next = randomToken();
    const hash = await sha256(next);
    setToken(next);
    setStored(hash);
    setAttempt(null);
  };

  useEffect(() => {
    let cancelled = false;
    const next = randomToken();
    sha256(next).then((hash) => {
      if (cancelled) return;
      setToken(next);
      setStored(hash);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // The server never compares the presented value directly: it hashes it first.
  const present = async (who: "user" | "attacker") => {
    const presented = who === "user" ? token : stored;
    setAttempt({ who, ok: (await sha256(presented)) === stored });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-background p-4">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Cookie className="size-4 text-primary" aria-hidden />
            {t("cookie")}
          </p>
          <code className="mt-2 block min-h-10 break-all font-mono text-xs text-foreground">{token || "…"}</code>
        </div>
        <div className={cn("rounded-xl border p-4 transition-colors", leaked ? "border-red-500/50 bg-red-500/5" : "border-border bg-background")}>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Database className="size-4 text-primary" aria-hidden />
            {t("database")}
            {leaked && (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-white">
                <Skull className="size-3" aria-hidden />
                {t("leakedBadge")}
              </span>
            )}
          </p>
          <code className="mt-2 block min-h-10 break-all font-mono text-xs text-foreground">{stored || "…"}</code>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={issue}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
        >
          <RefreshCw className="size-4" aria-hidden />
          {t("newSession")}
        </button>
        <button
          type="button"
          onClick={() => present("user")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <KeyRound className="size-4" aria-hidden />
          {t("presentCookie")}
        </button>
        <button
          type="button"
          aria-pressed={leaked}
          onClick={() => {
            setLeaked((v) => !v);
            setAttempt(null);
          }}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
            leaked ? "border-red-500/60 text-red-700 dark:text-red-400" : "border-border text-foreground hover:border-red-500/40"
          )}
        >
          <Skull className="size-4" aria-hidden />
          {leaked ? t("unleak") : t("leak")}
        </button>
        {leaked && (
          <button
            type="button"
            onClick={() => present("attacker")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            {t("presentStolen")}
          </button>
        )}
      </div>

      <div aria-live="polite" className="mt-4 min-h-11">
        {attempt && (
          <p
            className={cn(
              "flex items-start gap-2 rounded-xl border px-3 py-2 text-sm",
              attempt.ok
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-300"
            )}
          >
            {attempt.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
            {t(attempt.who === "user" ? (attempt.ok ? "userOk" : "userFail") : attempt.ok ? "attackerOk" : "attackerFail")}
          </p>
        )}
      </div>
      <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">{t("note")}</p>
    </div>
  );
}
