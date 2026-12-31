import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Printer } from "lucide-react";
import { PROFILE, STACK_GROUPS, TIMELINE } from "../data/profile";
import { useFocusTrap } from "../lib/useFocusTrap";

export default function ResumeModal({ open, onClose }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useFocusTrap(open, panelRef, closeRef);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/65 backdrop-blur-sm p-4 sm:p-8 print-only-resume"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <motion.article
            ref={panelRef}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-border bg-card text-card-foreground shadow-2xl p-6 sm:p-10 space-y-6 print-only-resume"
          >
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
              <div className="space-y-1">
                <h2 id="resume-modal-title" className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {PROFILE.name}
                </h2>
                <p className="text-sm font-medium text-accent">{PROFILE.title} &middot; 6+ Years Experience</p>
                <p className="text-xs font-mono-tech text-muted-foreground">
                  {PROFILE.location} &middot; {PROFILE.email} &middot; tushar-singh.com
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <Printer size={13} aria-hidden="true" /> Print / PDF
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume view"
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </header>

            <section className="space-y-2">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-accent">Summary</h3>
              <p className="text-sm leading-relaxed text-foreground/90">{PROFILE.summary}</p>
            </section>

            <section className="space-y-3">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-accent">Technical Skills</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {STACK_GROUPS.map((g) => (
                  <div key={g.label} className="space-y-0.5">
                    <div className="font-semibold text-foreground">{g.label}</div>
                    <div className="text-muted-foreground">{g.items.join(", ")}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="font-mono-tech text-xs uppercase tracking-wider text-accent">Selected Experience &amp; Shipped Systems</h3>
              <div className="space-y-3">
                {TIMELINE.map((item) => (
                  <div key={item.title} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="text-sm font-semibold">
                        {item.title} <span className="font-normal text-muted-foreground">&middot; {item.org}</span>
                      </div>
                      <span className="font-mono-tech text-xs text-muted-foreground">{item.period}</span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <footer className="pt-3 border-t border-border text-xs font-mono-tech text-muted-foreground flex flex-wrap gap-4">
              <span>GitHub: github.com/tusharsingh3</span>
              <span>npm: npmjs.com/~tushar89</span>
            </footer>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
