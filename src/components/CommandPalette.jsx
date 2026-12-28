import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowUpRight, Sun, Moon, Terminal } from "lucide-react";
import { PROJECTS, PROFILE } from "../data/profile";

export default function CommandPalette({ open, onClose, theme, onToggleTheme, onSelectProject }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(id);
  }, [open]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const scrollTo = (id) => {
    handleClose();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const items = [
    ...["work", "architecture", "stack", "experience", "contact"].map((id) => ({
      id: `nav-${id}`,
      label: `Jump to ${id.charAt(0).toUpperCase() + id.slice(1)}`,
      meta: "Section",
      type: "nav",
      action: () => scrollTo(id),
    })),
    ...PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      label: p.title,
      meta: `${p.cat} · ${p.year}`,
      type: "project",
      action: () => {
        handleClose();
        onSelectProject(p);
      },
    })),
    {
      id: "link-github",
      label: "GitHub (@tusharsingh3)",
      meta: "External",
      type: "link",
      href: PROFILE.links.github,
    },
    {
      id: "link-npm",
      label: "npm (~tushar89)",
      meta: "External",
      type: "link",
      href: PROFILE.links.npm,
    },
    {
      id: "action-theme",
      label: `Switch to ${theme === "dark" ? "Light" : "Dark"} mode`,
      meta: "Theme",
      type: "theme",
      action: () => {
        onToggleTheme();
        handleClose();
      },
    },
  ];

  const filtered = items.filter((item) =>
    `${item.label} ${item.meta}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
              <Search size={15} className="text-muted-foreground shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to project, section, or link..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="font-mono-tech text-[11px] px-1.5 py-0.5 rounded border border-border text-muted-foreground hover:text-foreground"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No matching commands.
                </div>
              )}
              {filtered.map((item) => {
                if (item.href) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted/80 transition-colors"
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="flex items-center gap-1 font-mono-tech text-xs text-muted-foreground shrink-0">
                        {item.meta} <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    </a>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left hover:bg-muted/80 transition-colors"
                  >
                    <span className="flex items-center gap-2 truncate">
                      {item.type === "theme" &&
                        (theme === "dark" ? (
                          <Sun size={14} className="text-accent shrink-0" aria-hidden="true" />
                        ) : (
                          <Moon size={14} className="text-accent shrink-0" aria-hidden="true" />
                        ))}
                      {item.type === "project" && (
                        <Terminal size={13} className="text-muted-foreground shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-mono-tech text-xs text-muted-foreground shrink-0">
                      {item.meta}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
