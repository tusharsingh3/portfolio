import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Copy, Check, Mail, Send } from "lucide-react";
import { PROFILE } from "../data/profile";
import { useCopyToClipboard } from "../lib/useCopyToClipboard";

const CONTACT_ENDPOINT = "/api/contact";
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "", honey: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef(null);
  const widgetIdRef = useRef(null);
  const { copied: copiedEmail, copy: copyEmail } = useCopyToClipboard(1800);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetIdRef.current !== null) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "auto",
        callback: (token) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.head.appendChild(script);

    return () => {
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup failure
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.honey) {
      setStatus("sent");
      setForm({ name: "", email: "", message: "", honey: "" });
      return;
    }

    setStatus("sending");
    setErrorMsg("");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          honey: form.honey,
          turnstileToken,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not send message right now.");
      }

      setStatus("sent");
      setForm({ name: "", email: "", message: "", honey: "" });
      setTurnstileToken("");
      if (window.turnstile && widgetIdRef.current !== null) {
        window.turnstile.reset(widgetIdRef.current);
      }
    } catch (err) {
      setStatus("error");
      if (err?.name === "AbortError") {
        setErrorMsg("Request timed out. Please use the direct email link.");
      } else {
        setErrorMsg(err?.message || "Delivery failed. Use the direct email link instead.");
      }
    } finally {
      clearTimeout(timer);
    }
  };

  return (
    <section id="contact" className="py-14 px-4 sm:px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <div className="surface-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <div className="section-eyebrow">Contact</div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
                Let&apos;s build something that ships.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {PROFILE.availability}. Based in {PROFILE.location} ({PROFILE.timeZone}).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-muted/60 font-mono-tech text-xs hover:border-accent/40 transition-colors"
              >
                <Mail size={13} aria-hidden="true" />
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={() => copyEmail(PROFILE.email)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-muted/40 font-mono-tech text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Copy email address"
              >
                {copiedEmail ? (
                  <Check size={13} className="text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
                <span aria-live="polite">{copiedEmail ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 font-mono-tech text-xs text-muted-foreground">
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent transition-colors"
              >
                GitHub <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={PROFILE.links.npm}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent transition-colors"
              >
                npm <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={PROFILE.links.chromeExtension}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent transition-colors"
              >
                Chrome Store <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right real form */}
          <div className="lg:col-span-7">
            {status === "sent" ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-emerald-600/30 bg-emerald-500/10 p-6 space-y-3"
              >
                <div className="font-mono-tech text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Message Sent
                </div>
                <p className="text-sm text-foreground">
                  Thanks for reaching out — your message has been submitted to {PROFILE.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="text-xs font-mono-tech text-accent hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div
                  className="sr-only"
                  aria-hidden="true"
                >
                  <label htmlFor="contact-website-trap">Website</label>
                  <input
                    id="contact-website-trap"
                    type="text"
                    name="honey"
                    value={form.honey}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="new-password"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="font-mono-tech text-xs text-muted-foreground">Name</span>
                    <input
                      type="text"
                      name="name"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm focus:border-accent transition-colors"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-mono-tech text-xs text-muted-foreground">Email</span>
                    <input
                      type="email"
                      name="email"
                      required
                      maxLength={200}
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm focus:border-accent transition-colors"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="font-mono-tech text-xs text-muted-foreground">Message</span>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    maxLength={5000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="What are you building?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm focus:border-accent transition-colors resize-y"
                  />
                </label>

                {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}

                {status === "error" && (
                  <div
                    role="alert"
                    className="text-xs text-rose-700 dark:text-rose-400 font-mono-tech"
                  >
                    {errorMsg}{" "}
                    <a href={`mailto:${PROFILE.email}`} className="underline text-accent">
                      Open email app
                    </a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent text-accent-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity w-full sm:w-auto"
                >
                  <Send size={14} aria-hidden="true" />
                  {status === "sending" ? "Sending..." : "Send Enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
