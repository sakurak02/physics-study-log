import fs from 'node:fs/promises';
import { categoryOptions } from './study-log.mjs';
const choice = ['未分類', ...categoryOptions.map(item => item.label), '総合演習'].map(s => s.replaceAll('\\', '\\\\').replaceAll(',', '\\,').replaceAll('|', '\\|')).join(',');
const snippets = {
  '物理学習記録｜1分野': { scope: 'markdown', prefix: ['mathlog', 'physicslog'], body: ['---', 'category: 未分類', '---', '', '$0'], description: 'mathlogで呼び出す共通形式。全写真を同じCOREに登録' },
  '物理学習記録｜複数分野': { scope: 'markdown', prefix: ['mathlog', 'physicslog'], body: ['---', 'categories:', '  - ${1:category: 未分類}', '    images: [${2}]', '  - ${3:category: 未分類}', '    images: [${4}]', '---', '', '$0'], description: 'mathlogで呼び出す共通形式。単元ごとに写真番号を指定' },
  'カテゴリ選択': { scope: 'markdown', prefix: 'physicscategory', body: [`category: \${1|${choice}|}`], description: '物理のCOREを選択（数学と同じショートカットに対応）' },
  '物理学習記録｜任意項目': { scope: 'markdown', prefix: 'physicsdetails', body: ['教材: ${1}', '範囲: ${2}', '問題数: ${3}', '用紙: ${4}', '苦戦度: ${5}', '喜び度: ${6}'], description: '必要な項目だけ追加' }
};
await fs.mkdir(new URL('../.vscode/', import.meta.url), { recursive: true });
await fs.writeFile(new URL('../.vscode/physics-log.code-snippets', import.meta.url), JSON.stringify(snippets, null, 2) + '\n');

// Keep a copyable category list in sync with the curriculum and editor choices.
const groups = Map.groupBy(categoryOptions, item => item.label.split('｜').slice(0, 2).join('｜'));
const categoryDocument = '# 指定できるカテゴリー\n\n`data/curriculum.mjs` から `node scripts/update-snippets.mjs`（または `npm run build`）で自動生成します。このファイルは直接編集せず、使う行のバッククォート内を `category:` の右にコピーしてください。\n\n' +
  [...groups].map(([chapter, items]) => `## ${chapter}\n\n${items.map(item => `- \`${item.label}\``).join('\n')}\n`).join('\n') +
  `\n## COREを指定しないカテゴリー\n\n- \`未分類\`\n- \`総合演習\`\n\n全${categoryOptions.length} COREと上記2種類（目次の追加時は自動で増えます）。未分類・総合演習は特定COREの学習状況を変えません。\n`;
await fs.writeFile(new URL('../data/categories.md', import.meta.url), categoryDocument);


// Built-in process tasks need no marketplace extension or shell-specific quoting.
const tasks = {
  version: '2.0.0',
  tasks: [
    ['物理学習記録: COREを学習済みにする', 'true'],
    ['物理学習記録: COREの学習済みを解除する', 'false']
  ].map(([label, completed]) => ({
    label,
    type: 'process',
    command: '${execPath}',
    args: ['${workspaceFolder}/scripts/set-core-completion.mjs', '${input:physicsCore}', completed],
    options: { cwd: '${workspaceFolder}', env: { ELECTRON_RUN_AS_NODE: '1' } },
    problemMatcher: [],
    runOptions: { instanceLimit: 1, reevaluateOnRerun: true },
    presentation: { reveal: 'always', panel: 'shared', clear: true, showReuseMessage: false }
  })),
  inputs: [{
    id: 'physicsCore',
    type: 'pickString',
    description: '学習状況を変更するCOREを選んでください（名前・分野・Chapterで検索できます）',
    options: categoryOptions.map(item => ({ label: item.label, value: item.url }))
  }]
};
await fs.writeFile(new URL('../.vscode/tasks.json', import.meta.url), JSON.stringify(tasks, null, 2) + '\n');
