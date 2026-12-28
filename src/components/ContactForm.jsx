import { useState } from "react";
import { ArrowUpRight, Copy, Check, Mail, Send } from "lucide-react";
import { PROFILE } from "../data/profile";

const CONTACT_ENDPOINT = "/api/contact";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "", honey: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.honey) return; // bot honeypot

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
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not send message right now.");
      }

      setStatus("sent");
      setForm({ name: "", email: "", message: "", honey: "" });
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
    <section id="contact" className="py-14 px-4 sm:px-6">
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
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-muted/40 font-mono-tech text-xs text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Copy email address"
              >
                {copiedEmail ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                {copiedEmail ? "Copied" : "Copy"}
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
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-3">
                <div className="font-mono-tech text-xs uppercase tracking-wider text-emerald-500">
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
                <input
                  type="text"
                  name="honey"
                  value={form.honey}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="font-mono-tech text-xs text-muted-foreground">Name</span>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm outline-none focus:border-accent transition-colors"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="font-mono-tech text-xs text-muted-foreground">Email</span>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm outline-none focus:border-accent transition-colors"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="font-mono-tech text-xs text-muted-foreground">Message</span>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="What are you building?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background/70 text-sm outline-none focus:border-accent transition-colors resize-y"
                  />
                </label>

                {status === "error" && (
                  <div className="text-xs text-rose-400 font-mono-tech">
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
