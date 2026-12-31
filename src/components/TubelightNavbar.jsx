import { useState, useEffect } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { Sun, Moon, Search, Menu, X, FileText } from "lucide-react";
import { cn } from "../lib/utils";
import { scrollToSection } from "../lib/scroll";

const NAV_ITEMS = [
  { label: "Work", href: "work" },
  { label: "Lab", href: "playground" },
  { label: "Architecture", href: "architecture" },
  { label: "Stack", href: "stack" },
  { label: "Experience", href: "experience" },
  { label: "Contact", href: "contact" },
];

export default function TubelightNavbar({ theme, onToggleTheme, onOpenCmd, onOpenResume }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [isMac] = useState(() =>
    typeof navigator !== "undefined" && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
  );
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.href);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const navigate = (id) => {
    setMobileOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-accent origin-left z-50"
      />
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 px-4 transition-all duration-300",
          scrolled ? "pt-3" : "pt-4"
        )}
      >
        <div
          className={cn(
            "mx-auto flex items-center justify-between gap-2 sm:gap-3 rounded-full border border-border bg-background/85 backdrop-blur-xl px-4 h-12 transition-all duration-300",
            scrolled ? "max-w-5xl shadow-lg" : "max-w-6xl"
          )}
        >
          <button
            type="button"
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 shrink-0 rounded-full"
            aria-label="Back to top"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground font-mono-tech text-xs font-bold">
              TS
            </span>
            <span className="hidden sm:inline text-sm font-semibold tracking-tight">
              tushar-singh.com
            </span>
          </button>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                    active
                      ? "bg-accent/15 text-accent font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenResume}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-muted/50 text-xs text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors font-mono-tech"
              aria-label="Open printable resume"
            >
              <FileText size={13} aria-hidden="true" />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={onOpenCmd}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-muted/60 text-xs text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors font-mono-tech"
              aria-label="Open command palette"
            >
              <Search size={13} aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-block text-[10px] px-1 rounded bg-background/80 border border-border">
                {isMac ? "⌘K" : "Ctrl K"}
              </kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <Sun size={14} aria-hidden="true" />
              ) : (
                <Moon size={14} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
            >
              {mobileOpen ? (
                <X size={15} aria-hidden="true" />
              ) : (
                <Menu size={15} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="lg:hidden mx-auto mt-2 max-w-md rounded-2xl border border-border bg-card/95 backdrop-blur-xl p-2 shadow-xl grid grid-cols-2 gap-1"
            >
              {NAV_ITEMS.map((item) => {
                const active = activeId === item.href;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigate(item.href)}
                    aria-current={active ? "location" : undefined}
                    className={cn(
                      "px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-colors",
                      active
                        ? "bg-accent/15 text-accent font-semibold"
                        : "text-foreground/85 hover:bg-muted/70"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenResume();
                }}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border bg-muted/50 text-xs font-mono-tech text-foreground hover:border-accent/40 transition-colors"
              >
                <FileText size={13} aria-hidden="true" />
                View Printable Resume
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
