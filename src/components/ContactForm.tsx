"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { ArrowUpRight, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { formName, sendInquiry } from "@/lib/web3forms";
import styles from "./Contact.module.css";

const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
// Web3Forms' shared public hCaptcha site key. The submission key is separate.
const siteKey = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
const fields = [
  { name: "name", label: "Full Name", type: "text", autoComplete: "name", limit: 100, required: true },
  { name: "email", label: "Email Address", type: "email", autoComplete: "email", limit: 254, required: true },
  { name: "company", label: "Company Name", type: "text", autoComplete: "organization", limit: 150, required: false },
  { name: "phone", label: "Phone Number", type: "tel", autoComplete: "tel", limit: 40, required: false },
  { name: "subject", label: "Subject", type: "text", autoComplete: "off", limit: 150, required: true },
  { name: "message", label: "Message", type: "textarea", autoComplete: "off", limit: 5000, required: true },
] as const;
type Field = typeof fields[number];
type Errors = Partial<Record<Field["name"], string>>;

function validate(field: Field, input: HTMLInputElement | HTMLTextAreaElement) {
  const value = input.value.trim();
  if (field.required && !value) return `Enter your ${field.label.toLowerCase()}.`;
  if (field.name === "email" && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return "Enter a valid email address.";
  }
  return "";
}

function magnet(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== "mouse" || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  button.style.translate = `${(event.clientX - rect.left - rect.width / 2) * .075}px ${(event.clientY - rect.top - rect.height / 2) * .15}px`;
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const captcha = useRef<HCaptcha>(null);
  const verification = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const request = useRef<AbortController | null>(null);
  const [captchaSize, setCaptchaSize] = useState<"normal" | "compact" | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const sending = status === "sending";

  useEffect(() => {
    // Mount once near Contact so visits to the hero don't load third-party scripts.
    const form = formRef.current!;
    const resize = () => {
      const size = form.clientWidth < 307 ? "compact" : "normal";
      setCaptchaSize(size);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        resize();
        window.addEventListener("resize", resize);
      }
    }, { rootMargin: "300px" });
    observer.observe(form);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      request.current?.abort();
    };
  }, []);

  useEffect(() => { token.current = ""; }, [captchaSize]);

  function checkField(field: Field, input: HTMLInputElement | HTMLTextAreaElement) {
    const error = validate(field, input);
    setErrors(previous => ({ ...previous, [field.name]: error }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (request.current) return;
    const data = new FormData(form);
    if (data.has("botcheck")) return;

    const next: Errors = {};
    for (const field of fields) {
      const input = form.elements.namedItem(field.name) as HTMLInputElement | HTMLTextAreaElement;
      const error = validate(field, input);
      if (error) next[field.name] = error;
      data.set(field.name, input.value.trim());
    }
    setErrors(next);
    setStatus("idle");
    setFailure("");
    const first = fields.find(field => next[field.name]);
    if (first) {
      (form.elements.namedItem(first.name) as HTMLElement).focus();
      return;
    }
    if (!accessKey) {
      setFailure("The form is unavailable. Please email Altaf directly.");
      return;
    }
    if (!token.current) {
      setCaptchaError(current => current || "Complete the verification before sending.");
      verification.current?.focus();
      return;
    }
    data.set("h-captcha-response", token.current);

    const controller = new AbortController();
    request.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 20000);
    setStatus("sending");
    setCaptchaError("");
    try {
      const response = await sendInquiry(data, accessKey, controller.signal);
      if (response.ok) {
        form.reset();
        setErrors({});
        setStatus("sent");
      } else {
        setStatus("idle");
        setFailure(response.status === 429
          ? "Too many attempts. Please try later or email Altaf directly."
          : "Your message couldn’t be sent. Verify again and retry, or email Altaf directly.");
      }
    } catch {
      setStatus("idle");
      setFailure("We couldn’t confirm delivery. Check your connection or email Altaf directly.");
    } finally {
      clearTimeout(timer);
      request.current = null;
      token.current = "";
      captcha.current?.resetCaptcha();
    }
  }

  return (
    <form ref={formRef} name={formName} aria-label="Contact Altaf Khan" method="post" noValidate
      className={styles.form} onSubmit={submit} aria-busy={sending}>
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {fields.map(field => {
        const error = errors[field.name];
        const id = `contact-${field.name}`;
        const props = {
          id, name: field.name, required: field.required, autoComplete: field.autoComplete,
          maxLength: field.limit, readOnly: sending, placeholder: " ",
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? id + "-error" : undefined,
          onBlur: (e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => checkField(field, e.currentTarget),
          onChange: (e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (status === "sent") setStatus("idle");
            if (failure) setFailure("");
            if (error) checkField(field, e.currentTarget);
          },
        };
        return (
          <div key={field.name} className={styles.field} data-full={field.name === "subject" || field.name === "message"}>
            {field.type === "textarea" ? <textarea {...props} rows={4} /> : <input {...props} type={field.type} />}
            <label htmlFor={id}>{field.label}{!field.required && <small> (optional)</small>}</label>
            {error && <span id={id + "-error"} className={styles.problem} role="alert">{error}</span>}
          </div>
        );
      })}
      <div className={styles.controls}>
        <div className={styles.verification} ref={verification} tabIndex={-1} role="group"
          aria-label="Spam protection" aria-describedby={captchaError ? "verification-error" : undefined}>
          {captchaSize && accessKey && <HCaptcha
            key={captchaSize} ref={captcha} sitekey={siteKey} size={captchaSize}
            reCaptchaCompat={false} theme="dark"
            onVerify={value => { token.current = value; setCaptchaError(""); }}
            onExpire={() => { token.current = ""; setCaptchaError("Verification expired. Please verify again."); }}
            onError={() => { token.current = ""; setCaptchaError("Verification failed. Refresh the page or email Altaf directly."); }}
          />}
        </div>
        <button type="submit" disabled={!captchaSize || sending} className={styles.send}
          onPointerMove={magnet} onPointerLeave={e => { e.currentTarget.style.translate = ""; }}>
          {sending ? <>Sending… <LoaderCircle aria-hidden className={styles.spin} size={20} /></>
            : <>Send Message <ArrowUpRight size={20} strokeWidth={2.3} aria-hidden /></>}
        </button>
      </div>
      <div className={styles.feedback}>
        {captchaError && <p id="verification-error" role="alert" className={styles.problem}>{captchaError}</p>}
        {failure && <p role="alert" className={styles.problem}><CircleAlert size={18} aria-hidden />{failure}</p>}
        <div role="status" aria-live="polite">
          {status === "sent" && <p className={styles.success}><CircleCheck size={20} aria-hidden />Message sent. Thank you for reaching out.</p>}
        </div>
        <noscript>Please enable JavaScript to send a message, or use the email link.</noscript>
      </div>
    </form>
  );
}
