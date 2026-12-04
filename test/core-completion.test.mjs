import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { categoryOptions } from '../scripts/study-log.mjs';

const firstCore = 'mechanics/chapter-01/core-01/';
const studiedCore = 'mechanics/chapter-01/core-03/';
const waveCore = 'waves/chapter-11/core-01/';

test('palette tasks use all curriculum COREs, explicit actions, and the bundled runtime without a shell', async () => {
  const tasks = JSON.parse(await fs.readFile('.vscode/tasks.json', 'utf8'));
  assert.equal(tasks.version, '2.0.0');
  assert.equal(tasks.tasks.length, 2);
  for (const [index, task] of tasks.tasks.entries()) {
    assert.equal(task.type, 'process');
    assert.equal(task.command, '${execPath}');
    assert.equal(task.options.env.ELECTRON_RUN_AS_NODE, '1');
    assert.deepEqual(task.args, ['${workspaceFolder}/scripts/set-core-completion.mjs', '${input:physicsCore}', index === 0 ? 'true' : 'false']);
    assert.equal(task.runOptions.reevaluateOnRerun, true);
    assert.ok(!('runOn' in task.runOptions));
  }
  assert.deepEqual(tasks.inputs[0].options, categoryOptions.map(item => ({ label: item.label, value: item.url })));
  assert.equal(tasks.inputs[0].type, 'pickString');
});

test('palette action persists only selected CORE completion and rebuilds counts; undo retains notes and materials', async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'physics-completion-'));
  try {
    for (const name of ['scripts', 'data', 'content', 'public']) await fs.cp(path.resolve(name), path.join(temp, name), { recursive: true });
    await fs.writeFile(path.join(temp, 'package.json'), '{"type":"module"}');
    await fs.symlink(path.resolve('node_modules'), path.join(temp, 'node_modules'));
    await fs.writeFile(path.join(temp, 'data/core-completion.json'), '{}\n');
    const curriculumFile = path.join(temp, 'data/curriculum.mjs');
    const curriculum = (await fs.readFile(curriculumFile, 'utf8')).replace(/, completed: true/g, '');
    await fs.writeFile(curriculumFile, curriculum);
    const recordDir = path.join(temp, 'logs/2026/12/04');
    await fs.mkdir(recordDir, { recursive: true });
    const note = '---\ncategory: 力学｜Chapter 1｜1-3 等加速度運動\n---\n復習した。\n';
    await fs.writeFile(path.join(recordDir, '20261204.md'), note);
    await fs.copyFile('test/fixtures/photo.webp', path.join(recordDir, '20261204-1.webp'));
    const stateFile = path.join(temp, 'data/core-completion.json');
    const script = path.join(temp, 'scripts/set-core-completion.mjs');
    const set = (url, value) => execFileSync(process.execPath, [script, url, value], { cwd: os.tmpdir(), encoding: 'utf8' });
    const build = () => execFileSync(process.execPath, [path.join(temp, 'scripts/build.mjs')], { cwd: temp });
    const read = url => fs.readFile(path.join(temp, 'dist', url, 'index.html'), 'utf8');
    assert.match(set(studiedCore, 'true'), /学習済みにしました/);
    assert.deepEqual(JSON.parse(await fs.readFile(stateFile, 'utf8')), { [studiedCore]: true });
    const before = await fs.readFile(stateFile, 'utf8');
    set(studiedCore, 'true');
    assert.equal(await fs.readFile(stateFile, 'utf8'), before);
    set(waveCore, 'true');
    build();
    assert.match(await read('mechanics'), /1 \/ 43 CORE 学習済み/);
    assert.match(await read('waves'), /1 \/ 35 CORE 学習済み/);
    assert.match(await read(studiedCore), /class="status complete">学習済み/);
    assert.match(set(studiedCore, 'false'), /学習済みを解除しました/);
    set(waveCore, 'false');
    // A CORE with no daily note returns to unstudied even if it has material metadata.
    set(firstCore, 'true'); set(firstCore, 'false');
    build();
    assert.match(await read('mechanics'), /0 \/ 43 CORE 学習済み/);
    assert.match(await read('waves'), /0 \/ 35 CORE 学習済み/);
    assert.match(await read(studiedCore), /class="status ">学習中/);
    assert.match(await read(firstCore), /class="status ">未学習/);
    assert.equal(await fs.readFile(curriculumFile, 'utf8'), curriculum);
    assert.equal(await fs.readFile(path.join(recordDir, '20261204.md'), 'utf8'), note);
    assert.deepEqual(await fs.readFile(path.join(recordDir, '20261204-1.webp')), await fs.readFile('test/fixtures/photo.webp'));
    for (const name of ['question.md', 'answer.md', 'session.md']) {
      const file = path.join('content/mechanics/chapter-01/core-02/unit-01', name);
      assert.deepEqual(await fs.readFile(path.join(temp, file)), await fs.readFile(file));
    }
    // Invalid/cancelled input must not write anything.
    const snapshot = await fs.readFile(stateFile, 'utf8');
    for (const args of [[], [studiedCore], [studiedCore, 'maybe'], ['../../elsewhere', 'true'], [studiedCore, 'true', 'extra']]) {
      assert.notEqual(spawnSync(process.execPath, [script, ...args], { cwd: temp }).status, 0);
      assert.equal(await fs.readFile(stateFile, 'utf8'), snapshot);
    }
    // Explicit "false" must override the old curriculum flag as well.
    await fs.writeFile(curriculumFile, curriculum.replace("'1-3 等加速度運動'", "{ name: '1-3 等加速度運動', completed: true }"));
    set(studiedCore, 'false');
    build();
    assert.match(await read('mechanics'), /0 \/ 43 CORE 学習済み/);
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
});
