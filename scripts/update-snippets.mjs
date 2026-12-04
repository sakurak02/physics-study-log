import fs from 'node:fs/promises';
import { categoryOptions } from './study-log.mjs';
const choice = ['未分類', ...categoryOptions.map(item => item.label), '総合演習'].map(s => s.replaceAll('\\', '\\\\').replaceAll(',', '\\,').replaceAll('|', '\\|')).join(',');
const snippets = {
  '物理学習記録｜1分野': { scope: 'markdown', prefix: ['physicslog', 'mathlog'], body: ['---', 'category: 未分類', '---', '', '$0'], description: '全写真を同じCOREに登録' },
  '物理学習記録｜複数分野': { scope: 'markdown', prefix: ['physicslog', 'mathlog'], body: ['---', 'categories:', '  - ${1:category: 未分類}', '    images: [${2}]', '  - ${3:category: 未分類}', '    images: [${4}]', '---', '', '$0'], description: '単元ごとに写真番号を指定' },
  'カテゴリ選択': { scope: 'markdown', prefix: 'physicscategory', body: [`category: \${1|${choice}|}`], description: '物理のCOREを選択（数学と同じショートカットに対応）' },
  '物理学習記録｜任意項目': { scope: 'markdown', prefix: 'physicsdetails', body: ['教材: ${1}', '範囲: ${2}', '問題数: ${3}', '用紙: ${4}', '苦戦度: ${5}', '喜び度: ${6}'], description: '必要な項目だけ追加' }
};
await fs.mkdir(new URL('../.vscode/', import.meta.url), { recursive: true });
await fs.writeFile(new URL('../.vscode/physics-log.code-snippets', import.meta.url), JSON.stringify(snippets, null, 2) + '\n');
