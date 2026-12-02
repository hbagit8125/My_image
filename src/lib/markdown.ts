import { Marked } from "marked";
import { createHighlighter, type Highlighter } from "shiki";

// Languages coloured in code blocks. Anything else is shown as plain text.
const LANGS = [
  "python",
  "typescript",
  "tsx",
  "javascript",
  "jsx",
  "bash",
  "shellscript",
  "json",
  "yaml",
  "dockerfile",
  "sql",
  "html",
  "css",
  "markdown",
] as const;

// Chosen so every token colour passes 4.5:1 contrast against the code block background.
const THEMES = { light: "github-light-default", dark: "catppuccin-mocha" } as const;

let highlighter: Promise<Highlighter> | null = null;
function getHighlighter() {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES), langs: [...LANGS] });
  return highlighter;
}

/**
 * Markdown to HTML with coloured code blocks. Colouring happens at build time,
 * so readers download no highlighting code. Both theme colours are embedded and
 * globals.css picks one based on the site theme.
 */
export async function renderMarkdown(source: string): Promise<string> {
  const hl = await getHighlighter();
  const loaded = new Set(hl.getLoadedLanguages());

  const md = new Marked({
    renderer: {
      code({ text, lang }) {
        const requested = (lang ?? "").trim().split(/\s+/)[0].toLowerCase();
        const language = loaded.has(requested) ? requested : "text";
        const html = hl.codeToHtml(text, { lang: language, themes: THEMES, defaultColor: false });
        // A small label shows the language above the block.
        const label = language === "text" ? "" : `<span class="code-lang">${language}</span>`;
        return `<div class="code-block">${label}${html}</div>`;
      },
    },
  });

  return md.parse(source);
}
