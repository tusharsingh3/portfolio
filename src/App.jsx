import { useState, useEffect } from "react";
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

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("portfolio-theme");
    if (saved) return saved;
    return "dark";
  });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeLayer, setActiveLayer] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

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
      <TubelightNavbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCmd={() => setCmdOpen(true)}
      />

      <main>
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
