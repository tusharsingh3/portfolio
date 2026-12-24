import { useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import { PROFILE } from "../data/profile";

export default function ContactForm() {
  const [copied, setCopied] = useState(false);

  const copySite = async () => {
    try {
      await navigator.clipboard.writeText("https://tusharsinghdev.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="surface-card p-6 sm:p-10 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center">
          <div className="space-y-2.5">
            <div className="section-eyebrow">Contact</div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Let&apos;s build something that ships.
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
              {PROFILE.availability}. Based in {PROFILE.location} ({PROFILE.timeZone}).
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              href={PROFILE.links.npm}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/60 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
            >
              npm <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              href={PROFILE.links.chromeExtension}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/60 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
            >
              Chrome Store <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={copySite}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/60 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? "Link copied" : "Copy URL"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
