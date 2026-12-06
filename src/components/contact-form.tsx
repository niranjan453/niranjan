"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { personal } from "@/data/personal";
import { services } from "@/data/services";
import { budgetsFor, contactFields, currencies, isProjectPurpose, purposes, resumeFields, timelines } from "@/lib/contact-schema";
import { trackEvent } from "./client";
import { Button } from "./ui/button";

type Widget = {
  render(element: HTMLElement, options: {
    sitekey: string; action: string; theme: "auto"; size: "compact" | "flexible";
    "response-field": boolean;
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
  }): string;
  reset(id: string): void;
  remove(id: string): void;
};

type ApiResult = { ok: true; reference: string } | { ok: false; message: string; fields?: Record<string, string[]> };
const turnstile = () => (window as Window & { turnstile?: Widget }).turnstile;

export function ContactForm({ service = "", initialPurpose = "", initialResume = "", siteKey, resumeChoices, mode = "contact" }: {
  service?: string;
  initialPurpose?: string;
  initialResume?: string;
  siteKey: string;
  resumeChoices: ReadonlyArray<readonly [string, string]>;
  mode?: "contact" | "resume";
}) {
  const id = useId();
  const challenge = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const lock = useRef(false);
  const status = useRef<HTMLDivElement>(null);
  const [purpose, setPurpose] = useState(initialPurpose);
  const projectFields = isProjectPurpose(purpose);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [currency, setCurrency] = useState("");
  const [budget, setBudget] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");

  useEffect(() => {
    const api = turnstile();
    if (!api || !ready || !challenge.current) return;
    const widgetId = api.render(challenge.current, {
      sitekey: siteKey, action: mode, theme: "auto", size: challenge.current.clientWidth < 300 ? "compact" : "flexible",
      "response-field": false,
      callback: setToken,
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        setMessage("The security check could not load. Refresh the page to try again.");
      },
    });
    widget.current = widgetId;
    return () => { api.remove(widgetId); widget.current = null; };
  }, [ready, siteKey, mode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const raw = new FormData(form);
    const schema = mode === "resume" ? resumeFields : contactFields;
    const parsed = schema.safeParse({ ...Object.fromEntries(raw), consent: raw.has("consent") });
    setMessage("");
    setErrors({});
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors(fields);
      const first = Object.keys(fields)[0];
      form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus();
      return;
    }
    if (!token) {
      setMessage("Complete the security check before submitting.");
      status.current?.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      const response = await fetch(mode === "resume" ? "/api/resume/send" : "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, token }),
        signal: AbortSignal.timeout(20_000),
      });
      const result: ApiResult = await response.json();
      if (!response.ok || !result.ok) {
        setMessage(result.ok ? "The enquiry could not be confirmed. Please retry." : result.message);
        if (!result.ok && result.fields) setErrors(result.fields);
      } else {
        trackEvent(mode === "resume" ? "Resume email request" : "Contact submission");
        setReference(result.reference);
      }
    } catch {
      setMessage("The enquiry could not be confirmed. Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
      setToken("");
      if (widget.current !== null) turnstile()?.reset(widget.current);
      status.current?.focus();
    }
  }

  const fieldProps = (name: string) => ({
    name, id: id + "-" + name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? id + "-" + name + "-error" : undefined,
  });
  const errorText = (name: string) => errors[name]?.[0] && <p id={id + "-" + name + "-error"} className="error-message">{errors[name]?.[0]}</p>;
  const input = (name: string, label: string, type: string, autoComplete: string, maxLength: number, required = false) => (
    <div className="field"><label htmlFor={id + "-" + name}>{label}{required ? " (required)" : ""}</label>
      <input {...fieldProps(name)} type={type} autoComplete={autoComplete} maxLength={maxLength} required={required} />{errorText(name)}</div>
  );
  const dropdown = (name: string, label: string, values: readonly (readonly [string, string])[], options: {
    required?: boolean; defaultValue?: string; value?: string; onChange?: (value: string) => void;
  } = {}) => <div className="field"><label htmlFor={id + "-" + name}>{label}{options.required ? " (required)" : ""}</label>
    <select {...fieldProps(name)} required={options.required} defaultValue={options.defaultValue} value={options.value}
      onChange={options.onChange ? (event) => options.onChange?.(event.target.value) : undefined}>
      <option value="">Select {label.toLowerCase()}</option>
      {values.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
    </select>{errorText(name)}</div>;
  const options = (values: readonly string[]) => values.map((value) => [value, value] as const);

  return <div className="contact-form">
    <h2>{mode === "resume" ? "Email me a resume" : "Send a message"}</h2>
    {!siteKey && <p className="form-note">Email <a href={"mailto:" + personal.email}>{personal.email}</a> {mode === "resume" ? "if you’d like a copy in your inbox." : "to tell me what you have in mind."}</p>}
    <div ref={status} tabIndex={-1} role="status" aria-live="polite">
      {reference && <p className="success-message">{mode === "resume" ? "Your resume request was accepted for email delivery." : "Your enquiry was accepted for processing."} Reference {reference}.</p>}
      {message && <p className="error-message">{message} <a href={"mailto:" + personal.email}>Email Niranjan directly</a>.</p>}
    </div>
    {!reference && siteKey && <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setReady(true)}
        onError={() => setMessage("The security check could not load. Refresh the page to try again.")} />
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          {input("name", "Full name", "text", "name", 100, true)}
          {input("email", "Email address", "email", "email", 254, true)}
          {mode === "contact" && <>
            {input("phone", "Phone number", "tel", "tel", 32)}
            {input("company", "Company or organization", "text", "organization", 120)}
            {input("country", "Country", "text", "country-name", 100)}
            {dropdown("purpose", "Purpose of contact", purposes, { required: true, value: purpose, onChange: (value) => {
              setPurpose(value);
              setBudget("");
              setCurrency("");
            } })}
            {projectFields && <>
              {dropdown("service", "Required service", services.map(([key, title]) => [key, title] as const), { defaultValue: service, required: purpose === "freelance" })}
              {dropdown("timeline", "Expected timeline", options(timelines))}
              {dropdown("currency", "Preferred currency", options(currencies), { value: currency, onChange: (value) => { setCurrency(value); setBudget(""); } })}
              {dropdown("budget", "Estimated budget", options(budgetsFor(currency)), { value: budget, onChange: setBudget })}
            </>}
            {input("subject", "Subject", "text", "off", 140, true)}
            <div className="field full"><label htmlFor={id + "-description"}>Message or project description (required)</label>
              <textarea {...fieldProps("description")} minLength={10} maxLength={4000} required />
              {errorText("description")}</div>
          </>}
          {resumeChoices.length > 0 && dropdown("resume", "Resume preference", resumeChoices, { defaultValue: initialResume, required: mode === "resume" })}
          <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="full"><div className="consent">
            <input {...fieldProps("consent")} type="checkbox" required />
            <label htmlFor={id + "-consent"}>{mode === "resume" ? "I agree to receive my selected resume by email. See the " : "I agree to the processing of my enquiry and any resume preference as described in the "}<Link href="/privacy">Privacy Policy</Link>.</label>
          </div>{errorText("consent")}</div>
          <div className="full turnstile" ref={challenge} />
          <Button disabled={busy} type="submit">{busy ? "Submitting…" : mode === "resume" ? "Send to my email" : "Send enquiry"}<ArrowUpRight size={17} aria-hidden="true" /></Button>
        </div>
      </form>
    </>}
  </div>;
}
