import { useState, useEffect } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "../data/profile";
import { cn } from "../lib/utils";
import { useCopyToClipboard } from "../lib/useCopyToClipboard";

const PACKAGES = PROJECTS.filter((p) => p.group === "npm" && p.install);

export default function PackageTerminal() {
  const [activeId, setActiveId] = useState(PACKAGES[0]?.id ?? null);
  const { copied, copy, reset } = useCopyToClipboard(1500);
  const [npmDownloads, setNpmDownloads] = useState({});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.npm && typeof data.npm === "object") {
          setNpmDownloads(data.npm);
        }
      })
      .catch(() => {
        // Fallback silently in local Vite dev or when offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pkg = PACKAGES.find((p) => p.id === activeId) ?? PACKAGES[0];
  if (!pkg) return null;

  const monthlyDownloads = pkg.npmPkg ? npmDownloads[pkg.npmPkg] : null;

  return (
    <div className="surface-card overflow-hidden flex flex-col h-full">
      <div className="px-4 py-2.5 border-b border-border bg-muted/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <div className="flex flex-wrap gap-1 font-mono-tech text-xs" role="group" aria-label="Select npm package">
          {PACKAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === pkg.id}
              onClick={() => {
                setActiveId(p.id);
                reset();
              }}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors",
                p.id === pkg.id
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 font-mono-tech text-xs">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-border bg-background/70">
            <code className="text-accent truncate">$ {pkg.install}</code>
            <button
              type="button"
              onClick={() => copy(pkg.install)}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground shrink-0"
              aria-label={`Copy ${pkg.install}`}
            >
              {copied ? (
                <Check size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy size={13} aria-hidden="true" />
              )}
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap leading-relaxed text-foreground/90 p-3 rounded-lg bg-background/40 border border-border/60 overflow-x-auto">
            {pkg.snippet}
          </pre>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
          <span className="text-muted-foreground truncate">
            {typeof monthlyDownloads === "number"
              ? `${monthlyDownloads.toLocaleString()} downloads / mo`
              : pkg.desc.split(".")[0]}
          </span>
          <a
            href={pkg.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${pkg.title} on npm (opens in new tab)`}
            className="inline-flex items-center gap-1 text-accent hover:underline shrink-0"
          >
            npm <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
