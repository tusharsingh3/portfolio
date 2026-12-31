import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { TIMELINE } from "../data/profile";

export default function RadialTimeline() {
  return (
    <section id="experience" className="py-14 px-4 sm:px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <div className="section-eyebrow">Experience</div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            What I&apos;ve shipped
          </h2>
        </div>

        <div className="surface-card divide-y divide-border overflow-hidden">
          {TIMELINE.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.24) }}
              className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[160px_1fr_auto] gap-3 md:gap-6 items-start hover:bg-muted/30 transition-colors"
            >
              <div className="font-mono-tech text-xs text-accent pt-0.5">{item.period}</div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <span className="font-mono-tech text-xs text-muted-foreground">{item.org}</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                  {item.desc}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono-tech text-[11px] px-2 py-0.5 rounded-md border border-border bg-background/60 text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${item.title} (opens in new tab)`}
                className="inline-flex items-center gap-1 font-mono-tech text-xs text-muted-foreground hover:text-accent transition-colors shrink-0 md:pt-0.5"
              >
                Open <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
