import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { MotionConfig, LazyMotion, domAnimation } from "framer-motion";
import TubelightNavbar from "./components/TubelightNavbar";
import HeroBento from "./components/HeroBento";
import TechMarquee from "./components/TechMarquee";
import ArchitectureMap from "./components/ArchitectureMap";
import ProjectGallery from "./components/ProjectGallery";
import StackMatrix from "./components/StackMatrix";
import RadialTimeline from "./components/RadialTimeline";
import ContactForm from "./components/ContactForm";
import AnimatedFooter from "./components/AnimatedFooter";
import { PROJECTS } from "./data/profile";

const LivePlayground = lazy(() => import("./components/LivePlayground"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));
const ResumeModal = lazy(() => import("./components/ResumeModal"));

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

function readStoredTheme() {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem("portfolio-theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
}

export default function App() {
  const [theme, setTheme] = useState(readStoredTheme);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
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
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors (private browsing / disabled storage)
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#09090b" : "#f9f7f2");
    }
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
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="min-h-screen text-foreground">
          <a
            href="#main-content"
            className="sr-only no-print focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-accent-foreground"
          >
            Skip to content
          </a>
          <div className="no-print">
            <TubelightNavbar
              theme={theme}
              onToggleTheme={toggleTheme}
              onOpenCmd={() => setCmdOpen(true)}
              onOpenResume={() => setResumeOpen(true)}
            />
          </div>

          <main id="main-content" className="scroll-mt-20 no-print">
            <HeroBento theme={theme} onOpenResume={() => setResumeOpen(true)} />
            <TechMarquee />
            <ArchitectureMap activeLayer={activeLayer} onSelectLayer={setActiveLayer} />
            <ProjectGallery
              activeLayer={activeLayer}
              onClearLayer={() => setActiveLayer(null)}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
            />
            <Suspense
              fallback={
                <section id="playground" className="py-14 px-4 sm:px-6 scroll-mt-20">
                  <div className="max-w-6xl mx-auto surface-card p-6 text-xs font-mono-tech text-muted-foreground">
                    Loading interactive lab...
                  </div>
                </section>
              }
            >
              <LivePlayground />
            </Suspense>
            <StackMatrix />
            <RadialTimeline />
            <ContactForm />
          </main>

          <div className="no-print">
            <AnimatedFooter />
          </div>

          <Suspense fallback={null}>
            {cmdOpen && (
              <CommandPalette
                open={cmdOpen}
                onClose={() => setCmdOpen(false)}
                theme={theme}
                onToggleTheme={toggleTheme}
                onSelectProject={setSelectedProject}
                onOpenResume={() => setResumeOpen(true)}
              />
            )}
          </Suspense>

          <Suspense fallback={null}>
            {resumeOpen && (
              <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
            )}
          </Suspense>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
