import fs from 'node:fs/promises';
import { chapters } from '../data/curriculum.mjs';

// A process task passes arguments directly, without shell interpolation.
const [coreUrl, choice, ...extra] = process.argv.slice(2);
const core = chapters.flatMap(chapter => chapter.cores.map(core => ({ ...core, chapter })))
  .find(core => core.url === coreUrl);
if (!core || !['true', 'false'].includes(choice) || extra.length) {
  console.error('COREと操作を選択してください。使い方: node scripts/set-core-completion.mjs <COREのURL> <true|false>');
  process.exitCode = 1;
} else {
  const file = new URL('../data/core-completion.json', import.meta.url);
  const previous = await fs.readFile(file, 'utf8');
  const state = JSON.parse(previous);
  state[core.url] = choice === 'true';
  const ordered = Object.fromEntries(Object.entries(state).sort(([a], [b]) => a.localeCompare(b)));
  const next = JSON.stringify(ordered, null, 2) + '\n';
  // Do not touch the file for an identical choice; never write partially formatted JSON.
  if (previous !== next) {
    const temporary = new URL(`../data/.core-completion-${process.pid}.tmp`, import.meta.url);
    try {
      await fs.writeFile(temporary, next, { flag: 'wx' });
      // Refuse to overwrite a change saved by another process while this task was running.
      if (await fs.readFile(file, 'utf8') !== previous) throw new Error('完了状態が別の操作で変更されました。もう一度タスクを実行してください。');
      await fs.rename(temporary, file);
    } finally {
      await fs.rm(temporary, { force: true });
    }
  }
  const label = `${core.chapter.field.name}｜Chapter ${core.chapter.number}｜${core.name}`;
  console.log(`${label}: ${choice === 'true' ? '学習済みにしました。' : '学習済みを解除しました。記録があれば「学習中」、なければ「未学習」に戻ります。'}`);
  console.log('保存先: data/core-completion.json（公開するときは、このファイルをCommit・Pushの対象に含めてください）');
  console.log('サイト表示は次のビルドで更新されます。ローカル確認: npm run build');
}
