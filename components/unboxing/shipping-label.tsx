"use client";

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { contactSchema, type ContactFormValues } from "@/lib/schemas/contact";
import { EMAIL, GITHUB_HREF, LINKEDIN_HREF, RESUME_HREF } from "./content";
import { ExternalLink } from "./external-link";
import { Reveal } from "./reveal";
import { Sticker } from "./sticker";
import styles from "./unboxing.module.css";

type SubmitStatus = "idle" | "submitting" | "success" | "error";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

export function ShippingLabel() {
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Request failed");
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  };

  const fieldProps = (name: keyof ContactFormValues) => ({
    id: `contact-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    ...register(name),
  });

  return (
    <section id="contact" className={styles.contact}>
      <div className={styles.wrap}>
        <h2>Ship it to me</h2>
        <Reveal className={styles.labelWrap} tilt={4}>
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className={`${styles.paper} ${styles.label}`}
          >
            <div>
              <mark>From</mark>
              <h3>Your team</h3>
              <Field id="contact-name" label="Your name" error={errors.name?.message}>
                <input type="text" autoComplete="name" {...fieldProps("name")} />
              </Field>
              <Field id="contact-email" label="Your email" error={errors.email?.message}>
                <input type="email" autoComplete="email" {...fieldProps("email")} />
              </Field>
            </div>
            <div>
              <mark>To</mark>
              <h3>Võ Lê Quang Vinh</h3>
              <p>Ho Chi Minh City, Vietnam</p>
            </div>
            <div className={styles.email}>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
            <div className={styles.contents}>
              <Field
                id="contact-message"
                label="What’s inside"
                error={errors.message?.message}
              >
                <textarea
                  rows={3}
                  enterKeyHint="send"
                  placeholder="Got a product that needs a frontend developer?"
                  {...fieldProps("message")}
                />
              </Field>
              <div className={styles.send}>
                <button type="submit" disabled={status === "submitting"}>
                  {status === "submitting" ? "Sending…" : "Send it"}
                </button>
                <p role="status">
                  {status === "success" && "Sent. I’ll reply by email."}
                  {status === "error" && "That didn’t go through. Please email me instead."}
                </p>
              </div>
            </div>
            <div className={styles.labelFooter}>
              <div className={styles.links}>
                <ExternalLink href={GITHUB_HREF}>GitHub</ExternalLink>
                <ExternalLink href={LINKEDIN_HREF}>LinkedIn</ExternalLink>
                <ExternalLink href={RESUME_HREF}>CV</ExternalLink>
              </div>
              <span aria-hidden className={styles.barcode} />
            </div>
          </form>
          <Sticker
            name="brace"
            className={styles.cornerSticker}
            style={{ rotate: "14deg" }}
          />
          <Sticker name="semicolon" className={styles.sideSticker} style={{ rotate: "-12deg" }} />
        </Reveal>
      </div>
    </section>
  );
}
