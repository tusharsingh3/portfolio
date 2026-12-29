import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, Copy, Check, Link2 } from "lucide-react";
import { PROJECTS } from "../data/profile";
import { cn } from "../lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "product", label: "Product" },
  { id: "npm", label: "npm" },
  { id: "extension", label: "Extension" },
  { id: "client", label: "Client" },
];

export default function ProjectGallery({ activeLayer, onClearLayer, selectedProject, onSelectProject }) {
  const [group, setGroup] = useState("all");
  const [copied, setCopied] = useState(false);
  const [sharedLink, setSharedLink] = useState(false);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e) => {
      if (e.key === "Escape") onSelectProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProject, onSelectProject]);

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setSharedLink(true);
      setTimeout(() => setSharedLink(false), 1600);
    } catch {
      setSharedLink(false);
    }
  };

  const filtered = PROJECTS.filter((p) => {
    const matchGroup = group === "all" || p.group === group;
    const matchLayer = !activeLayer || p.layers.includes(activeLayer);
    return matchGroup && matchLayer;
  });

  const copyInstall = async (cmd) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="work" className="py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="section-eyebrow">Selected Work</div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Shipped products &amp; open source
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => {
              const active = group === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGroup(f.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                    active
                      ? "bg-accent text-accent-foreground border-accent"
                      : "border-border bg-card/70 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              );
            })}
            {activeLayer && (
              <button
                type="button"
                onClick={onClearLayer}
                className="px-3 py-1.5 rounded-full text-xs font-mono-tech border border-accent/40 bg-accent/10 text-accent"
              >
                layer: {activeLayer} ×
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {filtered.map((p, idx) => {
            const spanClass =
              group === "all" && !activeLayer && p.featured
                ? idx === 0
                  ? "md:col-span-7"
                  : "md:col-span-5"
                : group === "all" && !activeLayer
                  ? idx < 5
                    ? "md:col-span-4"
                    : "md:col-span-6"
                  : "md:col-span-6";

            return (
              <motion.button
                key={p.id}
                type="button"
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onClick={() => {
                  setCopied(false);
                  onSelectProject(p);
                }}
                className={cn(
                  spanClass,
                  "surface-card p-5 text-left flex flex-col justify-between gap-4 group hover:border-accent/50 transition-colors"
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: p.dot }}
                        aria-hidden="true"
                      />
                      {p.n} &middot; {p.cat}
                    </span>
                    <span>{p.year}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight group-hover:text-accent transition-colors">
                      {p.title}
                    </h3>
                    <ArrowUpRight
                      size={16}
                      className="text-muted-foreground group-hover:text-accent transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <span
                        key={s}
                        className="font-mono-tech text-[11px] px-2 py-0.5 rounded-md bg-muted/70 text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono-tech text-[11px] text-accent">
                    {p.install ?? p.note}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Slide-over Project Detail Drawer */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
            onClick={() => onSelectProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full border-l border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-y-auto shadow-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="section-eyebrow">
                      {selectedProject.n} &middot; {selectedProject.cat} &middot; {selectedProject.year}
                    </div>
                    <h3 id="drawer-title" className="text-2xl font-bold tracking-tight mt-1">
                      {selectedProject.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={copyShareLink}
                      className="h-8 px-2.5 rounded-full border border-border inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                      title="Copy direct link to this project"
                    >
                      {sharedLink ? <Check size={13} className="text-emerald-500" /> : <Link2 size={13} />}
                      {sharedLink ? "Copied" : "Share"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProject(null)}
                      className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                      aria-label="Close project details"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedProject.desc}
                </p>

                <div className="font-mono-tech text-xs px-3 py-2 rounded-lg bg-muted/60 border border-border text-foreground/90">
                  {selectedProject.note}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-mono-tech uppercase tracking-wider text-muted-foreground">
                    Architecture Layers
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.layers.map((l) => (
                      <span
                        key={l}
                        className="font-mono-tech text-xs px-2.5 py-1 rounded-md border border-accent/35 bg-accent/10 text-accent"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-mono-tech uppercase tracking-wider text-muted-foreground">
                    Stack
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.stack.map((s) => (
                      <span
                        key={s}
                        className="font-mono-tech text-xs px-2.5 py-1 rounded-md border border-border bg-muted/50"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedProject.install && (
                  <div className="space-y-2">
                    <div className="text-xs font-mono-tech uppercase tracking-wider text-muted-foreground">
                      Install
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-background border border-border font-mono-tech text-xs">
                      <code className="text-accent">$ {selectedProject.install}</code>
                      <button
                        type="button"
                        onClick={() => copyInstall(selectedProject.install)}
                        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                      >
                        {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                    {selectedProject.snippet && (
                      <pre className="p-3 rounded-lg bg-background/70 border border-border font-mono-tech text-xs whitespace-pre-wrap leading-relaxed">
                        {selectedProject.snippet}
                      </pre>
                    )}
                  </div>
                )}
              </div>

              <a
                href={selectedProject.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-accent text-accent-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Open Live Link <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
