export const SITE_URL = "https://portfolio-ivory-eight-31.vercel.app";
export const SITE_NAME = "Ahmed Alee — Full Stack Web Developer";
export const EMAIL = "ahmedalisohu3@gmail.com";
export const WHATSAPP = "923022915397";
export const WHATSAPP_DISPLAY = "+92 302 2915397";
export const GITHUB_USERNAME = "ahmedali786166";
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;
export const LINKEDIN_URL = "https://www.linkedin.com/in/ahmed-ali-ba53ba384";
export const INSTAGRAM_URL = "https://www.instagram.com/call.me.___.insane";
export const DEFAULT_RESUME_URL = "/ahmed-alee-resume.pdf";

export type ProjectStatus = "COMPLETED" | "IN_PROGRESS" | "ARCHIVED";

export type Project = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  tags: string[];
  highlights: string[];
  features: string[];
  challenges: string;
  solutions: string;
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  status: ProjectStatus;
  featured: boolean;
  badge: string;
  views: number;
  published: boolean;
  sortOrder: number;
  updatedAt?: string;
};

export type SkillGroup = {
  id: number;
  title: string;
  icon: string;
  items: string[];
  sortOrder: number;
  published: boolean;
};

export type Service = {
  id: number;
  title: string;
  description: string;
  icon: string;
  ctaLabel: string;
  sortOrder: number;
  published: boolean;
};

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string[];
  coverUrl: string;
  featured: boolean;
  published: boolean;
  publishedAt: string;
  updatedAt: string;
  views: number;
};

export type Experience = {
  id: number;
  role: string;
  company: string;
  period: string;
  description: string;
  sortOrder: number;
  published: boolean;
};

export type Education = {
  id: number;
  title: string;
  institution: string;
  period: string;
  description: string;
  status: string;
  sortOrder: number;
  published: boolean;
};

export type Certification = {
  id: number;
  title: string;
  issuer: string;
  year: string;
  url: string;
  sortOrder: number;
  published: boolean;
};

export type Testimonial = {
  id: number;
  name: string;
  role: string;
  company: string;
  quote: string;
  sourceUrl: string;
  sortOrder: number;
  published: boolean;
};

export type Inquiry = {
  id: number;
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  status: "NEW" | "READ" | "ARCHIVED";
  createdAt: string;
};

export type PublicSettings = {
  resumeUrl: string;
  availability: string;
  freelance: boolean;
  currentlyLearning: string[];
  githubUsername: string;
  featuredRepos: string[];
  hiddenRepos: string[];
};

export const defaultSettings: PublicSettings = {
  resumeUrl: DEFAULT_RESUME_URL,
  availability: "Open to junior developer roles and internships",
  freelance: true,
  currentlyLearning: [
    "Advanced TypeScript patterns",
    "Server-side rendering with TanStack Start",
    "Automated testing with Vitest",
  ],
  githubUsername: GITHUB_USERNAME,
  featuredRepos: ["hacathon-test-", "portfolio", "chatly"],
  hiddenRepos: ["acp-meme-game", "meme-game-", "personalll"],
};

const now = "2026-11-26T00:00:00.000Z";

export const defaultProjects: Project[] = [
  {
    id: 1,
    slug: "hcm-lite",
    title: "HCM Lite — HR Management Platform",
    summary:
      "A complete HR platform built solo for the Saylani Hackathon: employee directory, attendance, leave approvals, Pakistan tax payroll with PDF payslips, and a Gemini AI assistant that speaks Roman Urdu.",
    description:
      "HCM Lite is a full Human Capital Management system built end to end as my Saylani Hackathon submission. It covers the full employee lifecycle: onboarding, daily attendance, leave requests and approvals, monthly payroll under Pakistani tax rules, communication, audit history and role-based access control.\n\nThe application pairs a React + TypeScript interface with an Express API, a libSQL/Turso database and a Gemini-powered HR assistant that can look up real records through tool calling. Everything is deployed and usable online, including downloadable PDF payslips and a one-click sample workspace for evaluators.",
    category: "Full Stack",
    tags: ["React", "TypeScript", "Express", "Turso SQL", "Gemini AI"],
    highlights: [
      "JWT auth with server-side role-based permissions and audit logging.",
      "Payroll with Pakistan tax rules, PDF payslips and attendance-based deductions.",
      "AI assistant that answers HR questions and drafts leave requests.",
      "Shipped end to end — database, API, UI, AI and deployment — as a solo hackathon build.",
    ],
    features: [
      "Signup wizard that creates the first administrator securely.",
      "Employee directory with departments, designations, status and role management.",
      "Daily attendance with check-in/check-out, late detection and month-to-date reporting.",
      "Leave requests with balances, approvals and automatic attendance updates.",
      "Pakistan income tax payroll with deductions, draft runs and PDF payslips.",
      "Gemini AI assistant with live data tools, safe fallbacks and Roman Urdu support.",
      "Announcements, audit trail and organisation settings.",
    ],
    challenges:
      "The hardest part was making payroll correct for partial months, late arrivals and approved leave — while keeping the numbers explainable to an HR user. The AI assistant also had to answer questions about real records without ever leaking data outside the user's permissions.",
    solutions:
      "I moved all money rules into a single payroll service with explicit, testable rules and only counted elapsed working days, so future dates can never be marked absent. The assistant talks to the database through a small set of read-only tools that respect the signed-in user's role, and it falls back to a helpful message when the model is unavailable.",
    imageUrl: "/projects/hcm-lite.jpg",
    liveUrl: "https://hacathon-test.vercel.app",
    repoUrl: "https://github.com/ahmedali786166/hacathon-test-",
    status: "COMPLETED",
    featured: true,
    badge: "Saylani Hackathon submission",
    views: 0,
    published: true,
    sortOrder: 1,
    updatedAt: now,
  },
  {
    id: 2,
    slug: "elevate-academy",
    title: "Elevate Academy",
    summary: "A modern, fully responsive educational web platform with clean layouts and smooth interactions.",
    description:
      "Elevate Academy is a responsive learning-platform front end built with React and Tailwind CSS. It focuses on clear information hierarchy, comfortable typography and interactions that stay smooth on mobile devices.",
    category: "Frontend",
    tags: ["React", "Tailwind CSS", "Vercel"],
    highlights: ["Fully responsive multi-section layout.", "Clear typography and comfortable spacing.", "Deployed on Vercel."],
    features: [
      "Multi-section landing experience for an education brand.",
      "Responsive layouts that adapt from small phones to desktop.",
      "Smooth scroll and hover interactions without layout shift.",
    ],
    challenges:
      "Making a content-heavy education page feel calm on small screens while keeping the desktop version visually rich.",
    solutions:
      "I designed mobile-first, simplified each section to one clear message and used consistent spacing tokens so the page scales cleanly.",
    imageUrl: "/projects/elevate-academy.jpg",
    liveUrl: "https://elevate-academy-pink.vercel.app/",
    repoUrl: "",
    status: "COMPLETED",
    featured: false,
    badge: "",
    views: 0,
    published: true,
    sortOrder: 2,
    updatedAt: now,
  },
  {
    id: 3,
    slug: "chatly",
    title: "Chatly — Real-Time Chat App",
    summary:
      "A WhatsApp-style messaging app with real-time chats, groups, status updates, channels and WebRTC voice and video calls.",
    description:
      "Chatly is a full real-time messaging web app built with React 19, TypeScript and Firebase. It covers the everyday messaging flow end to end: direct chats and groups with replies, reactions and read receipts, a 24-hour status feature, broadcast channels, and peer-to-peer voice and video calls over WebRTC. The installable PWA also supports push notifications and WhatsApp-style wallpapers with light and dark themes.",
    category: "Full Stack",
    tags: ["React", "TypeScript", "Firebase", "WebRTC", "PWA"],
    highlights: [
      "Real-time messaging with groups, replies, reactions and read receipts.",
      "24-hour status updates with viewer tracking and replies.",
      "Peer-to-peer voice and video calls inside the browser.",
      "Installable PWA with push notifications.",
    ],
    features: [
      "Direct chats and groups with typing indicators, presence, pin and mute.",
      "Image, video, document and recorded voice-note sharing.",
      "Broadcast channels with followers and posts.",
      "Firebase Authentication with email/password and Google sign-in.",
      "Light and dark themes with WhatsApp-style wallpapers.",
    ],
    challenges:
      "Building WhatsApp-level messaging behaviour in a browser app: real-time sync across users, media sharing without a paid storage bucket, and WebRTC signalling that works reliably on mobile browsers.",
    solutions:
      "Firestore listeners keep every conversation live, media uses an inline compressed fallback with Cloudinary for larger files, and calls are signalled through Firestore with a WebRTC peer connection and explicit call states for ringing, accepted and missed calls.",
    imageUrl: "/projects/chatly.png",
    liveUrl: "https://chatly-rho-seven.vercel.app",
    repoUrl: "https://github.com/ahmedali786166/chatly",
    status: "COMPLETED",
    featured: false,
    badge: "",
    views: 0,
    published: true,
    sortOrder: 3,
    updatedAt: now,
  },
];

export const defaultSkills: SkillGroup[] = [
  { id: 1, title: "Frontend Development", icon: "Code2", items: ["React", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion", "HTML/CSS"], sortOrder: 1, published: true },
  { id: 2, title: "Backend Development", icon: "Server", items: ["Node.js", "Express", "JWT authentication", "Role-based access control"], sortOrder: 2, published: true },
  { id: 3, title: "Databases", icon: "Database", items: ["SQL / SQLite", "Turso Cloud", "Firebase", "Relational modelling"], sortOrder: 3, published: true },
  { id: 4, title: "APIs", icon: "Plug", items: ["REST API design", "Zod validation", "Third-party integrations", "Secure session handling"], sortOrder: 4, published: true },
  { id: 5, title: "AI Development", icon: "Brain", items: ["Gemini API", "Tool calling", "Prompt design", "Graceful AI fallbacks"], sortOrder: 5, published: true },
  { id: 6, title: "Deployment", icon: "Rocket", items: ["Vercel", "Environment configuration", "Git & GitHub workflows"], sortOrder: 6, published: true },
  { id: 7, title: "Tools", icon: "Wrench", items: ["VS Code", "Vite", "npm", "Git & GitHub"], sortOrder: 7, published: true },
];

export const defaultServices: Service[] = [
  { id: 1, title: "Full-Stack Web Development", description: "React + TypeScript interfaces wired to Node/Express APIs and SQL databases — built and deployed end to end.", icon: "Layers", ctaLabel: "Start a project", sortOrder: 1, published: true },
  { id: 2, title: "Business Website Development", description: "A credible, fast website that explains what you do and turns visitors into inquiries.", icon: "Globe", ctaLabel: "Discuss your site", sortOrder: 2, published: true },
  { id: 3, title: "Landing Pages", description: "Focused single-page experiences for launches, campaigns and products, built to load fast on mobile.", icon: "MousePointerClick", ctaLabel: "Build a landing page", sortOrder: 3, published: true },
  { id: 4, title: "Admin Dashboards", description: "Private dashboards with authentication, roles, CRUD workflows and clear reporting.", icon: "LayoutDashboard", ctaLabel: "Plan a dashboard", sortOrder: 4, published: true },
  { id: 5, title: "E-commerce Development", description: "Product catalogues, cart flows and checkout-ready storefronts with an admin side to manage orders.", icon: "ShoppingBag", ctaLabel: "Talk e-commerce", sortOrder: 5, published: true },
  { id: 6, title: "AI Integration", description: "Gemini-powered assistants and automations that work on real data inside your product, not toy demos.", icon: "Brain", ctaLabel: "Add AI features", sortOrder: 6, published: true },
  { id: 7, title: "Website Redesign", description: "A fresh, responsive interface layered onto your existing content and workflows.", icon: "Sparkles", ctaLabel: "Request a redesign", sortOrder: 7, published: true },
  { id: 8, title: "Bug Fixing & Maintenance", description: "Diagnose and fix broken flows, slow pages and small feature gaps so your site keeps working.", icon: "Wrench", ctaLabel: "Get a fix", sortOrder: 8, published: true },
];

export const defaultExperience: Experience[] = [];
export const defaultCertifications: Certification[] = [];
export const defaultTestimonials: Testimonial[] = [];

export const defaultEducation: Education[] = [
  {
    id: 1,
    title: "Web & App Development",
    institution: "Saylani Mass IT Training",
    period: "Completed · 2026",
    description:
      "Hands-on full-stack curriculum covering HTML/CSS, JavaScript, React, Node.js, Express and databases, completed with practical project work.",
    status: "COMPLETED",
    sortOrder: 1,
    published: true,
  },
];

export const projectCategories = ["Full Stack", "Frontend", "Hackathon", "Backend", "Other"];
export const projectStatuses: ProjectStatus[] = ["COMPLETED", "IN_PROGRESS", "ARCHIVED"];
export const inquiryStatuses = ["NEW", "READ", "ARCHIVED"] as const;
export const budgetOptions = ["Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000+", "Not sure yet"];

export const faqs = [
  {
    q: "Are you available for hire?",
    a: "I'm currently open to junior developer roles and internships. I also take on selected freelance projects — tell me what you're building and we can check the fit.",
  },
  {
    q: "What stack do you work with?",
    a: "React and TypeScript on the front end, Node.js and Express on the back end, SQL/SQLite, Turso and Firebase for data, and Gemini for AI features.",
  },
  {
    q: "Can you work on an existing codebase?",
    a: "Yes. I'm comfortable reading unfamiliar code, fixing bugs, improving performance and adding features without rebuilding everything.",
  },
  {
    q: "Do you handle deployment?",
    a: "Yes. I deploy on Vercel, configure environment variables and make sure the production build is working before handover.",
  },
  {
    q: "How do we start?",
    a: "Send a message through the contact form or WhatsApp with your goal, timeline and budget. I reply to every message within 24 hours.",
  },
];

export const fallbackProjects = defaultProjects;
export const fallbackSkills = defaultSkills;
export const fallbackServices = defaultServices;
