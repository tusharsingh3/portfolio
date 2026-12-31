import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import { PROFILE, STATS } from "../data/profile";
import { scrollToSection } from "../lib/scroll";
import InteractiveMesh from "./InteractiveMesh";

function formatIST() {
  return new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: false,
  });
}

function ISTClock() {
  const [clock, setClock] = useState(formatIST);

  useEffect(() => {
    const id = setInterval(() => setClock(formatIST()), 1000);
    return () => clearInterval(id);
  }, []);

  return <span>{clock} IST</span>;
}

export default function HeroBento({ theme, onOpenResume }) {
  const [imgSrc, setImgSrc] = useState(PROFILE.photo);
  const heroRef = useRef(null);

  const handleMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="home"
      ref={heroRef}
      onMouseMove={handleMove}
      className="relative pt-24 pb-12 px-4 sm:px-6 overflow-hidden scroll-mt-20"
    >
      {/* Interactive Canvas Mesh */}
      <InteractiveMesh theme={theme} />

      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(560px circle at var(--mx, 50%) var(--my, 18%), hsl(var(--accent) / 0.12), transparent 62%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Intro Bento Tile */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-8 surface-card p-6 sm:p-9 flex flex-col justify-between gap-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              {PROFILE.location}
            </span>
            <ISTClock />
          </div>

          <div className="space-y-4">
            <div className="section-eyebrow">Full-Stack Developer &middot; 6+ Years</div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.04em] leading-[1.02] text-balance">
              {PROFILE.name}
              <span className="text-accent">.</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              {PROFILE.summary}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PROFILE.pillars.map((pillar) => (
                <span
                  key={pillar}
                  className="font-mono-tech text-xs px-2.5 py-1 rounded-full border border-border bg-muted/60 text-foreground/90"
                >
                  {pillar}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToSection("work")}
              className="px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              View Selected Work
            </button>
            {onOpenResume && (
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/50 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
              >
                <FileText size={14} aria-hidden="true" /> Resume
              </button>
            )}
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/50 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
            >
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              href={PROFILE.links.npm}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-muted/50 text-xs sm:text-sm font-medium hover:border-accent/40 transition-colors"
            >
              npm (~tushar89) <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Right Stack: Portrait + Verified Counts */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card p-3 overflow-hidden"
          >
            <div className="relative aspect-[4/3] sm:aspect-square lg:aspect-[16/10] w-full rounded-xl overflow-hidden bg-muted">
              <img
                src={imgSrc}
                width={1024}
                height={1536}
                fetchPriority="high"
                decoding="async"
                alt="Portrait of Tushar Singh"
                onError={() => {
                  if (imgSrc !== PROFILE.photoFallback) setImgSrc(PROFILE.photoFallback);
                }}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="surface-card p-5 grid grid-cols-2 gap-4 content-center"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <div className="font-mono-tech text-2xl sm:text-3xl font-bold text-foreground">
                  <span className={s.label.includes("Years") ? "text-accent" : ""}>{s.value}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
