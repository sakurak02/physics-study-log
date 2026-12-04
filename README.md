# 物理学習記録 / Physics Study Log

64歳から物理を学んでいます。

日々のノート写真と短いコメントを積み重ねる静的サイトです。日々の更新では、問題・解答・SESSION・UNITの作成は不要です。数学学習記録サイトと同じ日付フォルダ、Markdown、WebP連番、任意項目を使います。物理専用ショップは設けません。今後の教材販売はsome cloudsのショップで扱う方針です。

## 日々の追加方法（VS Code・GitHub Desktop）

1. このリポジトリをVS Codeで開き、日付フォルダ（例：`logs/2026/12/04/`）を作ります。
2. 写真をWebPにして `20261204-1.webp`、`20261204-2.webp` のように保存します。1枚目が一覧の代表画像です。
3. 同じフォルダに `20261204.md` を作ります。空のMarkdownで `physicslog`（数学と同じ `mathlog` も可）と入力し、1分野または複数分野のスニペットを選びます。候補が出なければ `Control + Space` を押します。
4. `category: 未分類` の行を選択し、数学で利用中の `⌘ + Option + C` でCOREを選びます。ショートカットは既存のユーザー設定の「カテゴリ選択」をそのまま利用します。候補が出ない環境では `physicscategory` を補完するか、「スニペットの挿入」から「カテゴリ選択」を選べます。
5. 本文に一言書きます。任意項目は省略できます。本文が空でも公開できます。
6. GitHub Desktopで `physics-study-log` を選び、写真とMarkdownを含めてCommitします。`main` に反映してPushすると、既存のGitHub Actionsがビルド・テスト・GitHub Pages公開を行います。
7. GitHubのActions「Deploy GitHub Pages」の成功と、[物理学習記録](https://sakurak02.github.io/physics-study-log/)を確認します。

HTML・一覧・アーカイブの編集や、数学サイト・some cloudsの更新は不要です。

## 保存構造・命名規則

```text
logs/YYYY/MM/DD/
  YYYYMMDD.md
  YYYYMMDD-1.webp
  YYYYMMDD-2.webp

data/curriculum.mjs             分野・Chapter・COREの目次
content/                       従来の教材（そのまま保持）
  mechanics/chapter-01/core-02/unit-01/
    question.md
    answer.md
    session.md
    log/log-01.webp
    log/index.md               任意の補足文
public/assets/                 既存キャラクターの画像・CSS
.vscode/physics-log.code-snippets 入力候補
scripts/load-logs.cjs           数学から移植した読み込み処理
scripts/study-log.mjs           写真記録・分類・アーカイブ生成
scripts/build.mjs               従来の教材と学習記録をdistへ生成
dist/                          生成物（Git管理対象外）
```

年は4桁、月・日は2桁です。Markdown名と写真名の日付はフォルダに揃えます。日付はフォルダから取得するため、`date` 項目は不要です。写真は小文字の `.webp` とし、番号は1から付けます。2、10のような番号は数値順に表示します。JPG・PNGは記録写真として読み込みません。

## Markdownの記述例とカテゴリー

1単元の日は全写真を同じCOREへ登録します。

```markdown
---
category: 力学｜Chapter 1｜1-3 等加速度運動
---

速度と加速度の違いを復習した。
```

カテゴリーは `分野名｜Chapter 番号｜CORE名` です。区切りは全角の `｜`。候補から選ぶと入力間違いを防げます。CORE名だけ（例：`1-3 等加速度運動`）や既存のCORE URLパス（例：`mechanics/chapter-01/core-03/`）でも指定できます。URLパスは表示名を変える予定がある場合に使えます。

`未分類`、`総合演習` も使えます。カテゴリーの省略・空欄は「未分類」になります。未知のカテゴリーはファイル名を示してビルドを停止するので、入力候補または目次を確認します。「範囲」は自由なメモで、分類先は変えません。

同じCOREを再学習しても、次の日付フォルダに記録するだけです。COREページに新しい日付順で蓄積します。目次は未学習のCOREもすべて表示します。記録または教材があれば「学習中」、目次で `completed: true` を指定すると「学習済み」です。

## 複数画像・同じ日の複数単元

写真を同じ日付フォルダに連番で置き、`categories` の `images` に写真番号を書きます。

```markdown
---
categories:
  - category: 力学｜Chapter 1｜1-3 等加速度運動
    images: [1, 2]
  - category: 波動｜Chapter 11｜11-1 波のイメージ
    images: [3]
---

等加速度運動を復習。波のイメージも確認した。
```

3単元以上でも項目を追加するだけです。通常の日別ページには全写真、COREから開いた単元別ページには割り当てた写真を表示します。本文と任意項目はその日共通です。どこにも割り当てなかった写真も日別ページに残ります。

数学と同じく、見つからない画像番号や不正な配列指定は警告します。同じ写真を複数カテゴリーに割り当てると最初の指定を使います。写真を追加したら `images` の番号も確認してください。

## 任意の記録項目

以下はすべて省略できます。`physicsdetails` スニペットでも挿入できます。

```markdown
---
category: 力学｜Chapter 1｜1-3 等加速度運動
教材: 使用した参考書
範囲: 等加速度運動の復習
問題数: 0
用紙: 8
苦戦度: 🌧️🌧️
喜び度: ☀️☀️☀️
---

## 記録メモ

式とグラフの対応が分かってきた。
```

- `教材`・`範囲` は1行の自由入力です。`"参考書 # 復習"` のような引用符と、行末の ` # コメント` も数学と同じ形式です。
- `問題数`・`用紙` は0以上の半角整数です。0は表示し、空欄・省略は表示しません。用紙枚数と写真枚数は別に扱います。
- `苦戦度` は 🌧️、`喜び度` は ☀️ を1〜5個。空欄・省略も可能です。不正な値はファイル名と理由を示してビルドを停止します。
- 本文はMarkdownで書けます。数式は従来どおり `$v=at$` または `$$...$$` で囲みます。HTMLは無効です。

## 目次を拡張する

`data/curriculum.mjs` が唯一の目次管理元です。熱・電磁気・原子なども同じ構造で追加できます。

1. 分野を追加する場合は `fields` に `{ slug: 'thermal', name: '熱', en: 'Thermal Physics', description: '熱とエネルギー' }` などを追加します。slugは英小文字・数字・ハイフンの安定した名前にします。
2. `curriculum` に `[分野slug, Chapter番号, Chapter名, CORE配列]` を追加します。例：`['thermal', 17, '熱と温度', ['17-1 温度と熱']]`。
3. Chapter番号は全体で重複しない番号を使います。既存Chapterの番号やCORE配列の並びを変えるとURLが変わるため、既存項目は保持し、新しいCOREは末尾へ追加します。既存名を変えた場合、過去Markdownのカテゴリーも合わせるか、安定したCORE URLパスで指定してください。
4. `node scripts/update-snippets.mjs` を実行します（ビルド時にも自動更新）。追加したCOREが入力候補に反映されます。
5. ビルド・テスト・プレビューで確認します。新しいCOREに教材フォルダは不要です。日々の記録は `logs/` に置くだけです。

新分野はトップ・ナビゲーション・分野別目次へ自動反映します。既存の目次を保持したまま追加すれば、生成ページ数やサイトマップのテストも追加分に追従します。

## 既存教材・URLの保持

`content/` のオリジナル問題・解答・SESSION・答案写真と、`public/assets/` のイラストは削除・移動していません。既存の分野・Chapter・CORE・UNIT URLと、教材内の画像URLを維持します。既存の教材は該当COREから、日付のない記録はトップの「以前の学習記録」から閲覧できます。日付は推測して付けていません。年月別アーカイブには `logs/` の日付付き記録を表示します。

従来のUNITを追加したい場合も `content/<COREのURL>/unit-02/` などに `question.md`、`answer.md`、`session.md`、`log/log-01.webp` を置けます。欠けたセクションは「準備中」で表示します。日々の写真記録にこの作業は必要ありません。

## ビルド・表示確認・公開

Node.js 24以降とnpmを利用します。

```sh
npm ci
npm run build
npm test
npm run preview
```

`http://127.0.0.1:4173/` で確認します。終了は `Control + C`。生成先は数学の `public/` と異なり、既存のGitHub Pages設定に合わせて `dist/` を維持しています。読み込み処理は数学の実ファイルから移植しており、ビルド時に数学リポジトリを参照しません。

- トップ：最新20件（スマートフォン幅600px以下では5件）、全記録の年月別アーカイブ、分野別目次。
- 日別：`daily/YYYYMMDD/`。複数単元は `daily/YYYYMMDD/category-1/` などから単元別の写真を表示。
- テスト：既存教材・内部リンク・画像の参照先、カテゴリー、任意項目、複数写真・複数単元、アーカイブを検証。
- 公開：`main` へのPush後、`.github/workflows/deploy.yml` がビルドとテストを実行し、`dist/` をGitHub Pagesへ公開。

通常の日々の更新でローカルビルドは必須ではありません。写真とMarkdownをCommit・Pushし、Actionsと公開画面を確認すれば完了します。
