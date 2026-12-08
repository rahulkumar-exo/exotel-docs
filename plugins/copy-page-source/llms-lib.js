// Pure helpers for llms.txt / llms-full.txt generation, shared by the Docusaurus plugin (index.ts)
// and tests/llms.test.js, so the tests exercise the same code the build runs.
const path = require('path');

/**
 * Markdown for AI readers: no frontmatter, imports, <head> blocks or JSX components; text and code stay.
 * Works line by line and never touches anything inside a fenced code block (``` or ~~~), so code examples keep
 * their own `import …` lines, `<…>` placeholders and JSX.
 */
function cleanMarkdown(source) {
  const lines = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').split(/\r?\n/);
  const out = [];
  let fence = null; // the fence marker while inside a code block
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      out.push(line);
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && line.trim() === f[1]) fence = null;
      continue;
    }
    if (f) { fence = f[1]; out.push(line); continue; }
    if (/^\s*<head>/.test(line)) { // drop the whole <head> … </head> block
      while (i < lines.length && !/<\/head>/.test(lines[i])) i++;
      continue;
    }
    if (/^(import|export)\s/.test(line)) continue; // MDX imports/exports (outside code only)
    // JSX component markup: a line that is only a tag (<Tabs …>, </TabItem>, <TryItBanner … />), or a tag that
    // continues over several lines (<ApiConsole … />). Lines with text after a tag are kept as they are.
    if (/^\s*<\/?[A-Z][A-Za-z]*\b[^>]*>\s*$/.test(line) || /^\s*<[A-Z][A-Za-z]*\b.*\/>\s*$/.test(line)) continue;
    if (/^\s*<[A-Z][A-Za-z]*\b/.test(line) && !/>/.test(line)) {
      let j = i + 1;
      while (j < lines.length && !/>\s*$/.test(lines[j])) j++;
      i = j;
      continue;
    }
    if (!line.trim() && out.length && !out[out.length - 1].trim()) continue; // one blank line at most, outside code
    out.push(line);
  }
  return out.join('\n').trim();
}

/**
 * Resolves `parts` under `base` and refuses any result outside `base` (e.g. `../` or an absolute path
 * coming from llms/config.json or a doc's source path), so the build only reads and writes inside the site.
 */
const resolveInside = (base, ...parts) => {
  const root = path.resolve(base);
  const target = path.resolve(root, ...parts);
  const rel = path.relative(root, target);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`[copy-page-source] path escapes ${root}: ${parts.join('/')}`);
  }
  return target;
};

/** Output names allowed in llms/config.json "full": llms-full.txt or llms-<topic>.txt in static/. */
const LLMS_FILE = /^llms(-[a-z0-9-]+)?\.txt$/;

const matches = (permalink, prefix) => permalink === prefix || permalink.startsWith(`${prefix}/`);

/**
 * Builds one llms-full / topic file.
 * spec:  { title, maxBytes, prefixes: [...], mustInclude?: [...] }
 * pages: [{ permalink, title, source, order? }]  (source = raw Markdown/MDX; order = position in the site's
 *        sidebars, so the authors' navigation order sets priority)
 * Order: mustInclude pages first (in that order), then spec.prefixes order; within a prefix by sidebar order,
 *        then alphabetically for pages that are in no sidebar.
 * Returns { text, included: [permalink], skipped: [permalink], missingMustInclude: [permalink] }.
 */
function assembleFull(spec, pages, { siteUrl = '', line = (p) => `- [${p.title}](${siteUrl}${p.permalink}.md)` } = {}) {
  const rank = (p) => (Number.isFinite(p.order) ? p.order : Number.MAX_SAFE_INTEGER);
  const sorted = [...pages].sort((a, b) => rank(a) - rank(b) || a.permalink.localeCompare(b.permalink));
  const picked = [];
  const add = (p) => { if (p && !picked.includes(p)) picked.push(p); };
  for (const must of spec.mustInclude || []) add(sorted.find((p) => p.permalink === must));
  for (const prefix of spec.prefixes) for (const p of sorted) if (matches(p.permalink, prefix)) add(p);

  const parts = [`# ${spec.title}`, '', `> Source: ${siteUrl}/llms.txt (index of every page). Each section below is one documentation page.`, ''];
  let size = Buffer.byteLength(parts.join('\n'));
  const included = [];
  const skipped = [];
  for (const p of picked) {
    const block = `\n---\n\n# ${p.title}\n\nURL: ${siteUrl}${p.permalink}\n\n${cleanMarkdown(p.source)}\n`;
    const bytes = Buffer.byteLength(block);
    if (size + bytes > spec.maxBytes) {
      skipped.push(p);
      continue;
    }
    parts.push(block);
    size += bytes;
    included.push(p.permalink);
  }
  if (skipped.length) parts.push('\n---\n\n## More pages (not included to keep this file small)\n', ...skipped.map(line));
  const missingMustInclude = (spec.mustInclude || []).filter((m) => !included.includes(m));
  return { text: `${parts.join('\n').trim()}\n`, included, skipped: skipped.map((p) => p.permalink), missingMustInclude };
}

/**
 * The per-page Markdown behind "Copy page", "View Markdown" and "Open in Cursor/ChatGPT/Claude":
 * clean Markdown (no frontmatter, imports, <head> or JSX wrappers), with the title and the page URL on top,
 * plus a pointer to llms.txt so an assistant can find related pages.
 */
function pageMarkdown({ title, permalink, description, source }, siteUrl = '') {
  let body = cleanMarkdown(source);
  let h1 = `# ${title}`;
  const m = /^#\s[^\n]*/.exec(body);
  if (m) {
    h1 = m[0];
    body = body.slice(m[0].length).replace(/^\n+/, '');
  }
  const lines = [h1, ''];
  if (description) lines.push(`> ${description}`, '');
  lines.push(`Source: ${siteUrl}${permalink} · Index of all Exotel docs for AI assistants: ${siteUrl}/llms.txt`, '');
  return `${lines.join('\n')}\n${body}\n`;
}

module.exports = { cleanMarkdown, assembleFull, matches, pageMarkdown, resolveInside, LLMS_FILE };
