import fs from 'node:fs/promises';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import katex from 'katex';
import { loadLogs } from './load-logs.cjs';
import { resolveCategory, logSections, buildLogPages } from './study-log.mjs';
import { fields, chapters, pad } from '../data/curriculum.mjs';
import { physicsLanding } from './landing-page.mjs';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'dist');
const siteUrl = 'https://sakurak02.github.io/physics-study-log/';
const md = new MarkdownIt({ html: false, linkify: false });

md.block.ruler.before('heading', 'math_block', (state, start, end, silent) => {
  const line = number => state.src.slice(state.bMarks[number] + state.tShift[number], state.eMarks[number]).trim();
  if (!line(start).startsWith('$$')) return false;
  let content = line(start).slice(2);
  let next = start + 1;
  if (content.endsWith('$$')) content = content.slice(0, -2);
  else {
    let closed = false;
    while (next < end) {
      const value = line(next++);
      if (value.endsWith('$$')) {
        content += `\n${value.slice(0, -2)}`;
        closed = true;
        break;
      }
      content += `\n${value}`;
    }
    if (!closed) return false;
  }
  if (silent) return true;
  const token = state.push('math', '', 0);
  token.content = content;
  token.meta = { display: true };
  token.map = [start, next];
  state.line = next;
  return true;
}, { alt: ['paragraph', 'reference', 'blockquote', 'list'] });

md.inline.ruler.before('escape', 'math', (state, silent) => {
  if (state.src[state.pos] !== '$') return false;
  const display = state.src.startsWith('$$', state.pos);
  const delimiter = display ? '$$' : '$';
  let end = state.pos + delimiter.length;
  while ((end = state.src.indexOf(delimiter, end)) !== -1 && state.src[end - 1] === '\\') end += delimiter.length;
  if (end === -1) return false;
  if (!silent) {
    const token = state.push('math', '', 0);
    token.content = state.src.slice(state.pos + delimiter.length, end);
    token.meta = { display };
  }
  state.pos = end + delimiter.length;
  return true;
});

md.renderer.rules.math = (tokens, index) => katex.renderToString(tokens[index].content, {
  displayMode: tokens[index].meta.display,
  throwOnError: true,
  output: 'htmlAndMathml'
});

const esc = value => md.utils.escapeHtml(String(value));

async function optional(file) {
  try {
    return (await fs.readFile(file, 'utf8')).trim();
  } catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  }
}

export async function discoverUnits(directory, coreUrl = '') {
  let entries = [];
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  return entries
    .filter(entry => entry.isDirectory() && /^unit-(\d+)$/.test(entry.name))
    .map(entry => ({
      name: entry.name,
      number: Number(entry.name.match(/^unit-(\d+)$/)[1]),
      directory: path.join(directory, entry.name),
      url: `${coreUrl}${entry.name}/`
    }))
    .filter(unit => unit.number > 0)
    .sort((left, right) => left.number - right.number || left.name.localeCompare(right.name));
}

export async function readUnit(directory) {
  const question = await optional(path.join(directory, 'question.md'));
  const answer = await optional(path.join(directory, 'answer.md'));
  const session = await optional(path.join(directory, 'session.md'));
  const notes = await optional(path.join(directory, 'log', 'index.md'));
  let images = [];
  try {
    images = (await fs.readdir(path.join(directory, 'log')))
      .filter(file => /^log-\d+\.webp$/i.test(file))
      .sort((left, right) => Number(left.match(/\d+/)[0]) - Number(right.match(/\d+/)[0]));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const status = question && answer && session ? '教材あり' : '教材準備中';
  return { question, answer, session, notes, images, status };
}

const cores = chapters.flatMap(chapter => chapter.cores.map(core => ({ ...core, chapter, units: [] })));
const cloud = '<svg viewBox="0 0 64 44" fill="none" aria-hidden="true"><path d="M17 36C1 37 2 15 17 16C16 0 43 0 45 16C62 12 67 36 49 36Z" stroke="currentColor" stroke-width="3"/></svg>';
const statusMarkup = value => `<span class="status ${value === '学習済み' ? 'complete' : ''}">${value}</span>`;
export const coreStatus = core => core.completed === true ? '学習済み' : core.logs?.length > 0 ? '学習中' : '未学習';
const coreStatusMarkup = core => `<span class="core-statuses">${statusMarkup(coreStatus(core))}${core.publicProblems === 'none' ? '<span class="problem-status">公開用オリジナル問題なし</span>' : ''}</span>`;
const isCoreComplete = core => core.completed === true;

export function renderUnitArticle(core, unit, content) {
  const empty = '<p class="empty">準備中 — 記録はこれから。</p>';
  const answer = content.answer
    ? `<details class="answer-details"><summary>ANSWERを開く</summary><div class="prose">${md.render(content.answer)}</div></details>`
    : empty;
  const logs = `${content.images.map((file, index) => `<figure><a href="log/${file}" aria-label="学習ノート ${index + 1}を原寸で開く"><img src="log/${file}" alt="${esc(core.name)} UNIT ${pad(unit.number)}の手書き学習ノート ${index + 1}" loading="lazy"></a><figcaption>LOG ${pad(index + 1)} · 画像を選ぶと原寸で表示</figcaption></figure>`).join('')}${content.notes ? `<div class="prose">${md.render(content.notes)}</div>` : ''}`;
  return `<nav class="section-nav" aria-label="ページ内"><a href="#question">QUESTION</a><a href="#answer">ANSWER</a><a href="#log">LOG</a><a href="#session">SESSION</a></nav><article class="entry"><section id="question"><h2 class="section-title">01 <span>QUESTION</span><small>オリジナル問題</small></h2><div class="prose">${content.question ? md.render(content.question) : empty}</div></section><section id="answer"><h2 class="section-title">02 <span>ANSWER</span><small>解答・解説</small></h2>${answer}</section><section id="log"><h2 class="section-title">03 <span>LOG</span><small>解いた記録・気づき</small></h2>${logs || empty}</section><section id="session"><h2 class="section-title">04 <span>SESSION</span><small>クーモと振り返る</small></h2><div class="prose">${content.session ? md.render(content.session) : empty}</div></section></article>`;
}

async function build() {
  if (out !== path.join(root, 'dist')) throw new Error('Unexpected output directory');
  await fs.rm(out, { recursive: true, force: true });
  await fs.mkdir(out, { recursive: true });
  await fs.cp(path.join(root, 'public'), out, { recursive: true });
  await fs.mkdir(path.join(out, 'assets/katex'), { recursive: true });
  await fs.copyFile(path.join(root, 'node_modules/katex/dist/katex.min.css'), path.join(out, 'assets/katex/katex.min.css'));
  await fs.cp(path.join(root, 'node_modules/katex/dist/fonts'), path.join(out, 'assets/katex/fonts'), { recursive: true });

  for (const core of cores) {
    const directory = path.join(root, 'content', core.url);
    core.units = await discoverUnits(directory, core.url);
    for (const unit of core.units) unit.content = await readUnit(unit.directory);
  }

  const logs = loadLogs(path.join(root, 'logs'));
  for (const core of cores) core.logs = [];
  for (const log of logs) for (const assignment of log.categories) {
    let core;
    try { core = resolveCategory(assignment.category, cores); }
    catch (error) { throw new Error(`${path.join(log.sourceDir, `${log.dateKey}.md`)}: ${error.message}`, { cause: error }); }
    if (core) core.logs.push({ log, assignment });
  }

  function layout(url, title, body, social = null) {
    const base = '../'.repeat(url.split('/').filter(Boolean).length) || './';
    const rendered = body.replaceAll('href="@/', `href="${base}`).replaceAll('src="@/', `src="${base}`);
    const documentTitle = `${title}｜物理学習記録`;
    const socialMeta = social ? `<meta property="og:title" content="${esc(documentTitle)}"><meta property="og:description" content="${esc(social.description)}"><meta property="og:type" content="article"><meta property="og:url" content="${siteUrl}${url}">${social.image ? `<meta property="og:image" content="${social.image}">` : ''}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(documentTitle)}"><meta name="twitter:description" content="${esc(social.description)}">${social.image ? `<meta name="twitter:image" content="${social.image}">` : ''}` : '';
    return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(documentTitle)}</title><meta name="description" content="64歳から物理を学んでいます。">${socialMeta}<script async src="https://www.googletagmanager.com/gtag/js?id=G-JQXS3747F9"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-JQXS3747F9');</script><link rel="icon" href="${base}assets/cloud.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}assets/style.css"><link rel="stylesheet" href="${base}assets/katex/katex.min.css"></head><body id="top"><a class="skip" href="#main">本文へ</a><header><a class="brand" href="https://sakurak02.github.io/some-clouds/">${cloud}<span>some clouds<small>学びながら、世界を少しずつ。</small></span></a>${url === '' ? '' : `<nav aria-label="メイン"><a href="${base}">物理学習記録</a>${fields.map(field => `<a href="${base}${field.slug}/">${field.name}</a>`).join('')}</nav>`}</header><main id="main">${rendered}</main><footer><span>© some clouds</span><a href="#top">↑ Top</a></footer></body></html>`;
  }

  async function page(url, title, body, social = null) {
    const directory = path.join(out, url);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, 'index.html'), layout(url, title, body, social));
  }

  const crumb = parts => `<nav class="breadcrumbs" aria-label="パンくず"><a href="@/">物理学習記録</a>${parts.map(([name, url]) => ` <span>/</span> ${url ? `<a href="@/${url}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`}`).join('')}</nav>`;
  const progress = field => {
    const list = cores.filter(core => core.chapter.field.slug === field.slug);
    return `${list.filter(isCoreComplete).length} / ${list.length}`;
  };
  const allUnits = cores.flatMap(core => core.units.map(unit => ({ ...unit, core })));
  const logUrls = await buildLogPages({ logs, page, md, esc, root, out, cores });
  await page('', 'Physics Study Log', `<section class="log-hero"><div><p class="eyebrow">Physics Study Log</p><h1>物理学習記録</h1><p>64歳から物理を学んでいます。</p></div><img src="@/assets/kumo-teacher.png" alt="学びの案内役クーモ" width="1280" height="1280"></section>${logSections(logs, esc)}<section id="fields"><h2>分野別学習記録</h2><div class="fields" aria-label="${fields.length}つの学習分野">${fields.map(field => `<a class="field" href="@/${field.slug}/"><h3>${esc(field.name)}</h3><span class="english">${esc(field.en)}</span><p>${esc(field.description)}</p><span class="progress">${progress(field)} CORE 学習済み</span></a>`).join('')}</div>${fields.map(field => `<details class="field-index"><summary>${esc(field.name)}の目次</summary>${chapters.filter(ch => ch.field.slug === field.slug).map(ch => `<section><h3><a href="@/${ch.url}">Chapter ${ch.number} ${esc(ch.name)}</a></h3><ul>${cores.filter(c => c.chapter.url === ch.url).map(c => `<li><a href="@/${c.url}">${esc(c.name)}</a> <small>${coreStatus(c)}・記録 ${c.logs.length}件・教材 ${c.units.length}件</small></li>`).join('')}</ul></section>`).join('')}</details>`).join('')}</section><aside class="log-about"><img src="@/assets/kumo-reading.png" alt="本を読むクーモ" width="1280" height="1280"><p>学習ノートの写真と短いコメントを、日々少しずつ残しています。<br>クーモと一緒に、今日も学んでいきます。</p></aside>`);

  await fs.copyFile(path.join(out, 'index.html'), path.join(out, 'study-log.html'));
  await fs.writeFile(path.join(out, 'index.html'), physicsLanding());

  const coreRows = list => `<ul class="core-list">${list.map(core => `<li><a href="@/${core.url}"><span class="core-number">CORE ${pad(core.number)}</span><span>${esc(core.name)}</span>${statusMarkup(coreStatus(core))}<span aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
  const unitRows = core => core.units.length
    ? `<ul class="core-list">${core.units.map(unit => `<li><a href="@/${unit.url}"><span class="core-number">UNIT ${pad(unit.number)}</span><span>オリジナル問題 ${pad(unit.number)}</span>${statusMarkup(unit.content.status)}<span aria-hidden="true">→</span></a></li>`).join('')}</ul>`
    : '<p class="empty">公開用の問題はまだありません。</p>';

  for (const field of fields) {
    const list = chapters.filter(chapter => chapter.field.slug === field.slug);
    await page(`${field.slug}/`, field.name, `${crumb([[field.name]])}<div class="page-heading"><p class="eyebrow">${field.en}</p><h1>${field.name}</h1><p>${field.description}</p><span class="progress">${progress(field)} CORE 学習済み</span></div>${list.map(chapter => `<section class="chapter-block"><h2><a href="@/${chapter.url}"><small>Chapter ${chapter.number}</small>${chapter.name}<span aria-hidden="true">→</span></a></h2>${coreRows(cores.filter(core => core.chapter.number === chapter.number))}</section>`).join('')}`);
  }

  for (const chapter of chapters) {
    await page(chapter.url, chapter.name, `${crumb([[chapter.field.name, `${chapter.field.slug}/`], [`Chapter ${chapter.number}`]])}<div class="page-heading"><p class="eyebrow">Chapter ${chapter.number}</p><h1>${chapter.name}</h1><p>CORE｜教材テーマ</p></div>${coreRows(cores.filter(core => core.chapter.number === chapter.number))}`);
  }

  for (const [index, core] of cores.entries()) {
    const chapter = core.chapter;
    const problemSection = core.publicProblems === 'none' ? '' : `<section class="chapter-block"><h2>公開用オリジナル問題</h2>${unitRows(core)}</section>`;
    await page(core.url, core.name, `${crumb([[chapter.field.name, `${chapter.field.slug}/`], [`Chapter ${chapter.number}`, chapter.url], [core.name]])}<div class="page-heading"><p class="eyebrow">Chapter ${chapter.number}｜${chapter.name}</p><h1><small>CORE ${pad(core.number)}</small>${esc(core.name)}</h1>${coreStatusMarkup(core)}</div><section class="chapter-block"><h2>学習記録</h2>${core.logs.length ? `<ul class="log-list">${[...core.logs].reverse().map(({log, assignment}) => `<li><a href="@/daily/${log.dateKey}/${log.categories.length > 1 ? `category-${log.categories.indexOf(assignment) + 1}/` : ''}">${log.date} · 写真 ${assignment.images.length}枚</a></li>`).join('')}</ul>` : '<p class="empty">学習記録はこれから。</p>'}</section>${problemSection}<nav class="next-prev" aria-label="前後のCORE">${index > 0 ? `<a href="@/${cores[index - 1].url}">← ${esc(cores[index - 1].name)}</a>` : '<span></span>'}${index < cores.length - 1 ? `<a href="@/${cores[index + 1].url}">${esc(cores[index + 1].name)} →</a>` : ''}</nav>`);

    for (const [unitIndex, unit] of core.units.entries()) {
      const destination = path.join(out, unit.url, 'log');
      await fs.mkdir(destination, { recursive: true });
      for (const image of unit.content.images) await fs.copyFile(path.join(unit.directory, 'log', image), path.join(destination, image));
      const socialImage = unit.content.images.includes('log-01.webp') ? `${siteUrl}${unit.url}log/log-01.webp` : '';
      const description = `${core.name} UNIT ${pad(unit.number)} — 64歳から物理を学んでいます。`;
      await page(unit.url, `${core.name}｜UNIT ${pad(unit.number)}`, `${crumb([[chapter.field.name, `${chapter.field.slug}/`], [`Chapter ${chapter.number}`, chapter.url], [core.name, core.url], [`UNIT ${pad(unit.number)}`]])}<div class="page-heading"><p class="eyebrow">${esc(core.name)}</p><h1><small>UNIT ${pad(unit.number)}</small>オリジナル問題 ${pad(unit.number)}</h1>${statusMarkup(unit.content.status)}</div>${renderUnitArticle(core, unit, unit.content)}<nav class="next-prev" aria-label="前後のUNIT">${unitIndex > 0 ? `<a href="@/${core.units[unitIndex - 1].url}">← UNIT ${pad(core.units[unitIndex - 1].number)}</a>` : '<span></span>'}${unitIndex < core.units.length - 1 ? `<a href="@/${core.units[unitIndex + 1].url}">UNIT ${pad(core.units[unitIndex + 1].number)} →</a>` : ''}</nav>`, { description, image: socialImage });
    }
  }

  const sitemapPaths = ['', 'study-log.html', ...fields.map(field => `${field.slug}/`), ...chapters.map(chapter => chapter.url), ...cores.map(core => core.url), ...allUnits.map(unit => unit.url), ...logUrls];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths.map(url => `  <url><loc>${siteUrl}${url}</loc></url>`).join('\n')}\n</urlset>\n`;
  await fs.writeFile(path.join(out, 'sitemap.xml'), sitemap);
  await fs.writeFile(path.join(out, '.nojekyll'), '');
  console.log(`Built ${fields.length} fields, ${chapters.length} chapters, ${cores.length} CORE pages, and ${allUnits.length} UNIT pages.`);
}

if (process.argv[1] && await fs.realpath(process.argv[1]) === path.join(import.meta.dirname, 'build.mjs')) await build();
