import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Locale } from "@/data/types";
import type { Decision } from "@/data/case-studies/types";

export function DecisionList({
  decisions,
  locale,
  whyLabel,
  tradeoffLabel,
}: {
  decisions: Decision[];
  locale: Locale;
  whyLabel: string;
  tradeoffLabel: string;
}) {
  return (
    <Accordion defaultValue={[0]} className="rounded-2xl border border-border bg-card px-5 sm:px-6">
      {decisions.map((decision, index) => (
        <AccordionItem key={decision.id} value={index}>
          <AccordionTrigger className="py-4 text-left hover:no-underline">
            <span className="flex items-baseline gap-3">
              <span className="shrink-0 font-mono text-xs text-primary">{decision.id}</span>
              <span className="font-display text-base font-semibold text-foreground">{decision.title[locale]}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <dl className="grid gap-4 pb-2 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/50 p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-primary">{whyLabel}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-foreground/90">{decision.why[locale]}</dd>
              </div>
              <div className="rounded-xl bg-muted/50 p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{tradeoffLabel}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-foreground/90">{decision.tradeoff[locale]}</dd>
              </div>
            </dl>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
