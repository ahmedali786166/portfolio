import { projectCategories, projectStatuses } from "./content";

export type FieldType = "text" | "textarea" | "number" | "checkbox" | "select" | "tags" | "date";

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  placeholder?: string;
  help?: string;
  defaultValue?: string | number | boolean | string[];
};

export type CollectionKey =
  | "projects"
  | "skills"
  | "services"
  | "posts"
  | "experience"
  | "education"
  | "certifications"
  | "testimonials";

export type CollectionDef = {
  key: CollectionKey;
  table: string;
  label: string;
  singular: string;
  description: string;
  orderBy: string;
  slugFrom?: "title";
  fields: FieldDef[];
};

const published: FieldDef = { key: "published", label: "Published", type: "checkbox", defaultValue: true };
const sortOrder: FieldDef = { key: "sortOrder", label: "Sort order", type: "number", defaultValue: 0 };

export const collections: Record<CollectionKey, CollectionDef> = {
  projects: {
    key: "projects",
    table: "projects",
    label: "Projects",
    singular: "project",
    description: "Portfolio projects, case studies and their status.",
    orderBy: "sortOrder ASC, id DESC",
    slugFrom: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true, placeholder: "HCM Lite — HR Management Platform" },
      { key: "slug", label: "URL slug", type: "text", placeholder: "hcm-lite", help: "Leave blank to generate from the title." },
      { key: "summary", label: "Card summary", type: "textarea", required: true, help: "Short description shown on cards and listings." },
      { key: "description", label: "Case study overview", type: "textarea", required: true, help: "Full overview. Separate paragraphs with a blank line." },
      { key: "category", label: "Category", type: "select", required: true, options: projectCategories },
      { key: "tags", label: "Technology tags", type: "tags", placeholder: "React, TypeScript, Express" },
      { key: "highlights", label: "Highlights", type: "tags", help: "One bullet per line." },
      { key: "features", label: "Features", type: "tags", help: "One feature per line." },
      { key: "challenges", label: "Challenges", type: "textarea" },
      { key: "solutions", label: "Solutions", type: "textarea" },
      { key: "imageUrl", label: "Screenshot URL", type: "text", placeholder: "/projects/hcm-lite.jpg" },
      { key: "liveUrl", label: "Live demo URL", type: "text", placeholder: "https://example.com" },
      { key: "repoUrl", label: "GitHub URL", type: "text", placeholder: "https://github.com/..." },
      { key: "status", label: "Status", type: "select", options: projectStatuses, defaultValue: "COMPLETED" },
      { key: "featured", label: "Featured on homepage", type: "checkbox" },
      { key: "badge", label: "Badge", type: "text", placeholder: "Saylani Hackathon submission" },
      sortOrder,
      published,
    ],
  },
  skills: {
    key: "skills",
    table: "skills",
    label: "Skills",
    singular: "skill group",
    description: "Categorised skills shown on the homepage.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "title", label: "Group title", type: "text", required: true, placeholder: "Frontend Development" },
      { key: "icon", label: "Icon", type: "select", options: ["Code2", "Server", "Database", "Plug", "Brain", "Rocket", "Wrench", "Layers", "Globe", "ShieldCheck", "Sparkles"], defaultValue: "Code2" },
      { key: "items", label: "Skills", type: "tags", required: true, help: "One skill per line." },
      sortOrder,
      published,
    ],
  },
  services: {
    key: "services",
    table: "services",
    label: "Services",
    singular: "service",
    description: "What you offer, with an inquiry CTA on each card.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "title", label: "Title", type: "text", required: true, placeholder: "Full-Stack Web Development" },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "icon", label: "Icon", type: "select", options: ["Layers", "Globe", "MousePointerClick", "LayoutDashboard", "ShoppingBag", "Brain", "Sparkles", "Wrench", "ShieldCheck", "Code2"], defaultValue: "Layers" },
      { key: "ctaLabel", label: "CTA label", type: "text", defaultValue: "Start a project" },
      sortOrder,
      published,
    ],
  },
  posts: {
    key: "posts",
    table: "posts",
    label: "Blog",
    singular: "article",
    description: "Technical articles and notes. Nothing is published until you write it.",
    orderBy: "publishedAt DESC, id DESC",
    slugFrom: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", placeholder: "my-first-post", help: "Leave blank to generate from the title." },
      { key: "excerpt", label: "Excerpt", type: "textarea", required: true, help: "Shown on the blog list and social previews." },
      { key: "body", label: "Article body", type: "textarea", required: true, help: "Markdown-lite: blank line for paragraphs, ## for headings, - for lists, **bold**, [link](https://...)." },
      { key: "category", label: "Category", type: "text", required: true, defaultValue: "Engineering" },
      { key: "tags", label: "Tags", type: "tags" },
      { key: "coverUrl", label: "Cover image URL", type: "text", placeholder: "/projects/hcm-lite.jpg" },
      { key: "featured", label: "Featured post", type: "checkbox" },
      { key: "publishedAt", label: "Publish date", type: "date", help: "Leave blank to use today when publishing." },
      published,
    ],
  },
  experience: {
    key: "experience",
    table: "experience",
    label: "Experience",
    singular: "experience entry",
    description: "Professional or practical experience. Add entries only when they are real.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "role", label: "Role", type: "text", required: true },
      { key: "company", label: "Company / context", type: "text", required: true },
      { key: "period", label: "Period", type: "text", required: true, placeholder: "2026" },
      { key: "description", label: "Description", type: "textarea", required: true },
      sortOrder,
      published,
    ],
  },
  education: {
    key: "education",
    table: "education",
    label: "Education",
    singular: "education entry",
    description: "Formal education and training.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "title", label: "Programme", type: "text", required: true },
      { key: "institution", label: "Institution", type: "text", required: true },
      { key: "period", label: "Period", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "status", label: "Status", type: "select", options: ["IN_PROGRESS", "COMPLETED"], defaultValue: "IN_PROGRESS" },
      sortOrder,
      published,
    ],
  },
  certifications: {
    key: "certifications",
    table: "certifications",
    label: "Certifications",
    singular: "certification",
    description: "Real certifications only — leave empty if there are none.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "issuer", label: "Issuer", type: "text", required: true },
      { key: "year", label: "Year", type: "text" },
      { key: "url", label: "Verification URL", type: "text" },
      sortOrder,
      published,
    ],
  },
  testimonials: {
    key: "testimonials",
    table: "testimonials",
    label: "Testimonials",
    singular: "testimonial",
    description: "Only publish words you have permission to quote.",
    orderBy: "sortOrder ASC, id ASC",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text" },
      { key: "company", label: "Company", type: "text" },
      { key: "quote", label: "Quote", type: "textarea", required: true },
      { key: "sourceUrl", label: "Source URL", type: "text", help: "Optional link to where the testimonial was given." },
      sortOrder,
      published,
    ],
  },
};

export const collectionList = Object.values(collections);

export const inquiryFields = [
  { key: "status", label: "Status", options: ["NEW", "READ", "ARCHIVED"] as const },
];

export const settingFields: FieldDef[] = [
  { key: "resumeUrl", label: "Résumé PDF URL", type: "text", defaultValue: "/ahmed-alee-resume.pdf" },
  { key: "availability", label: "Availability headline", type: "text", defaultValue: "Open to junior developer roles and internships" },
  { key: "freelance", label: "Available for freelance projects", type: "checkbox", defaultValue: true },
  { key: "currentlyLearning", label: "Currently learning", type: "tags", help: "One item per line." },
  { key: "githubUsername", label: "GitHub username", type: "text", defaultValue: "ahmedali786166" },
  { key: "featuredRepos", label: "Featured repositories", type: "tags", help: "Repository names to feature on the homepage." },
  { key: "hiddenRepos", label: "Hidden repositories", type: "tags", help: "One repository name per line. These never appear in the Open Source section." },
];
