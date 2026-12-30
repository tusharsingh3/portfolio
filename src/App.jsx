import { useState, useEffect, useCallback } from "react";
import TubelightNavbar from "./components/TubelightNavbar";
import HeroBento from "./components/HeroBento";
import TechMarquee from "./components/TechMarquee";
import ArchitectureMap from "./components/ArchitectureMap";
import ProjectGallery from "./components/ProjectGallery";
import LivePlayground from "./components/LivePlayground";
import StackMatrix from "./components/StackMatrix";
import RadialTimeline from "./components/RadialTimeline";
import ContactForm from "./components/ContactForm";
import AnimatedFooter from "./components/AnimatedFooter";
import CommandPalette from "./components/CommandPalette";
import { PROJECTS } from "./data/profile";

function slugForProject(project) {
  return project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function findProjectFromHash() {
  if (typeof window === "undefined") return null;
  const match = /^#project=([a-z0-9-]+)$/i.exec(window.location.hash);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  return PROJECTS.find((p) => slugForProject(p) === slug) ?? null;
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("portfolio-theme");
    if (saved) return saved;
    return "dark";
  });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeLayer, setActiveLayer] = useState(null);
  const [selectedProject, setSelectedProjectState] = useState(() => findProjectFromHash());

  const setSelectedProject = useCallback((project) => {
    setSelectedProjectState(project);
    if (typeof window === "undefined") return;
    if (project) {
      window.history.replaceState(null, "", `#project=${slugForProject(project)}`);
    } else if (window.location.hash.startsWith("#project=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    const onHash = () => setSelectedProjectState(findProjectFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <div className="min-h-screen text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-accent-foreground"
      >
        Skip to content
      </a>
      <TubelightNavbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCmd={() => setCmdOpen(true)}
      />

      <main id="main-content">
        <HeroBento theme={theme} />
        <TechMarquee />
        <ArchitectureMap activeLayer={activeLayer} onSelectLayer={setActiveLayer} />
        <ProjectGallery
          activeLayer={activeLayer}
          onClearLayer={() => setActiveLayer(null)}
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
        />
        <LivePlayground />
        <StackMatrix />
        <RadialTimeline />
        <ContactForm />
      </main>

      <AnimatedFooter />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}
