export const PROFILE = {
  name: "Tushar Singh",
  title: "Full-Stack Developer",
  email: "ts1644941@gmail.com",
  location: "Ghaziabad, UP, India",
  timeZone: "UTC+5:30",
  availability: "Focused on product work and long-term engineering builds",
  summary:
    "I build product-focused web apps, browser extensions, and internal tooling with React, Node.js, .NET, MSSQL, and MongoDB.",
  photo: "/tushar-portrait.webp",
  photoFallback: "/tushar-portrait.png",
  links: {
    github: "https://github.com/tusharsingh3",
    npm: "https://www.npmjs.com/~tushar89",
    chromeExtension:
      "https://chromewebstore.google.com/detail/ai-usage-tracker/pkklbaifhmpmcecpfofhpbgldlnpfknm?utm_source=item-share-cb",
    coolr: "https://www.coolr.ai/",
    volza: "https://www.volza.com/",
    virinchhi: "https://www.virinchhiarchitects.com/",
    daybrief: "https://daybrief.tushar-singh.com/?fields=science",
  },
  pillars: [
    "Backend & Data",
    "Frontend & UI",
    "Chrome MV3 & OSS",
  ],
};

export const STATS = [
  { value: "6+", label: "Years experience" },
  { value: "8", label: "Featured projects" },
  { value: "3", label: "npm packages" },
  { value: "1", label: "Chrome extension" },
];

export const ARCHITECTURE_LAYERS = [
  {
    id: "client",
    code: "01",
    name: "Client & Browser",
    subtitle: "Web apps & MV3 extensions",
    tech: ["React.js", "TypeScript", "Vite", "Tailwind CSS", "Chrome MV3", "Canvas API"],
  },
  {
    id: "api",
    code: "02",
    name: "APIs & Tooling",
    subtitle: "Services, logging & CRUD",
    tech: ["Node.js", ".NET", "Fastify", "Express.js", "REST APIs", "OpenTelemetry"],
  },
  {
    id: "data",
    code: "03",
    name: "Data & Search",
    subtitle: "Analytics & persistence",
    tech: ["MSSQL", "StarRocks", "PostgreSQL", "MongoDB", "Elasticsearch", "IndexedDB"],
  },
];

export const PROJECTS = [
  {
    id: 1,
    n: "01",
    title: "CoolR",
    cat: "AI SaaS Platform",
    group: "product",
    year: "2026",
    featured: true,
    layers: ["client", "api", "data"],
    desc: "AI-powered SaaS that turns cooler and freezer images into commercial insight. Improves availability, reduces wasted visits, and helps F&B teams act faster across global retail portfolios.",
    stack: ["React.js", "Node.js", "StarRocks", ".NET"],
    link: PROFILE.links.coolr,
    note: "Deployed across 40+ markets",
    dot: "#a855f7",
  },
  {
    id: 2,
    n: "02",
    title: "Volza",
    cat: "Trade Intelligence",
    group: "product",
    year: "2025",
    featured: true,
    layers: ["client", "api", "data"],
    desc: "Global export-import trade intelligence platform with supplier discovery, shipment data, and market insights for businesses working with large-scale trade flows.",
    stack: ["React.js", "Node.js", "MSSQL", "Elasticsearch"],
    link: PROFILE.links.volza,
    note: "Trade data across 203 countries",
    dot: "#38bdf8",
  },
  {
    id: 3,
    n: "03",
    title: "AI Usage Tracker",
    cat: "Chrome Extension",
    group: "extension",
    year: "2025",
    featured: false,
    layers: ["client", "data"],
    desc: "Chrome MV3 extension that tracks AI tool usage directly from the browser toolbar. Built for Claude, ChatGPT, and Gemini with session tracking and usage analytics.",
    stack: ["Chrome MV3", "JavaScript", "Canvas API", "IndexedDB"],
    link: PROFILE.links.chromeExtension,
    note: "Published on the Chrome Web Store",
    dot: "#fb7185",
  },
  {
    id: 4,
    n: "04",
    title: "nexlogger",
    cat: "npm Package",
    group: "npm",
    year: "2025",
    featured: false,
    layers: ["api"],
    desc: "Zero-dep Node.js logger with library-safe silent mode, auto env-aware output, AsyncLocalStorage correlation, and OpenTelemetry injection.",
    stack: ["Node.js", "TypeScript", "npm", "Open Source"],
    link: "https://www.npmjs.com/package/nexlogger",
    install: "npm i nexlogger",
    snippet: `import { createLogger } from "nexlogger";

const log = createLogger({ service: "api" });
log.info({ route: "/reports" }, "query complete");`,
    note: "Open source package on npm",
    dot: "#f59e0b",
  },
  {
    id: 5,
    n: "05",
    title: "nexbase-ui",
    cat: "npm Package",
    group: "npm",
    year: "2024",
    featured: false,
    layers: ["client"],
    desc: "Zero-dependency React component library with accessible UI primitives and data-grid building blocks. Published under @tushar89 on npm.",
    stack: ["React.js", "TypeScript", "npm", "Open Source"],
    link: "https://www.npmjs.com/package/nexbase-ui",
    install: "npm i nexbase-ui",
    snippet: `import { DataGrid } from "nexbase-ui";

<DataGrid rows={items} columns={columns} />`,
    note: "Open source package on npm",
    dot: "#34d399",
  },
  {
    id: 6,
    n: "06",
    title: "nexbase",
    cat: "npm Package",
    group: "npm",
    year: "2024",
    featured: false,
    layers: ["api", "data"],
    desc: "Declarative CRUD framework for Fastify and Postgres. Designed to spin up a full-featured REST API quickly while keeping the developer experience simple.",
    stack: ["Node.js", "Fastify", "PostgreSQL", "npm"],
    link: "https://www.npmjs.com/package/nexbase",
    install: "npm i nexbase",
    snippet: `import Fastify from "fastify";
import nexbase from "nexbase";

app.register(nexbase, { tables: ["orders"] });`,
    note: "Open source package on npm",
    dot: "#facc15",
  },
  {
    id: 7,
    n: "07",
    title: "Virinchhi Architects",
    cat: "Business Website",
    group: "client",
    year: "2026",
    featured: false,
    layers: ["client"],
    desc: "Client website for an architecture firm, built with a custom brand theme and project showcase. Live in production.",
    stack: ["React.js", "TypeScript", "Vite", "Tailwind CSS"],
    link: PROFILE.links.virinchhi,
    note: "Live client website",
    dot: "#fb923c",
  },
  {
    id: 8,
    n: "08",
    title: "DayBrief",
    cat: "News Aggregator",
    group: "product",
    year: "2026",
    featured: false,
    layers: ["client", "api"],
    desc: "Rolling 24-hour multi-field news reader with AI-synthesized Today's Brief, TL;DR takeaways, priority tagging, story clustering, bookmarks, and custom RSS support across 17 fields.",
    stack: ["React.js", "TypeScript", "Vite", "Gemini API", "Vercel"],
    link: PROFILE.links.daybrief,
    note: "Live · 50 sources across 17 fields",
    dot: "#d97706",
  },
];

export const STACK_GROUPS = [
  {
    label: "Frontend",
    items: ["React.js", "TypeScript", "JavaScript", "Vite", "Tailwind CSS", "Framer Motion"],
  },
  {
    label: "Backend",
    items: ["Node.js", ".NET", "Fastify", "Express.js", "REST APIs", "OpenTelemetry"],
  },
  {
    label: "Data & Search",
    items: ["MSSQL", "StarRocks", "PostgreSQL", "MongoDB", "Elasticsearch", "IndexedDB"],
  },
  {
    label: "Browser & Tooling",
    items: ["Chrome MV3", "Canvas API", "Git", "npm Publishing", "AI Tooling"],
  },
];

export const PRINCIPLES = [
  {
    num: "01",
    title: "Performance-First Data",
    text: "Sargable SQL, measured benchmarks, and careful indexing before throwing hardware at slow reports.",
  },
  {
    num: "02",
    title: "Zero-Dep Pragmatism",
    text: "Prefer platform APIs and small reusable packages (nexlogger, nexbase-ui) over heavy dependency trees.",
  },
  {
    num: "03",
    title: "End-to-End Ownership",
    text: "Comfortable shipping across schema, API, React UI, browser extension, and production deployment.",
  },
];

export const TIMELINE = [
  {
    period: "Currently",
    title: "CoolR",
    org: "AI SaaS Platform",
    desc: "Working on CoolR, an AI-powered retail intelligence platform that turns cooler and freezer images into commercial insight.",
    tags: ["React.js", "Node.js", ".NET", "StarRocks", "MSSQL"],
    link: PROFILE.links.coolr,
  },
  {
    period: "December 2026",
    title: "DayBrief",
    org: "Web App",
    desc: "Built and launched a zero-login rolling 24-hour news reader with AI-synthesized field briefs, priority scoring, story clustering, and custom RSS feeds.",
    tags: ["React.js", "TypeScript", "Vite", "Gemini API", "Vercel"],
    link: PROFILE.links.daybrief,
  },
  {
    period: "July 2026",
    title: "Virinchhi Architects",
    org: "Business Website",
    desc: "Shipped a client website for an architecture firm with a custom brand theme and project showcase, live in production.",
    tags: ["React.js", "TypeScript", "Vite", "Tailwind CSS"],
    link: PROFILE.links.virinchhi,
  },
  {
    period: "May 2026",
    title: "npm packages",
    org: "@tushar89",
    desc: "Published and refined open-source packages nexbase-ui, nexbase, and nexlogger under my npm profile.",
    tags: ["React.js", "TypeScript", "Node.js", "Open Source"],
    link: PROFILE.links.npm,
  },
  {
    period: "2025",
    title: "AI Usage Tracker",
    org: "Chrome Extension",
    desc: "Shipped the AI Usage Tracker Chrome MV3 extension for tracking Claude, ChatGPT, and Gemini usage from the toolbar.",
    tags: ["Chrome MV3", "JavaScript", "Canvas API", "IndexedDB"],
    link: PROFILE.links.chromeExtension,
  },
  {
    period: "2020 – 2023",
    title: "Volza",
    org: "Trade Intelligence",
    desc: "Built global export-import trade data and analytics experiences across large-scale shipment datasets.",
    tags: ["React.js", "Node.js", "MSSQL", "Elasticsearch", "REST APIs"],
    link: PROFILE.links.volza,
  },
];
