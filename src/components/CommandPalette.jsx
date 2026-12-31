import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowUpRight, Sun, Moon, Terminal, FileText } from "lucide-react";
import { PROJECTS, PROFILE } from "../data/profile";
import { scrollToSection } from "../lib/scroll";
import { useFocusTrap } from "../lib/useFocusTrap";
import { cn } from "../lib/utils";

const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "playground", label: "Interactive Lab" },
  { id: "architecture", label: "Architecture" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onSelectProject,
  onOpenResume,
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useFocusTrap(open, dialogRef, inputRef);

  const handleClose = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  const jumpTo = useCallback(
    (id) => {
      handleClose();
      scrollToSection(id);
    },
    [handleClose]
  );

  const items = useMemo(
    () => [
      ...SECTIONS.map((s) => ({
        id: `nav-${s.id}`,
        label: `Jump to ${s.label}`,
        meta: "Section",
        type: "nav",
        action: () => jumpTo(s.id),
      })),
      ...(onOpenResume
        ? [
            {
              id: "action-resume",
              label: "Open Printable Resume",
              meta: "Resume",
              type: "resume",
              action: () => {
                handleClose();
                onOpenResume();
              },
            },
          ]
        : []),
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
    ],
    [handleClose, jumpTo, onOpenResume, onSelectProject, onToggleTheme, theme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(q));
  }, [items, query]);

  const safeActiveIndex =
    filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (filtered.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter" && document.activeElement === inputRef.current) {
        const selected = filtered[safeActiveIndex];
        if (!selected) return;
        e.preventDefault();
        if (selected.href) {
          window.open(selected.href, "_blank", "noopener,noreferrer");
          handleClose();
        } else if (selected.action) {
          selected.action();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, safeActiveIndex, handleClose]);

  const activeItemId = safeActiveIndex >= 0 ? `cmd-opt-${filtered[safeActiveIndex].id}` : undefined;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            ref={dialogRef}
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
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-list"
                aria-activedescendant={activeItemId}
                aria-label="Search commands, projects, and sections"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Jump to project, section, or link..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-0"
              />
              <button
                type="button"
                onClick={handleClose}
                className="font-mono-tech text-[11px] px-1.5 py-0.5 rounded border border-border text-muted-foreground hover:text-foreground"
                aria-label="Close command palette"
              >
                ESC
              </button>
            </div>

            <div
              id="command-palette-list"
              role="listbox"
              aria-label="Commands"
              className="max-h-80 overflow-y-auto p-2 space-y-0.5"
            >
              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No matching commands.
                </div>
              )}
              {filtered.map((item, idx) => {
                const isActive = idx === safeActiveIndex;
                const commonClass = cn(
                  "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors",
                  isActive ? "bg-muted text-foreground" : "hover:bg-muted/70"
                );

                if (item.href) {
                  return (
                    <a
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={handleClose}
                      className={commonClass}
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
                    id={`cmd-opt-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.action}
                    className={commonClass}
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
                      {item.type === "resume" && (
                        <FileText size={13} className="text-accent shrink-0" aria-hidden="true" />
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
