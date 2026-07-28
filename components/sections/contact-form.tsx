"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

// Falls back to the legacy site's working Formspree ID if the env var
// isn't set — see .env.example (Task 11).
const FORMSPREE_ENDPOINT = `https://formspree.io/f/${
  process.env.NEXT_PUBLIC_CONTACT_FORMSPREE_ID ?? "mpwyqrqd"
}`;

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email(),
  subject: z.string().max(150).optional(),
  message: z.string().min(10).max(2000),
  _gotcha: z.string().max(0).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const t = useTranslations("contact");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (values._gotcha) {
      // Honeypot tripped — silently drop, no network call, no toast.
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error("Formspree request failed");
      }

      toast.success(t("toast.success"));
      reset();
    } catch {
      toast.error(t("toast.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="sr-only"
        aria-hidden="true"
        {...register("_gotcha")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="contact-name">
            {t("form.name.label")}
          </FieldLabel>
          <Input
            id="contact-name"
            placeholder={t("form.name.placeholder")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError>{errors.name && t("errors.name")}</FieldError>
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="contact-email">
            {t("form.email.label")}
          </FieldLabel>
          <Input
            id="contact-email"
            type="email"
            placeholder={t("form.email.placeholder")}
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError>{errors.email && t("errors.email")}</FieldError>
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="contact-subject">
          {t("form.subject.label")}
        </FieldLabel>
        <Input
          id="contact-subject"
          placeholder={t("form.subject.placeholder")}
          {...register("subject")}
        />
      </Field>
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="contact-message">
          {t("form.message.label")}
        </FieldLabel>
        <Textarea
          id="contact-message"
          rows={5}
          placeholder={t("form.message.placeholder")}
          aria-invalid={!!errors.message}
          {...register("message")}
        />
        <FieldError>{errors.message && t("errors.message")}</FieldError>
      </Field>
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full sm:w-auto"
      >
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isSubmitting ? t("form.submitting") : t("form.submit")}
      </Button>
    </form>
  );
}
