import { PROFILE } from "../data/profile";

export default function AnimatedFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 sm:px-6 pt-6 pb-12">
      <div className="max-w-6xl mx-auto pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-tech text-muted-foreground">
        <span>&copy; {year} {PROFILE.name} &middot; {PROFILE.location}</span>
        <span>tushar-singh.com</span>
      </div>
    </footer>
  );
}
