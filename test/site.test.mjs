import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { loadLogs } from '../scripts/load-logs.cjs';
import { resolveCategory } from '../scripts/study-log.mjs';
import { fields, chapters } from '../data/curriculum.mjs';
import { coreStatus, discoverUnits, readUnit, renderUnitArticle } from '../scripts/build.mjs';

const out = path.resolve('dist');
const contentRoot = path.resolve('content');
const logs = loadLogs(path.resolve('logs'));
const logUrls = logs.flatMap(log => [`daily/${log.dateKey}/`, ...(log.categories.length > 1 ? log.categories.map((_, i) => `daily/${log.dateKey}/category-${i + 1}/`) : [])]);
const cores = chapters.flatMap(chapter => chapter.cores.map(core => ({ ...core, chapter })));

test('curriculum preserves the original categories, 16 chapters, and 78 CORE shelves', () => {
  assert.deepEqual(fields.slice(0, 2).map(field => [field.slug, field.name]), [['mechanics', '力学'], ['waves', '波動']]);
  assert.ok(chapters.length >= 16);
  assert.ok(cores.length >= 78);
  assert.ok(cores.filter(core => core.chapter.field.slug === 'mechanics').length >= 43);
  assert.ok(cores.filter(core => core.chapter.field.slug === 'waves').length >= 35);
  assert.equal(chapters[0].name, '変位と速度と加速度');
  assert.equal(chapters[0].cores[0].name, '1-1 変位、速度、加速度とは？');
  assert.equal(chapters.find(ch => ch.number === 16).cores[7].name, '16-8 くさび形の干渉');
});

test('every CORE page exists even without a material directory', async () => {
  for (const core of cores) {
    const stats = await fs.stat(path.join(out, core.url, 'index.html'));
    assert.equal(stats.isFile(), true, core.url);
  }
});

test('empty CORE shelves build without being mistaken for UNIT content', async () => {
  for (const core of cores) {
    const units = await discoverUnits(path.join(contentRoot, core.url), core.url);
    if (units.length > 0) continue;
    const html = await fs.readFile(path.join(out, core.url, 'index.html'), 'utf8');
    if (core.publicProblems === 'none') {
      assert.match(html, /<span class="problem-status">公開用オリジナル問題なし<\/span>/);
      assert.doesNotMatch(html, /公開用の問題はまだありません。/);
    } else {
      assert.match(html, /公開用の問題はまだありません。/);
    }
    assert.doesNotMatch(html, /id="question"|QUESTION<\/span>|UNIT 01/);
  }
});

test('CORE completion and public-problem policy remain distinct', async () => {
  assert.equal(chapters[0].cores[0].publicProblems, 'none');
  for (const field of fields) {
    const fieldCores = cores.filter(c => c.chapter.field.slug === field.slug);
    const html = await fs.readFile(path.join(out, field.slug, 'index.html'), 'utf8');
    assert.ok(html.includes(`<span class="progress">${fieldCores.filter(c => c.completed === true).length} / ${fieldCores.length} CORE 学習済み</span>`));
    for (const core of fieldCores) {
      const studied = logs.some(log => log.categories.some(item => resolveCategory(item.category, cores)?.url === core.url));
      const status = coreStatus({ ...core, logs: studied ? [{}] : [] });
      assert.ok(html.includes(`<span>${core.name}</span><span class="status ${status === '学習済み' ? 'complete' : ''}">${status}</span>`));
    }
  }
});

test('only explicit CORE completion counts; material presence never changes learning status', () => {
  assert.equal(coreStatus({ completed: true, units: [], logs: [] }), '学習済み');
  assert.equal(coreStatus({ completed: true, units: [{}], logs: [{}] }), '学習済み');
  assert.equal(coreStatus({ completed: false, units: [{}], logs: [] }), '未学習');
  assert.equal(coreStatus({ units: [{}] }), '未学習');
  assert.equal(coreStatus({ logs: [{}] }), '学習中');
  assert.equal(coreStatus({ logs: [{}, {}] }), '学習中');
  assert.equal(coreStatus({}), '未学習');
});

test('UNIT discovery ignores .gitkeep and uses numeric natural order', async () => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-units-'));
  try {
    for (const name of ['unit-10', 'unit-2', 'unit-09', 'draft']) await fs.mkdir(path.join(temporary, name));
    await fs.writeFile(path.join(temporary, '.gitkeep'), '');
    await fs.writeFile(path.join(temporary, 'unit-03'), 'not a directory');
    const units = await discoverUnits(temporary, 'mechanics/chapter-01/core-01/');
    assert.deepEqual(units.map(unit => unit.name), ['unit-2', 'unit-09', 'unit-10']);
    assert.deepEqual(units.map(unit => unit.number), [2, 9, 10]);
    assert.equal(units[2].url, 'mechanics/chapter-01/core-01/unit-10/');
  } finally {
    assert.equal(path.dirname(temporary), path.resolve(os.tmpdir()));
    await fs.rm(temporary, { recursive: true });
  }
});

test('partial UNIT data is safe and only WebP LOG images are naturally ordered', async () => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-unit-'));
  try {
    await fs.writeFile(path.join(temporary, 'question.md'), '# Question');
    let content = await readUnit(temporary);
    assert.equal(content.status, '教材準備中');
    assert.equal(content.answer, '');
    assert.deepEqual(content.images, []);

    await fs.mkdir(path.join(temporary, 'log'));
    for (const name of [
      'log-10.webp',
      'log-02.webp',
      'log-01.webp',
      'log-03.png',
      'log-04.jpg',
      'log-05.jpeg',
      '.gitkeep',
      'other.webp'
    ]) {
      await fs.writeFile(path.join(temporary, 'log', name), '');
    }
    await fs.writeFile(path.join(temporary, 'answer.md'), '$E=mc^2$');
    await fs.writeFile(path.join(temporary, 'session.md'), '# Session');
    content = await readUnit(temporary);
    assert.equal(content.status, '教材あり');
    assert.deepEqual(content.images, ['log-01.webp', 'log-02.webp', 'log-10.webp']);
  } finally {
    assert.equal(path.dirname(temporary), path.resolve(os.tmpdir()));
    await fs.rm(temporary, { recursive: true });
  }
});

test('UNIT article always preserves QUESTION → ANSWER → LOG → SESSION', () => {
  const html = renderUnitArticle(
    { name: '1-1 変位、速度、加速度とは？' },
    { number: 1 },
    { question: '# Question', answer: '$E=mc^2$', notes: '', images: [], session: '' }
  );
  assert.ok(html.indexOf('id="question"') < html.indexOf('id="answer"'));
  assert.ok(html.indexOf('id="answer"') < html.indexOf('id="log"'));
  assert.ok(html.indexOf('id="log"') < html.indexOf('id="session"'));
  assert.match(html, /01 <span>QUESTION<\/span>/);
  assert.match(html, /02 <span>ANSWER<\/span>/);
  assert.match(html, /03 <span>LOG<\/span>/);
  assert.match(html, /04 <span>SESSION<\/span>/);
  assert.match(html, /class="katex"/);
  assert.match(html, /準備中/);
});

test('top page and navigation expose the study log and curriculum', async () => {
  const home = await fs.readFile(path.join(out, 'study-log.html'), 'utf8');
  assert.ok(home.includes(`aria-label="${fields.length}つの学習分野"`));
  assert.match(home, /href="\.\/mechanics\/"/);
  assert.match(home, /href="\.\/waves\/"/);

  assert.match(home, /<h1>物理学習記録<\/h1>/);
  assert.match(home, /64歳から物理を学んでいます。/);
  assert.match(home, /最新の学習記録/);
  assert.match(home, /年月別アーカイブ/);
  assert.match(home, /分野別学習記録/);
  assert.doesNotMatch(home, /以前の学習記録|id="previous"/);
  assert.doesNotMatch(home, /クーモと学ぶ|class="current"/);

  const mechanics = await fs.readFile(path.join(out, 'mechanics', 'index.html'), 'utf8');
  assert.match(mechanics, /<nav aria-label="メイン">/);
  assert.match(mechanics, />波動<\/a>/);
});

test('every internal link and asset resolves at root and under a Pages prefix', async () => {
  const htmlFiles = (await fs.readdir(out, { recursive: true })).filter(file => file.endsWith('.html'));
  for (const prefix of ['/', '/physics-study-log/']) {
    for (const file of htmlFiles) {
      const html = await fs.readFile(path.join(out, file), 'utf8');
      const page = new URL(prefix + file.replaceAll(path.sep, '/'), 'https://example.test');
      for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (value.startsWith('#') || /^(https?:|data:|mailto:)/.test(value)) continue;
        const url = new URL(value, page);
        assert.ok(url.pathname.startsWith(prefix));
        let target = path.join(out, decodeURIComponent(url.pathname.slice(prefix.length)));
        if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
        await assert.doesNotReject(fs.access(target), `${file}: ${value}`);
      }
    }
  }
});

test('shared design hooks, analytics, and brand remain on every generated page', async () => {
  const htmlFiles = (await fs.readdir(out, { recursive: true })).filter(file => file.endsWith('.html'));
  const unitCount = (await Promise.all(cores.map(core => discoverUnits(path.join(contentRoot, core.url), core.url))))
    .reduce((total, units) => total + units.length, 0);
  assert.equal(htmlFiles.length, 2 + fields.length + chapters.length + cores.length + unitCount + logUrls.length);
  for (const file of htmlFiles) {
    const html = await fs.readFile(path.join(out, file), 'utf8');
    assert.equal((html.match(/googletagmanager\.com\/gtag\/js\?id=G-JQXS3747F9/g) || []).length, 1, file);
    assert.equal((html.match(/<a class="brand" href="https:\/\/sakurak02\.github\.io\/some-clouds\/">/g) || []).length, 1, file);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  }
  const css = await fs.readFile(path.join(out, 'assets', 'style.css'), 'utf8');
  assert.match(css, /@media\(max-width:680px\)/);
});

test('sitemap contains the public hierarchy and discovered UNIT pages', async () => {
  const sitemap = await fs.readFile(path.join(out, 'sitemap.xml'), 'utf8');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const unitUrls = (await Promise.all(cores.map(core => discoverUnits(path.join(contentRoot, core.url), core.url))))
    .flat()
    .map(unit => unit.url);
  const expected = [
    'https://sakurak02.github.io/physics-study-log/',
    'https://sakurak02.github.io/physics-study-log/study-log.html',
    ...fields.map(field => `https://sakurak02.github.io/physics-study-log/${field.slug}/`),
    ...chapters.map(chapter => `https://sakurak02.github.io/physics-study-log/${chapter.url}`),
    ...cores.map(core => `https://sakurak02.github.io/physics-study-log/${core.url}`),
    ...unitUrls.map(url => `https://sakurak02.github.io/physics-study-log/${url}`),
    ...logUrls.map(url => `https://sakurak02.github.io/physics-study-log/${url}`)
  ];
  assert.deepEqual(locations, expected);
  assert.equal(new Set(locations).size, expected.length);
});


test('physics entrance preserves the banner and routes learning to the unchanged study log', async () => {
  const home = await fs.readFile(path.join(out, 'index.html'), 'utf8');
  assert.match(home, /<title>いちから物理/);
  assert.match(home, /src="\.\/assets\/physics-banner.png"/);
  assert.match(home, /href="\.\/study-log.html"/);
  assert.match(home, /aria-disabled="true"/);
  assert.match(home, /<h2>Shop<\/h2><p>準備中<\/p>/);
  assert.match(home, /location.replace\('\.\/study-log.html' \+ location.hash\)/);
  assert.doesNotMatch(home, /href="\.\/shop/);
});
