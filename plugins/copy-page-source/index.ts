import type { LoadContext, Plugin } from '@docusaurus/types';
import type { LoadedContent } from '@docusaurus/plugin-content-docs';
import fs from 'fs/promises';
import path from 'path';

interface PluginOptions {
  docsDir?: string;
}

interface DocEntry {
  permalink: string;
  rawUrl: string;
  sourcePath: string;
  title: string;
  description: string;
  /** Position in the site's sidebars (authors' navigation order); used to prioritise pages in llms files. */
  order?: number;
}

/** llms/config.json (see the $comment there). */
interface LlmsConfig {
  start?: string[];
  sections?: [string, string][];
  full?: { file: string; title: string; maxBytes: number; prefixes: string[]; mustInclude?: string[] }[];
}

// Shared with tests/llms.test.js so the tests run the same code as the build.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const llmsLib = require('./llms-lib') as {
  cleanMarkdown: (source: string) => string;
  pageMarkdown: (page: { title: string; permalink: string; description?: string; source: string }, siteUrl: string) => string;
  assembleFull: (
    spec: { title: string; maxBytes: number; prefixes: string[]; mustInclude?: string[] },
    pages: { permalink: string; title: string; source: string; order?: number }[],
    opts: { siteUrl: string; line: (p: { permalink: string; title: string }) => string },
  ) => { text: string; included: string[]; skipped: string[]; missingMustInclude: string[] };
  resolveInside: (base: string, ...parts: string[]) => string;
  LLMS_FILE: RegExp;
};
export const { cleanMarkdown } = llmsLib;
const { resolveInside, LLMS_FILE } = llmsLib;

async function readLlmsConfig(siteDir: string): Promise<{ header: string; config: LlmsConfig } | null> {
  const dir = resolveInside(siteDir, 'llms');
  try {
    await fs.access(dir);
  } catch {
    console.warn('[copy-page-source] llms/ not found: writing the plain llms.txt list (no curated header, no llms-full.txt).');
    return null;
  }
  // llms/ exists: a broken header or config must fail the build, not silently ship the plain list.
  const header = await fs.readFile(resolveInside(dir, 'header.md'), 'utf8');
  let config: LlmsConfig;
  try {
    config = JSON.parse(await fs.readFile(resolveInside(dir, 'config.json'), 'utf8')) as LlmsConfig;
  } catch (e) {
    throw new Error(`[copy-page-source] llms/config.json is not valid JSON: ${(e as Error).message}`);
  }
  return { header: header.trim(), config };
}

async function writeIfChanged(target: string, content: string): Promise<void> {
  try {
    const existing = await fs.readFile(target, 'utf8');
    if (existing === content) return;
  } catch {
    // file doesn't exist yet
  }
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, 'utf8');
}

function stripTrailingSlash(url: string): string {
  if (url.length > 1 && url.endsWith('/')) return url.slice(0, -1);
  return url;
}

export default function copyPageSourcePlugin(
  context: LoadContext,
  options: PluginOptions = {},
): Plugin<null> {
  const docsDir = path.resolve(context.siteDir, options.docsDir ?? 'docs');
  const staticDir = path.resolve(context.siteDir, 'static');
  const llmsTxtPath = path.resolve(staticDir, 'llms.txt');

  return {
    name: 'docusaurus-plugin-copy-page-source',

    getPathsToWatch() {
      return [
        path.join(docsDir, '**/*.md'),
        path.join(docsDir, '**/*.mdx'),
      ];
    },

    async allContentLoaded({ allContent, actions }) {
      const { setGlobalData } = actions;
      const docsByPlugin = allContent['docusaurus-plugin-content-docs'];
      if (!docsByPlugin) {
        setGlobalData({ sourceUrlByPermalink: {} });
        return;
      }

      const entries: DocEntry[] = [];
      const sidebarOrder = new Map<string, number>();
      const walkSidebar = (items: unknown[]): void => {
        for (const it of items as { type?: string; id?: string; items?: unknown[]; link?: { type?: string; id?: string } }[]) {
          if (it.type === 'doc' || it.type === 'ref') {
            if (it.id && !sidebarOrder.has(it.id)) sidebarOrder.set(it.id, sidebarOrder.size);
          }
          if (it.type === 'category') {
            if (it.link?.type === 'doc' && it.link.id && !sidebarOrder.has(it.link.id)) sidebarOrder.set(it.link.id, sidebarOrder.size);
            walkSidebar(it.items ?? []);
          }
        }
      };
      for (const pluginContent of Object.values(docsByPlugin)) {
        const loaded = pluginContent as LoadedContent;
        for (const version of loaded.loadedVersions ?? []) {
          for (const sidebar of Object.values((version as unknown as { sidebars?: Record<string, unknown[]> }).sidebars ?? {})) walkSidebar(sidebar);
        }
        for (const version of loaded.loadedVersions ?? []) {
          for (const doc of version.docs) {
            if (doc.draft) continue;
            const permalink = stripTrailingSlash(doc.permalink);
            const sourcePath = resolveInside(context.siteDir, doc.source.replace(/^@site\//, ''));
            entries.push({
              permalink,
              rawUrl: `${permalink}.md`,
              sourcePath,
              title: doc.title,
              description: (doc.description ?? '').replace(/\s+/g, ' ').trim(),
              order: sidebarOrder.get(doc.id),
            });
          }
        }
      }

      const sourceUrlByPermalink: Record<string, string> = {};
      for (const e of entries) {
        sourceUrlByPermalink[e.permalink] = e.rawUrl;
        sourceUrlByPermalink[`${e.permalink}/`] = e.rawUrl;
      }
      setGlobalData({ sourceUrlByPermalink });

      const siteUrl = context.siteConfig.url.replace(/\/+$/, '');
      const baseUrl = context.baseUrl === '/' ? '' : context.baseUrl.replace(/\/+$/, '');

      // Per-page Markdown for "Copy page", "View Markdown" and "Open in Cursor/ChatGPT/Claude": clean Markdown
      // (no frontmatter, imports or JSX wrappers) with the title, the page URL and a pointer to llms.txt.
      await Promise.all(
        entries.map(async (e) => {
          const source = await fs.readFile(e.sourcePath, 'utf8');
          const target = resolveInside(staticDir, e.rawUrl.replace(/^\/+/, ''));
          await writeIfChanged(target, llmsLib.pageMarkdown({ ...e, source }, `${siteUrl}${baseUrl}`));
        }),
      );

      const curated = await readLlmsConfig(context.siteDir);
      if (curated) {
        const { header: curatedHeader, config } = curated;
        const byPermalink = new Map(entries.map((e) => [e.permalink, e]));
        const line = (e: DocEntry) => `- [${e.title}](${siteUrl}${baseUrl}${e.rawUrl})${e.description ? `: ${e.description}` : ''}`;
        const sorted = [...entries].sort((a, b) => a.permalink.localeCompare(b.permalink));

        // llms.txt: curated header, "Start here", then every page grouped by docs folder.
        const out: string[] = [curatedHeader, '', '## Start here', ''];
        const start = (config.start ?? []).map((p) => byPermalink.get(p)).filter((e): e is DocEntry => !!e);
        out.push(...start.map(line), '');
        const folderOf = (e: DocEntry) => e.permalink.replace(/^\/docs\//, '').split('/')[0];
        const groups = new Map<string, DocEntry[]>();
        for (const e of sorted) {
          const f = folderOf(e);
          if (!groups.has(f)) groups.set(f, []);
          groups.get(f)!.push(e);
        }
        const ordered = (config.sections ?? []).filter(([f]) => groups.has(f));
        const rest = [...groups.keys()].filter((f) => !ordered.some(([o]) => o === f)).sort();
        for (const [f, label] of [...ordered, ...rest.map((f): [string, string] => [f, f])]) {
          out.push(`## ${label}`, '', ...groups.get(f)!.map(line), '');
        }
        await writeIfChanged(llmsTxtPath, `${out.join('\n').trim()}\n`);

        // llms-full.txt and llms-<topic>.txt: the pages' Markdown, in priority order, capped in size.
        const pages = await Promise.all(
          sorted.map(async (e) => ({ permalink: e.permalink, title: e.title, order: e.order, source: await fs.readFile(e.sourcePath, 'utf8') })),
        );
        for (const spec of config.full ?? []) {
          const r = llmsLib.assembleFull(spec, pages, {
            siteUrl: `${siteUrl}${baseUrl}`,
            line: (p) => line(byPermalink.get(p.permalink)!),
          });
          if (r.missingMustInclude.length) {
            throw new Error(`[copy-page-source] ${spec.file}: must-include pages did not fit in ${spec.maxBytes} bytes or do not exist: ${r.missingMustInclude.join(', ')}`);
          }
          if (r.skipped.length) {
            console.warn(`[copy-page-source] ${spec.file}: ${r.skipped.length} page(s) over the ${spec.maxBytes}-byte cap, listed as links instead: ${r.skipped.join(', ')}`);
          }
          if (!LLMS_FILE.test(spec.file)) {
            throw new Error(`[copy-page-source] llms/config.json "full" file must be llms-full.txt or llms-<topic>.txt, got: ${spec.file}`);
          }
          await writeIfChanged(resolveInside(staticDir, spec.file), r.text);
        }
        return;
      }

      const header = [
        `# ${context.siteConfig.title}`,
        '',
        (context.siteConfig.tagline as string | undefined) ?? '',
        '',
        'Every documentation page is also available as raw markdown at the same URL with `.md` appended.',
        '',
      ].join('\n');
      const list = [...entries]
        .sort((a, b) => a.permalink.localeCompare(b.permalink))
        .map((e) => `- [${e.title}](${siteUrl}${baseUrl}${e.rawUrl})`)
        .join('\n');
      await writeIfChanged(llmsTxtPath, `${header}${list}\n`);
    },
  };
}
