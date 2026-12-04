import fs from 'node:fs/promises';
import path from 'node:path';
import { chapters } from '../data/curriculum.mjs';

export const categoryOptions = chapters.flatMap(ch => ch.cores.map(core => ({
  label: `${ch.field.name}｜Chapter ${ch.number}｜${core.name}`, url: core.url
})));

export function resolveCategory(category, cores) {
  if (['未分類', '総合演習'].includes(category)) return null;
  const option = categoryOptions.find(item => item.label === category || item.url === category);
  const core = cores.find(item => item.url === option?.url || item.name === category);
  if (!core) throw new Error(`カテゴリー「${category}」が目次にありません。入力候補または data/curriculum.mjs を確認してください。`);
  return core;
}
const dailyUrl = log => `daily/${log.dateKey}/`;
const viewUrl = (log, index) => dailyUrl(log) + (log.categories.length > 1 ? `category-${index + 1}/` : '');
const excerpt = (log, esc) => esc(log.markdown.replace(/^#+\s+.*$/gm, '').replace(/[*_`\[\]]/g, '').trim().slice(0, 100));
const rows = (logs, esc) => `<ul class="log-list">${logs.map(log => `<li><a href="@/${dailyUrl(log)}"><time datetime="${log.date}">${log.date}</time> ${esc(log.category)}</a><p>${excerpt(log, esc)}</p></li>`).join('')}</ul>`;

export function logSections(logs, cores, units, esc) {
  const sorted = [...logs].reverse();
  const months = Map.groupBy(sorted, log => log.date.slice(0, 7));
  const special = ['未分類', '総合演習'].map(category => {
    const entries = sorted.filter(log => log.categories.some(item => item.category === category));
    return entries.length ? `<details class="archive-month"><summary>${category}（${entries.length}件）</summary>${rows(entries, esc)}</details>` : '';
  }).join('');
  return `<section id="latest"><h2>最新の学習記録</h2>${sorted.length ? `<div class="log-grid">${sorted.slice(0, 20).map(log => `<a class="log-card" href="@/${dailyUrl(log)}">${log.coverImage ? `<img src="@/${dailyUrl(log)}images/${log.coverImage}" alt="${log.date}の学習ノート" loading="lazy">` : '<span class="no-photo">写真なし</span>'}<div><time datetime="${log.date}">${log.date}</time><p>${esc(log.category)}</p><p class="excerpt">${excerpt(log, esc)}</p><small>写真 ${log.images.length}枚</small></div></a>`).join('')}</div>` : '<p class="empty">日々の学習記録はこれから。これまでの記録は、下の「以前の学習記録」や分野別の目次からご覧いただけます。</p>'}</section><section id="archive"><h2>年月別アーカイブ</h2>${months.size ? [...months].map(([month, entries]) => `<details class="archive-month"><summary>${month.slice(0, 4)}年${Number(month.slice(5))}月（${entries.length}件）</summary>${rows(entries, esc)}</details>`).join('') : '<p class="empty">日付付きの学習記録を追加すると、ここに年月別で表示します。</p>'}${special}</section>${units.length ? `<section id="previous"><h2>以前の学習記録</h2><p>学習日の情報がない記録です。答案写真・問題・解答・SESSIONをそのまま残しています。</p><ul class="log-list">${units.map(unit => `<li><a href="@/${unit.url}">${esc(unit.core.name)} · UNIT ${unit.number}</a></li>`).join('')}</ul></section>` : ''}`;
}

export async function buildLogPages({ logs, page, md, esc, root, out, cores }) {
  const urls = [];
  for (const [index, log] of logs.entries()) {
    const url = dailyUrl(log);
    const destination = path.join(out, url, 'images');
    await fs.mkdir(destination, { recursive: true });
    for (const image of log.images) await fs.copyFile(path.join(log.sourceDir, image), path.join(destination, image));
    const render = (photos, category, filtered = false) => {
      const links = log.categories.map((assignment, i) => {
        const core = resolveCategory(assignment.category, cores);
        return `<li>${core ? `<a href="@/${core.url}">${esc(assignment.category)}</a>` : esc(assignment.category)}${log.categories.length > 1 ? ` · <a href="@/${viewUrl(log, i)}">この単元の写真</a>` : ''}</li>`;
      }).join('');
      const details = [['教材', log.material], ['範囲', log.scope], ['問題数', log.problemCount == null ? null : `${log.problemCount}問`], ['用紙枚数', log.paperCount == null ? null : `${log.paperCount}枚`], ['苦戦度', log.difficulty], ['喜び度', log.joy]].filter(([, value]) => value != null && value !== '');
      return `<nav class="breadcrumbs"><a href="@/">物理学習記録</a><span>/ ${log.date}</span></nav><div class="page-heading"><p class="eyebrow">Physics Study Log</p><h1>${log.date}</h1><p>${esc(category)}</p><ul>${links}</ul>${filtered ? `<a href="@/${url}">この日の全写真を見る</a>` : ''}</div><article class="entry daily-entry">${photos.length ? photos.map((photo, i) => `<figure><a href="@/${url}images/${photo}"><img src="@/${url}images/${photo}" alt="${log.date} ${esc(category)} 学習ノート ${i + 1}" loading="lazy"></a><figcaption>写真 ${i + 1} / ${photos.length}枚 · 画像を選ぶと原寸で表示</figcaption></figure>`).join('') : '<p class="empty">学習写真はありません。</p>'}${details.length ? `<dl class="study-details">${details.map(([key, value]) => `<dt>${key}</dt><dd>${esc(value)}</dd>`).join('')}</dl>` : ''}${log.markdown.trim() ? `<section class="prose"><h2>記録メモ</h2>${md.render(log.markdown.replace(/^##[ \t]+記録メモ[ \t]*\r?\n/m, ''))}</section>` : ''}</article><nav class="next-prev" aria-label="前後の学習記録">${index > 0 ? `<a href="@/${dailyUrl(logs[index - 1])}">${logs[index - 1].date}</a>` : '<span></span>'}${index < logs.length - 1 ? `<a href="@/${dailyUrl(logs[index + 1])}">${logs[index + 1].date}</a>` : ''}</nav>`;
    };
    await page(url, log.date, render(log.images, log.category));
    urls.push(url);
    if (log.categories.length > 1) for (const [i, assignment] of log.categories.entries()) {
      const categoryUrl = viewUrl(log, i);
      await page(categoryUrl, `${log.date} ${assignment.category}`, render(assignment.images, assignment.category, true));
      urls.push(categoryUrl);
    }
  }
  return urls;
}
