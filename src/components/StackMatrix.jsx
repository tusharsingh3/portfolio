import { STACK_GROUPS, PRINCIPLES } from "../data/profile";
import PackageTerminal from "./PackageTerminal";

export default function StackMatrix() {
  return (
    <section id="stack" className="py-14 px-4 sm:px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <div className="section-eyebrow">Stack &amp; Packages</div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Daily drivers &amp; open source
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STACK_GROUPS.map((group) => (
              <div key={group.label} className="surface-card p-5 space-y-3">
                <div className="font-mono-tech text-xs uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="font-mono-tech text-xs px-2.5 py-1 rounded-lg border border-border bg-muted/50 text-foreground/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6">
            <PackageTerminal />
          </div>
        </div>

        {/* Engineering Approach */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {PRINCIPLES.map((p) => (
            <div key={p.num} className="surface-card p-5 space-y-2">
              <div className="font-mono-tech text-xs text-accent">{p.num}</div>
              <h3 className="text-sm font-semibold">{p.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
