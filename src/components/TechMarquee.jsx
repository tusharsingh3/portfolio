const ITEMS = [
  "React.js",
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
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-label="Technologies"
      className="marquee-wrap py-4 border-y border-border bg-card/40 overflow-hidden select-none"
    >
      <div className="marquee-track items-center gap-8 font-mono-tech text-xs sm:text-sm uppercase tracking-[0.16em] text-muted-foreground">
        {repeated.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 shrink-0">
            <span className="hover:text-foreground transition-colors">{item}</span>
            <span className="text-accent" aria-hidden="true">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
