// Guards the files AI assistants read first (llms.txt header and config, /.well-known/mcp.json):
// every page they point to must exist, so a renamed or deleted doc fails CI instead of
// silently sending agents to a 404.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const { resolveInside, LLMS_FILE } = require('../plugins/copy-page-source/llms-lib');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const docExists = (permalink) => {
  const rel = permalink.replace(/^\/docs\//, '').replace(/\.md$/, '');
  return ['.md', '.mdx'].some((ext) => fs.existsSync(resolveInside(DOCS, rel + ext)))
    || fs.existsSync(resolveInside(DOCS, rel)); // folder prefix
};

test('resolveInside keeps paths inside the base folder', () => {
  assert.strictEqual(resolveInside('/site/static', 'llms.txt'), path.resolve('/site/static/llms.txt'));
  assert.strictEqual(resolveInside('/site/static', 'docs/a/b.md'), path.resolve('/site/static/docs/a/b.md'));
  for (const bad of ['../x.txt', 'docs/../../x', '/etc/passwd', '']) {
    assert.throws(() => resolveInside('/site/static', bad), /path escapes/, bad);
  }
});

test('llms/config.json: every "full" output file is llms-full.txt or llms-<topic>.txt', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'llms', 'config.json'), 'utf8'));
  for (const f of cfg.full ?? []) assert.match(f.file, LLMS_FILE, f.file);
  assert.ok(!LLMS_FILE.test('../llms.txt') && !LLMS_FILE.test('llms-x.txt/../../a'));
});

test('llms/header.md: every developer.exotel.com/docs link points to an existing page', () => {
  const header = fs.readFileSync(path.join(ROOT, 'llms', 'header.md'), 'utf8');
  const links = [...header.matchAll(/https:\/\/developer\.exotel\.com(\/docs\/[a-z0-9/_-]+)\.md/g)].map((m) => m[1]);
  assert.ok(links.length >= 10, 'header should link the key pages');
  const missing = links.filter((l) => !docExists(l));
  assert.deepStrictEqual(missing, []);
});

test('llms/config.json: start pages and topic prefixes exist; sizes stay agent-friendly', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'llms', 'config.json'), 'utf8'));
  const missing = [...cfg.start, ...cfg.full.flatMap((f) => f.prefixes)].filter((p) => !docExists(p));
  assert.deepStrictEqual(missing, []);
  for (const f of cfg.full) {
    assert.match(f.file, /^llms(-[a-z-]+)?\.txt$|^llms-full\.txt$/);
    assert.ok(f.maxBytes <= 300000, `${f.file}: keep under ~300 KB so an agent can read it in one go`);
  }
  const folders = new Set(fs.readdirSync(path.join(ROOT, 'docs')));
  const unknown = cfg.sections.map(([f]) => f).filter((f) => !folders.has(f));
  assert.deepStrictEqual(unknown, [], 'sections must name existing docs folders');
});

test('static/.well-known/mcp.json is valid and points to the Exotel MCP server', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'static', '.well-known', 'mcp.json'), 'utf8'));
  assert.strictEqual(m.mcpServers.exotel.url, 'https://mcp.exotel.com/mcp');
  assert.ok(!/[A-Za-z0-9+/]{40,}={0,2}/.test(JSON.stringify(m)), 'no real credentials in the discovery file');
});

// ---- Content checks: run the same generator code the build uses (plugins/copy-page-source/llms-lib.js) ----
const { cleanMarkdown, assembleFull, pageMarkdown } = require('../plugins/copy-page-source/llms-lib');

const fences = (s) => (s.match(/^```/gm) || []).length / 2;
const front = (s) => {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(s);
  const o = {};
  if (m) for (const l of m[1].split(/\r?\n/)) { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ''); }
  return o;
};
/** Every doc as { permalink, title, source }, with Docusaurus id/slug rules for the permalink. */
function loadPages() {
  const sidebarIds = [...fs.readFileSync(path.join(ROOT, 'sidebars.ts'), 'utf8').matchAll(/'([a-z0-9-]+\/[a-z0-9/-]+)'/g)].map((m) => m[1]);
  const order = new Map();
  for (const id of sidebarIds) if (!order.has(id)) order.set(id, order.size);
  const pages = [];
  const walk = (dir) => {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, d.name);
      if (d.isDirectory()) walk(p);
      else if (/\.mdx?$/.test(d.name)) {
        const source = fs.readFileSync(p, 'utf8');
        const fm = front(source);
        const rel = path.relative(path.join(ROOT, 'docs'), p).replace(/\\/g, '/').replace(/\.mdx?$/, '');
        const dir2 = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel);
        let permalink = `/docs/${dir2 ? `${dir2}/` : ''}${fm.id || path.posix.basename(rel)}`;
        if (fm.slug) permalink = fm.slug.startsWith('/') ? `/docs${fm.slug}` : `/docs/${dir2 ? `${dir2}/` : ''}${fm.slug}`;
        const id = `${dir2 ? `${dir2}/` : ''}${fm.id || path.posix.basename(rel)}`;
        pages.push({ permalink: permalink.replace(/\/$/, ''), title: fm.title || rel, description: fm.description, source, order: order.get(id) });
      }
    }
  };
  walk(path.join(ROOT, 'docs'));
  return pages;
}

test('cleanMarkdown keeps every code block (regression: <Tabs> followed by <ApiConsole/> was swallowed)', () => {
  const sample = [
    '<Tabs>', '<TabItem value="curl">', '', '```bash', 'curl -d \'{"campaigns": [{}]}\'', '```', '', '</TabItem>', '</Tabs>', '',
    '## Try It', '', '<ApiConsole', '  method="POST"', '  params={[]}', '/>', '', 'after',
  ].join('\n');
  const out = cleanMarkdown(sample);
  assert.strictEqual(fences(out), 1, out);
  assert.match(out, /"campaigns": \[/);
  assert.doesNotMatch(out, /ApiConsole|<Tabs|<TabItem/);
  assert.match(out, /after$/);
  for (const f of ['campaigns/api-reference/create-campaign.mdx', 'voice-v1/api-reference/call-details.mdx',
    'getting-started/quickstart-first-call.mdx', 'agentstream/programmable-voice.mdx']) {
    const src = fs.readFileSync(path.join(ROOT, 'docs', f), 'utf8');
    assert.strictEqual(fences(cleanMarkdown(src)), fences(src), `${f}: code blocks lost in cleanMarkdown`);
  }
});

test('generated AI files: must-include pages fit, corrected examples and code survive', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'llms', 'config.json'), 'utf8'));
  const pages = loadPages();
  const out = {};
  for (const spec of cfg.full) {
    const r = assembleFull(spec, pages, { siteUrl: 'https://developer.exotel.com' });
    assert.deepStrictEqual(r.missingMustInclude, [], `${spec.file}: must-include pages missing or over the cap`);
    assert.ok(Buffer.byteLength(r.text) <= spec.maxBytes + 20000, `${spec.file}: too large`);
    out[spec.file] = r.text;
  }
  const full = out['llms-full.txt'];
  assert.match(full, /"campaigns": \[/, 'campaigns body fix must reach llms-full.txt');
  assert.match(full, /--data-urlencode "From=\+91/, 'quickstart call example must reach llms-full.txt');
  assert.match(full, /both\*\* `gte` and `lte`/, 'DateCreated note must reach llms-full.txt');
  assert.ok(fences(full) >= 40, `llms-full.txt has only ${fences(full)} code blocks`);
  // Each key page must arrive with all of its code blocks, not just its prose.
  const section = (text, permalink) => (text.split('\n---\n\n# ').find((b) => b.includes(`URL: https://developer.exotel.com${permalink}\n`)) || '');
  for (const [file, permalink, src] of [
    ['llms-full.txt', '/docs/campaigns/api-reference/create-campaign', 'campaigns/api-reference/create-campaign.mdx'],
    ['llms-full.txt', '/docs/voice-v1/api-reference/call-details', 'voice-v1/api-reference/call-details.mdx'],
    ['llms-full.txt', '/docs/getting-started/quickstart-first-call', 'getting-started/quickstart-first-call.mdx'],
    ['llms-voice-ai.txt', '/docs/agentstream/programmable-voice', 'agentstream/programmable-voice.mdx'],
  ]) {
    const want = fences(fs.readFileSync(path.join(ROOT, 'docs', src), 'utf8'));
    assert.strictEqual(fences(section(out[file], permalink)), want, `${file}: ${permalink} should carry all ${want} code blocks`);
  }
  assert.match(out['llms-voice-ai.txt'], /StreamType=bidirectional/);
  assert.match(out['llms-voice-ai.txt'], /<StartStream/);
  assert.ok(fences(out['llms-voice-ai.txt']) >= 15);
});

test('OpenAPI specs: published files exist, are linked from llms.txt, and the SMS copy matches its source', () => {
  const header = fs.readFileSync(path.join(ROOT, 'llms', 'header.md'), 'utf8');
  for (const f of ['voice.yaml', 'exophones.yaml', 'campaigns.yaml', 'sms-api.yaml']) {
    const file = path.join(ROOT, 'static', 'openapi', f);
    assert.ok(fs.existsSync(file), `static/openapi/${f} missing`);
    const s = fs.readFileSync(file, 'utf8');
    assert.match(s, /^openapi: 3\./m, `${f}: not an OpenAPI 3 document`);
    assert.match(s, /basicAuth/, `${f}: must declare Basic auth`);
    assert.ok(header.includes(`https://developer.exotel.com/openapi/${f}`), `${f}: not linked from llms/header.md`);
  }
  assert.strictEqual(fs.readFileSync(path.join(ROOT, 'static', 'openapi', 'sms-api.yaml'), 'utf8'),
    fs.readFileSync(path.join(ROOT, 'openapi', 'sms-api.yaml'), 'utf8'), 'static/openapi/sms-api.yaml must stay a copy of openapi/sms-api.yaml');
  const camp = fs.readFileSync(path.join(ROOT, 'static', 'openapi', 'campaigns.yaml'), 'utf8');
  assert.match(camp, /required: \[campaigns\]/, 'createCampaign body must be the {"campaigns": [...]} wrapper');
  assert.doesNotMatch(camp, /date_created:(asc|desc)'?\]/, 'list sort_by must not offer date_created (rejected by the API)');
});

test('llms files follow the sidebar order: transactional SMS is in llms-sms.txt, DLT detail pages come later', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'llms', 'config.json'), 'utf8'));
  const spec = cfg.full.find((f) => f.file === 'llms-sms.txt');
  const r = assembleFull(spec, loadPages(), { siteUrl: 'https://developer.exotel.com' });
  assert.ok(r.included.includes('/docs/sms-support/transactional-sms'), 'transactional SMS must be in llms-sms.txt');
  const i = (p) => r.included.indexOf(p);
  assert.ok(i('/docs/sms-support/transactional-sms') < i('/docs/sms-support/dlt-entity-registration') || i('/docs/sms-support/dlt-entity-registration') === -1,
    'sidebar order: transactional SMS before the DLT detail pages');
});

test('per-page Markdown (Copy page, View Markdown, Open in AI) is clean and keeps every code block', () => {
  for (const f of ['getting-started/quickstart-voice-bot.mdx', 'campaigns/api-reference/create-campaign.mdx', 'voice-v1/api-reference/call-details.mdx']) {
    const src = fs.readFileSync(path.join(ROOT, 'docs', f), 'utf8');
    const md = pageMarkdown({ title: front(src).title, permalink: `/docs/${f.replace(/\.mdx?$/, '')}`, description: front(src).description, source: src }, 'https://developer.exotel.com');
    assert.match(md, /^# /, `${f}: starts with the title`);
    assert.match(md, /Source: https:\/\/developer\.exotel\.com\/docs\/.+ · Index of all Exotel docs for AI assistants: https:\/\/developer\.exotel\.com\/llms\.txt/);
    // Outside code blocks only: examples legitimately contain `import …` lines.
    assert.doesNotMatch(md.replace(/```[\s\S]*?```/g, ''), /^sidebar_position:|^import |^export |<head>|application\/ld\+json|<Tabs|<TabItem|<ApiConsole|<TryItBanner/m, `${f}: leftovers`);
    assert.strictEqual(fences(md), fences(src), `${f}: code blocks`);
  }
  const btn = fs.readFileSync(path.join(ROOT, 'src', 'components', 'CopyPageButton', 'index.tsx'), 'utf8');
  assert.match(btn, /llms\.txt/, 'Open in Cursor/ChatGPT/Claude prompt should point to llms.txt');
});

test('list-campaigns docs never call a valid sort_by value rejected', () => {
  const md = fs.readFileSync(path.join(ROOT, 'docs', 'campaigns', 'api-reference', 'manage-campaign.mdx'), 'utf8');
  const row = md.split('\n').find((l) => l.startsWith('| `sort_by`')) || '';
  const rejectedPart = row.split(/Other values/)[1] || '';
  for (const ok of ['name:asc', 'name:desc', 'send_at:asc', 'send_at:desc']) assert.ok(!rejectedPart.includes(ok), `${ok} is valid but described as rejected`);
  assert.ok(!/sort_by=date_created|'sort_by': 'date_created|sort_by: 'date_created/.test(md.split('## List All Campaigns')[1] || ''), 'list examples must not use date_created');
});

test('cleanMarkdown never changes code: every code block on every page comes through byte-for-byte', () => {
  const blocks = (s) => {
    const out = []; let cur = null; let fence = null;
    for (const l of s.split(/\r?\n/)) {
      const f = /^\s*(`{3,}|~{3,})/.exec(l);
      if (fence) {
        if (f && l.trim() === f[1] && f[1][0] === fence[0]) { out.push(cur.join('\n')); fence = null; cur = null; } else cur.push(l);
      } else if (f) { fence = f[1]; cur = []; }
    }
    return out;
  };
  // Regression: import lines, <placeholders> and JSX inside code must stay; components with <…> in props must go.
  const sample = ['<Tabs>', '```python', 'import requests', 'export X=1', '<div>keep</div>', '```', '</Tabs>',
    '<ApiConsole', '  path="/v1/Accounts/<sid>/Calls"', '  params={[{ a: () => 1 }]}', '/>', 'after'].join('\n');
  assert.strictEqual(cleanMarkdown(sample), '```python\nimport requests\nexport X=1\n<div>keep</div>\n```\nafter');
  let n = 0;
  for (const p of loadPages()) {
    const src = p.source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
    const out = cleanMarkdown(src);
    assert.deepStrictEqual(blocks(out), blocks(src), `${p.permalink}: code blocks changed`);
    assert.doesNotMatch(out.replace(/```[\s\S]*?```/g, ''), /^import |^export |<head>|^\s*<(Tabs|TabItem|ApiConsole|TryItBanner)\b/m, `${p.permalink}: MDX left in prose`);
    n += blocks(src).length;
  }
  assert.ok(n > 1000, `expected the whole site's code blocks, got ${n}`);
});
