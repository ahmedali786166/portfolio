function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inline(value: string): string {
  return value
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_match, label: string, href: string) => {
      return `<a href="${href.replace(/"/g, "&quot;")}" target="_blank" rel="noreferrer noopener">${label}</a>`;
    });
}

export function renderBlogBody(markdown: string): string {
  const blocks = markdown.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const html: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("### ")) {
      html.push(`<h3>${inline(escapeHtml(trimmed.slice(4)))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      html.push(`<h2>${inline(escapeHtml(trimmed.slice(3)))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      html.push(`<h2>${inline(escapeHtml(trimmed.slice(2)))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("> ")) {
      html.push(`<blockquote>${inline(escapeHtml(trimmed.slice(2)))}</blockquote>`);
      continue;
    }
    if (/^[-*] /m.test(trimmed)) {
      const items = trimmed
        .split("\n")
        .filter((line) => /^[-*] /.test(line.trim()))
        .map((line) => `<li>${inline(escapeHtml(line.trim().slice(2)))}</li>`)
        .join("");
      html.push(`<ul>${items}</ul>`);
      continue;
    }
    html.push(`<p>${inline(escapeHtml(trimmed)).replace(/\n/g, "<br />")}</p>`);
  }

  return html.join("\n");
}

export function readingTime(markdown: string): number {
  const words = markdown
    .replace(/[#>*`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatDate(value: string, options?: Intl.DateTimeFormatOptions): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", options ?? { day: "numeric", month: "short", year: "numeric" }).format(date);
}
