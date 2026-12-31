import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ARCHITECTURE_LAYERS } from "../data/profile";
import { cn } from "../lib/utils";

export default function ArchitectureMap({ activeLayer, onSelectLayer }) {
  return (
    <section id="architecture" className="py-14 px-4 sm:px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="section-eyebrow">Architecture Map</div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              How I build end-to-end
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono-tech text-muted-foreground">
            <span>
              Filter:{" "}
              <strong className="text-foreground">
                {activeLayer ? activeLayer.toUpperCase() : "ALL"}
              </strong>
            </span>
            {activeLayer && (
              <button
                type="button"
                onClick={() => onSelectLayer(null)}
                className="text-accent hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 items-stretch">
          {ARCHITECTURE_LAYERS.map((layer, idx) => {
            const active = activeLayer === layer.id;
            return (
              <div key={layer.id} className="contents">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelectLayer(active ? null : layer.id)}
                  aria-pressed={active}
                  className={cn(
                    "surface-card p-5 text-left flex flex-col justify-between gap-4 transition-colors",
                    active
                      ? "border-accent bg-accent/10 ring-1 ring-accent/40"
                      : "hover:border-accent/45"
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono-tech text-xs">
                      <span className="text-accent">LAYER {layer.code}</span>
                      <span className="text-muted-foreground">{active ? "ACTIVE" : "FILTER"}</span>
                    </div>
                    <h3 className="text-base font-semibold">{layer.name}</h3>
                    <p className="text-xs text-muted-foreground">{layer.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {layer.tech.map((t) => (
                      <span
                        key={t}
                        className="font-mono-tech text-[11px] px-2 py-0.5 rounded-md border border-border bg-background/60 text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </motion.button>

                {idx < ARCHITECTURE_LAYERS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center text-accent/70"
                  >
                    <ArrowRight size={18} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
