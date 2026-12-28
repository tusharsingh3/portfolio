import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, BarChart3, Table2, Copy, Check, ArrowUpDown } from "lucide-react";
import { cn } from "../lib/utils";

const TABS = [
  { id: "logger", label: "nexlogger Playground", icon: Terminal },
  { id: "tracker", label: "AI Usage Tracker UI", icon: BarChart3 },
  { id: "grid", label: "DataGrid Demo", icon: Table2 },
];

const USAGE_SAMPLE = {
  today: {
    claude: { sessions: 14, tokens: "48k", bars: [35, 62, 48, 84, 56, 92, 40] },
    chatgpt: { sessions: 9, tokens: "29k", bars: [22, 40, 58, 30, 68, 44, 26] },
    gemini: { sessions: 6, tokens: "19k", bars: [15, 28, 36, 52, 24, 48, 32] },
  },
  week: {
    claude: { sessions: 86, tokens: "312k", bars: [54, 72, 68, 94, 82, 61, 88] },
    chatgpt: { sessions: 51, tokens: "184k", bars: [42, 58, 39, 64, 50, 35, 48] },
    gemini: { sessions: 34, tokens: "121k", bars: [28, 35, 46, 38, 62, 40, 55] },
  },
};

const GRID_ROWS = [
  { id: "PKG-101", name: "nexlogger", layer: "API", status: "Published", ms: 12 },
  { id: "PKG-102", name: "nexbase", layer: "API + Data", status: "Published", ms: 18 },
  { id: "PKG-103", name: "nexbase-ui", layer: "Client", status: "Published", ms: 9 },
  { id: "EXT-201", name: "AI Usage Tracker", layer: "Browser", status: "Live", ms: 14 },
  { id: "WEB-301", name: "Virinchhi Architects", layer: "Client", status: "Live", ms: 24 },
];

function LoggerPlayground() {
  const [level, setLevel] = useState("info");
  const [format, setFormat] = useState("pretty");
  const [route, setRoute] = useState("/api/reports");
  const [msg, setMsg] = useState("query completed");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const ts = "2026-12-24T14:45:12.304Z";
    const traceId = "4f8a2c91d0e3b7a1";
    if (format === "json") {
      return JSON.stringify(
        { level, time: ts, service: "portfolio-api", traceId, route, msg },
        null,
        2
      );
    }
    return `[${ts.slice(11, 23)}] ${level.toUpperCase().padEnd(5)} (portfolio-api) trace=${traceId.slice(0, 8)} route="${route}" — ${msg}`;
  }, [level, format, route, msg]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-5 space-y-4">
        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs text-muted-foreground">Level</div>
          <div className="flex gap-1.5">
            {["info", "warn", "error"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={cn(
                  "flex-1 py-1.5 rounded-lg border font-mono-tech text-xs transition-colors",
                  level === l
                    ? "bg-accent text-accent-foreground border-accent font-semibold"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs text-muted-foreground">Format</div>
          <div className="flex gap-1.5">
            {["pretty", "json"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={cn(
                  "flex-1 py-1.5 rounded-lg border font-mono-tech text-xs uppercase transition-colors",
                  format === f
                    ? "bg-accent text-accent-foreground border-accent font-semibold"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="font-mono-tech text-xs text-muted-foreground">Route</span>
          <input
            type="text"
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background/70 font-mono-tech text-xs outline-none focus:border-accent"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono-tech text-xs text-muted-foreground">Message</span>
          <input
            type="text"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background/70 font-mono-tech text-xs outline-none focus:border-accent"
          />
        </label>
      </div>

      <div className="lg:col-span-7 flex flex-col rounded-xl border border-border bg-background/80 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border flex items-center justify-between font-mono-tech text-xs text-muted-foreground">
          <span>stdout &middot; simulated nexlogger output</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre
          className={cn(
            "p-4 flex-1 font-mono-tech text-xs sm:text-[13px] whitespace-pre-wrap break-words leading-relaxed",
            level === "error"
              ? "text-rose-400"
              : level === "warn"
                ? "text-amber-400"
                : "text-emerald-400"
          )}
        >
          {output}
        </pre>
      </div>
    </div>
  );
}

function TrackerPlayground() {
  const [range, setRange] = useState("today");
  const [provider, setProvider] = useState("claude");
  const data = USAGE_SAMPLE[range][provider];
  const labels = range === "today" ? ["9a", "11a", "1p", "3p", "5p", "7p", "9p"] : ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-5 items-center">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs text-muted-foreground">Provider</div>
          <div className="flex flex-wrap gap-1.5">
            {["claude", "chatgpt", "gemini"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProvider(p)}
                className={cn(
                  "px-3 py-1.5 rounded-lg border font-mono-tech text-xs capitalize transition-colors",
                  provider === p
                    ? "bg-accent text-accent-foreground border-accent font-semibold"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono-tech text-xs text-muted-foreground">Range</div>
          <div className="flex gap-1.5">
            {[["today", "Today"], ["week", "7 Days"]].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRange(k)}
                className={cn(
                  "px-3 py-1.5 rounded-lg border font-mono-tech text-xs transition-colors",
                  range === k
                    ? "bg-accent text-accent-foreground border-accent font-semibold"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          Sample UI simulation of the Chrome MV3 extension popup (illustrative data only).
        </p>
      </div>

      <div className="rounded-xl border border-border bg-background/80 p-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-wider text-accent">{provider}</div>
            <div className="text-sm font-semibold">Extension Toolbar Preview</div>
          </div>
          <div className="flex gap-4 font-mono-tech text-xs">
            <div>
              <span className="text-muted-foreground">Sessions </span>
              <strong className="text-foreground">{data.sessions}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Est. </span>
              <strong className="text-accent">{data.tokens}</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2">
          {data.bars.map((val, i) => (
            <div key={labels[i] + i} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <motion.div
                initial={false}
                animate={{ height: `${val}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="w-full rounded-t-md bg-gradient-to-t from-accent/60 to-accent"
              />
              <span className="font-mono-tech text-[11px] text-muted-foreground">{labels[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DataGridPlayground() {
  const [query, setQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);

  const rows = useMemo(() => {
    const filtered = GRID_ROWS.filter((r) =>
      `${r.id} ${r.name} ${r.layer} ${r.status}`.toLowerCase().includes(query.toLowerCase())
    );
    return [...filtered].sort((a, b) => (sortAsc ? a.ms - b.ms : b.ms - a.ms));
  }, [query, sortAsc]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter sample rows..."
          className="w-full sm:w-64 px-3 py-2 rounded-lg border border-border bg-background/70 font-mono-tech text-xs outline-none focus:border-accent"
        />
        <span className="font-mono-tech text-xs text-muted-foreground">
          Sample UI Demo &middot; {rows.length} rows
        </span>
      </div>

      <div className="rounded-xl border border-border overflow-x-auto bg-background/70">
        <table className="w-full text-left text-xs font-mono-tech">
          <thead className="border-b border-border bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">ID</th>
              <th className="px-4 py-2.5">Artifact</th>
              <th className="px-4 py-2.5">Layer</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => setSortAsc((s) => !s)}
                  className="inline-flex items-center gap-1 hover:text-foreground"
                >
                  Build/Load <ArrowUpDown size={12} aria-hidden="true" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-2.5 text-muted-foreground">{r.id}</td>
                <td className="px-4 py-2.5 font-semibold text-foreground">{r.name}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.layer}</td>
                <td className="px-4 py-2.5">
                  <span className="px-2 py-0.5 rounded-full bg-accent/15 text-accent">
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right text-foreground">{r.ms} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function LivePlayground() {
  const [tab, setTab] = useState("logger");

  return (
    <section id="playground" className="py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="section-eyebrow">Interactive Lab</div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Try what I build
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Interactive demos">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground border-accent"
                      : "border-border bg-card/70 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon size={13} aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="surface-card p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {tab === "logger" && <LoggerPlayground />}
              {tab === "tracker" && <TrackerPlayground />}
              {tab === "grid" && <DataGridPlayground />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
