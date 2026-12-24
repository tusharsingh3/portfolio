import { useState, useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Sun, Moon, Search } from "lucide-react";
import { cn } from "../lib/utils";

const NAV_ITEMS = [
  { label: "Work", href: "work" },
  { label: "Lab", href: "playground" },
  { label: "Architecture", href: "architecture" },
  { label: "Stack", href: "stack" },
  { label: "Contact", href: "contact" },
];

export default function TubelightNavbar({ theme, onToggleTheme, onOpenCmd }) {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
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
            "mx-auto flex items-center justify-between gap-3 rounded-full border border-border bg-background/80 backdrop-blur-xl px-4 h-12 transition-all duration-300",
            scrolled ? "max-w-4xl shadow-lg" : "max-w-6xl"
          )}
        >
          <button
            type="button"
            onClick={() => scrollTo("home")}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full"
            aria-label="Back to top"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground font-mono-tech text-xs font-bold">
              TS
            </span>
            <span className="hidden sm:inline text-sm font-semibold tracking-tight">
              tusharsinghdev.com
            </span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollTo(item.href)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCmd}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-muted/60 text-xs text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors font-mono-tech"
              aria-label="Open command palette"
            >
              <Search size={13} aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="text-[10px] px-1 rounded bg-background/80 border border-border">⌘K</kbd>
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
          </div>
        </div>
      </header>
    </>
  );
}
