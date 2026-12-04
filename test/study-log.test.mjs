import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import MarkdownIt from 'markdown-it';
import { loadLogs } from '../scripts/load-logs.cjs';
import { categoryOptions, resolveCategory, logSections, buildLogPages } from '../scripts/study-log.mjs';
import { chapters } from '../data/curriculum.mjs';
import { coreStatus } from '../scripts/build.mjs';
const cores = chapters.flatMap(ch => ch.cores);
const md = new MarkdownIt({ html: false });
const esc = md.utils.escapeHtml;

test('math-compatible records: multiple COREs, optional fields, natural photo order and filtered views', async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-logs-'));
  try {
    const directory = path.join(temp, 'logs/2026/12/04');
    await fs.mkdir(directory, { recursive: true });
    const names = [1, 2, 10].map(n => `20261204-${n}.webp`);
    for (const name of names) await fs.copyFile('test/fixtures/photo.webp', path.join(directory, name));
    await fs.writeFile(path.join(directory, '20261204.md'), `---\ncategories:\n  - category: ${categoryOptions[0].label}\n    images: [1, 2]\n  - category: ${categoryOptions[1].label}\n    images: [10]\n教材: "参考書 # 復習"\n問題数: 0\n用紙: 8\n苦戦度: 🌧️🌧️\n喜び度: ☀️\n---\n\n速度を復習。`);
    const logs = loadLogs(path.join(temp, 'logs'));
    assert.equal(logs.length, 1);
    const log = logs[0];
    assert.deepEqual(log.images, names);
    assert.deepEqual(log.categories.map(c => c.images.length), [2, 1]);
    assert.equal(log.problemCount, 0);
    assert.equal(log.material, '参考書 # 復習');
    assert.equal(resolveCategory(log.categories[0].category, cores).url, cores[0].url);
    assert.equal(coreStatus({ units: [], logs: [log] }), '学習中');
    const pages = new Map();
    const urls = await buildLogPages({ logs, page: async (url, title, html) => pages.set(url, html), md, esc, root: temp, out: path.join(temp, 'dist'), cores });
    assert.deepEqual(urls, ['daily/20261204/', 'daily/20261204/category-1/', 'daily/20261204/category-2/']);
    const html = pages.get(urls[0]);
    assert.match(html, /0問/); assert.match(html, /8枚/); assert.match(html, /速度を復習/);
    assert.match(pages.get(urls[1]), /20261204-2.webp/);
    assert.doesNotMatch(pages.get(urls[1]), /20261204-10.webp/);
    assert.match(pages.get(urls[2]), /20261204-10.webp/);
    for (const name of names) assert.deepEqual(await fs.readFile(path.join(temp, 'dist/daily/20261204/images', name)), await fs.readFile(path.join(directory, name)));
    for (const body of pages.values()) for (const [, value] of body.matchAll(/(?:src|href)="@\/([^"]+)"/g)) {
      assert.ok(value === '' || cores.some(c => c.url === value) || pages.has(value) || names.some(n => value === `daily/20261204/images/${n}`), value);
    }
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

test('minimal records and repeated CORE studies retain dates without UNIT requirements', async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-minimal-'));
  try {
    for (const day of ['01', '02']) {
      const directory = path.join(temp, `2026/12/${day}`);
      await fs.mkdir(directory, { recursive: true });
      await fs.writeFile(path.join(directory, `202612${day}.md`), `---\ncategory: ${categoryOptions[2].label}\n---\n一言。`);
    }
    const logs = loadLogs(temp);
    assert.deepEqual(logs.map(l => l.date), ['2026-12-01', '2026-12-02']);
    assert.ok(logs.every(l => resolveCategory(l.category, cores).url === cores[2].url));
    assert.ok(logs.every(l => l.paperCount === undefined));
    const html = logSections(logs, esc);
    assert.match(html, /2026年12月（2件）/);
    assert.ok(html.indexOf('2026-12-02') < html.indexOf('2026-12-01'));
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});

test('latest cards are capped at 20 while all entries remain archived; empty logs work', () => {
  const logs = Array.from({ length: 25 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, dateKey: `202611${String(i + 1).padStart(2, '0')}`, markdown: '復習', category: '未分類', categories: [{ category: '未分類', images: [] }], images: [] }));
  const html = logSections(logs, esc);
  assert.equal((html.match(/class="log-card"/g) || []).length, 20);
  assert.match(html, /2026年11月（25件）/);
  assert.match(html, /daily\/20261101\//);
  assert.match(logSections([], esc), /日々の学習記録はこれから/);
});

test('category selection is derived from every CORE and rejects unrecognized categories', async () => {
  assert.equal(categoryOptions.length, cores.length);
  for (const item of categoryOptions) assert.equal(resolveCategory(item.label, cores).url, item.url);
  assert.equal(resolveCategory('未分類', cores), null);
  assert.equal(resolveCategory('総合演習', cores), null);
  assert.throws(() => resolveCategory('力学の入力間違い', cores), /目次にありません/);
  const snippets = JSON.parse(await fs.readFile('.vscode/physics-log.code-snippets', 'utf8'));
  const categoryDocument = await fs.readFile('data/categories.md', 'utf8');
  for (const item of categoryOptions) {
    assert.ok(snippets['カテゴリ選択'].body[0].includes(item.label));
    assert.ok(categoryDocument.includes('`' + item.label + '`'));
  }
  const css = await fs.readFile('public/assets/style.css', 'utf8');
  assert.match(css, /@media\(max-width:600px\).*\.log-card:nth-child\(n\+6\)\{display:none\}/s);
});

test('complete build connects repeated records to COREs, archives, sitemap and Pages-relative images', async () => {
  const { execFileSync } = await import('node:child_process');
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-build-'));
  try {
    for (const name of ['scripts', 'data', 'content', 'public', 'test', '.vscode']) await fs.cp(path.resolve(name), path.join(temp, name), { recursive: true });
    await fs.writeFile(path.join(temp, 'package.json'), '{"type":"module"}');
    await fs.symlink(path.resolve('node_modules'), path.join(temp, 'node_modules'));
    for (const [month, day] of [['11', '30'], ['12', '01']]) {
      const key = `2026${month}${day}`;
      const directory = path.join(temp, `logs/2026/${month}/${day}`);
      await fs.mkdir(directory, { recursive: true });
      await fs.copyFile('test/fixtures/photo.webp', path.join(directory, `${key}-1.webp`));
      await fs.writeFile(path.join(directory, `${key}.md`), `---\ncategories:\n  - category: ${categoryOptions[2].label}\n    images: [1]\n  - category: ${categoryOptions[43].label}\n    images: []\n---\n短いコメント。`);
    }
    execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp });
    const out = path.join(temp, 'dist');
    const home = await fs.readFile(path.join(out, 'study-log.html'), 'utf8');
    assert.match(home, /2026年11月（1件）/); assert.match(home, /2026年12月（1件）/);
    const core = await fs.readFile(path.join(out, cores[2].url, 'index.html'), 'utf8');
    assert.match(core, /学習中/);
    assert.ok(core.indexOf('2026-12-01') < core.indexOf('2026-11-30'));
    assert.match(core, /daily\/20261201\/category-1\//);
    const sitemap = await fs.readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /daily\/20261201\/category-2\//);
    const files = (await fs.readdir(out, { recursive: true })).filter(f => f.endsWith('.html'));
    for (const file of files) {
      const html = await fs.readFile(path.join(out, file), 'utf8');
      for (const prefix of ['/', '/physics-study-log/']) {
        const base = new URL(`${prefix}${file}`, 'https://example.test');
        for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
          if (value.startsWith('#') || /^(https?:|data:|mailto:)/.test(value)) continue;
          const url = new URL(value, base);
          assert.ok(url.pathname.startsWith(prefix));
          let target = path.join(out, decodeURIComponent(url.pathname.slice(prefix.length)));
          if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
          await assert.doesNotReject(fs.access(target), `${file}: ${value}`);
        }
      }
    }
    assert.doesNotMatch(home, /以前の学習記録|id="previous"/);
    // Daily updates must also pass the existing deploy checks without editing tests.
    execFileSync(process.execPath, ['--test', path.join(temp, 'test/site.test.mjs')], { cwd: temp, stdio: 'pipe' });
    // Completion is an explicit curriculum flag, independent of repeated daily photos.
    const curriculumFile = path.join(temp, 'data/curriculum.mjs');
    const originalCurriculum = await fs.readFile(curriculumFile, 'utf8');
    const resetCurriculum = originalCurriculum.replace(/, completed: true/g, '');
    await fs.writeFile(curriculumFile, resetCurriculum);
    execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp });
    let mechanics = await fs.readFile(path.join(out, 'mechanics/index.html'), 'utf8');
    const mechanicsTotal = cores.filter(c => c.url.startsWith('mechanics/')).length;
    assert.ok(mechanics.includes(`0 / ${mechanicsTotal} CORE 学習済み`));
    assert.doesNotMatch(mechanics, /class="status complete"/);
    const materialCore = await fs.readFile(path.join(out, 'mechanics/chapter-01/core-02/index.html'), 'utf8');
    assert.match(materialCore, /オリジナル問題 01/);
    assert.match(materialCore, /<span class="status ">未学習<\/span>/);
    const unit = await fs.readFile(path.join(out, 'mechanics/chapter-01/core-02/unit-01/index.html'), 'utf8');
    assert.match(unit, /QUESTION/); assert.match(unit, /ANSWER/); assert.match(unit, /SESSION/);
    assert.match(unit, /教材あり/);
    assert.doesNotMatch(unit, /log-01.webp|学習済み/);
    await fs.writeFile(curriculumFile, resetCurriculum.replace("'1-3 等加速度運動'", "{ name: '1-3 等加速度運動', completed: true }"));
    execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp });
    mechanics = await fs.readFile(path.join(out, 'mechanics/index.html'), 'utf8');
    assert.ok(mechanics.includes(`1 / ${mechanicsTotal} CORE 学習済み`));
    // Two different dates at the same CORE still contribute exactly one completed CORE.
    assert.equal((mechanics.match(/class="status complete"/g) || []).length, 1);
    await fs.writeFile(curriculumFile, originalCurriculum);
    // Appending a field/Chapter/CORE requires no material directory or test changes.
    let curriculum = await fs.readFile(curriculumFile, 'utf8');
    curriculum = curriculum.replace("description: '波の性質・音・光' }", "description: '波の性質・音・光' },\n  { slug: 'thermal', name: '熱', en: 'Thermal Physics', description: '熱とエネルギー' }");
    curriculum = curriculum.replace('\n];\n\nexport const chapters', ",\n  ['thermal', 17, '熱と温度', ['17-1 温度と熱']]\n];\n\nexport const chapters");
    await fs.writeFile(curriculumFile, curriculum);
    execFileSync(process.execPath, [path.join(temp, 'scripts/update-snippets.mjs')], { cwd: temp });
    execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp });
    await fs.access(path.join(out, 'thermal/chapter-17/core-01/index.html'));
    execFileSync(process.execPath, ['--test', path.join(temp, 'test/site.test.mjs')], { cwd: temp, stdio: 'pipe' });
    // An unknown category must identify its Markdown file instead of silently disappearing.
    await fs.writeFile(path.join(temp, 'logs/2026/12/01/20261201.md'), '---\ncategory: 誤入力\n---\n');
    assert.throws(() => execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp, stdio: 'pipe' }), error => /20261201\.md.*目次にありません/.test(error.stderr.toString()));
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});
