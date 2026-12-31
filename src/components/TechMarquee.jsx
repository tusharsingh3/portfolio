const ITEMS = [
  "React.js",
  "Next.js",
  "Node.js",
  "TypeScript",
  ".NET",
  "MSSQL",
  "StarRocks",
  "PostgreSQL",
  "MongoDB",
  "Fastify",
  "Elasticsearch",
  "Chrome MV3",
  "OpenTelemetry",
];

export default function TechMarquee() {
  return (
    <div
      aria-label="Technologies"
      className="marquee-wrap py-4 border-y border-border bg-card/40 overflow-hidden select-none"
    >
      <div className="marquee-track items-center gap-8 font-mono-tech text-xs sm:text-sm uppercase tracking-[0.16em] text-muted-foreground">
        {ITEMS.map((item) => (
          <span key={`primary-${item}`} className="inline-flex items-center gap-8 shrink-0">
            <span className="hover:text-foreground transition-colors">{item}</span>
            <span className="text-accent" aria-hidden="true">/</span>
          </span>
        ))}
        <div aria-hidden="true" className="inline-flex items-center gap-8 shrink-0">
          {ITEMS.map((item) => (
            <span key={`dup-${item}`} className="inline-flex items-center gap-8 shrink-0">
              <span>{item}</span>
              <span className="text-accent">/</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
