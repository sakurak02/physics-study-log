# 物理学習記録 / Physics Study Log

64歳から物理を学んでいます。

日々のノート写真と短いコメントを積み重ねる静的サイトです。日々の更新では、問題・解答・SESSION・UNITの作成は不要です。数学学習記録サイトと同じ日付フォルダ、Markdown、WebP連番、任意項目を使います。物理専用ショップは設けません。今後の教材販売はsome cloudsのショップで扱う方針です。

## 日々の追加方法（VS Code・GitHub Desktop）

1. このリポジトリをVS Codeで開き、日付フォルダ（例：`logs/2026/12/04/`）を作ります。
2. 写真をWebPにして `20261204-1.webp`、`20261204-2.webp` のように保存します。1枚目が一覧の代表画像です。
3. 同じフォルダに `20261204.md` を作ります。空のMarkdownで **`physicslog`** と入力します。`Control + Space` で候補を開き、矢印キーで「物理学習記録｜1分野」または「物理学習記録｜複数分野」を選んでEnterを押します。数学のテンプレートは従来どおり `mathlog`、物理は `physicslog` を使います。
4. **`category: 未分類` の部分**を選択し、数学と同じ **`⌘ + Option + C`** でカテゴリー候補を開きます。矢印キーで選んでEnterを押します。複数分野の記録では、行頭の空白と `- ` は選択に含めません。
5. 本文に一言書きます。任意項目は省略できます。本文が空でも公開できます。
6. GitHub Desktopで `physics-study-log` を選び、写真とMarkdownを含めてCommitします。`main` に反映してPushすると、既存のGitHub Actionsがビルド・テスト・GitHub Pages公開を行います。
7. GitHubのActions「Deploy GitHub Pages」の成功と、[物理学習記録](https://sakurak02.github.io/physics-study-log/)を確認します。

HTML・一覧・アーカイブの編集や、数学サイト・some cloudsの更新は不要です。

## 数学・物理で共通のキー操作（Mac）

| 操作 | 数学学習記録 | 物理学習記録 |
| --- | --- | --- |
| Markdownテンプレートを呼ぶ | `mathlog` → `Control + Space` | `physicslog` → `Control + Space` |
| テンプレートを選ぶ | 矢印キー → Enter | 矢印キー → Enter |
| カテゴリー候補を呼ぶ | `category: 未分類` を選択 → `⌘ + Option + C` | `category: 未分類` を選択 → `⌘ + Option + C` |
| カテゴリーを確定する | 矢印キー → Enter | 矢印キー → Enter |

- `⌘` はCommandキー、`Option` は `⌥` キーです。候補表示の `Control + Space` は **CommandではなくControl** を使います。
- VS Codeで対象のリポジトリを**フォルダとして開いてから**、その中のMarkdownを編集します。数学のフォルダなら数学のスニペット、物理のフォルダなら物理のスニペットを使います。Markdownファイル単体を開く方法では、プロジェクトのスニペットが読み込まれません。
- テンプレート候補の名称は、数学では「数学学習記録｜1分野」「数学学習記録｜複数分野」、物理では「物理学習記録｜1分野」「物理学習記録｜複数分野」です。呼び出す文字列は数学が `mathlog`、物理が `physicslog` です。候補の開き方・選び方は同じです。
- カテゴリー候補は、数学では既存の数学カテゴリー、物理では分野・Chapter・COREの78種類と「未分類」「総合演習」です。選択中に名前を入力して絞り込めます。
- 複数分野の場合は、各項目の `category: 未分類` を同じ操作で変更します。`images: [1, 2]` の番号はその単元の写真に合わせます。テンプレート内の入力欄はTabで次へ進めます。

### ショートカットが呼び出すもの

このMacには、すでに `⌘ + Option + C` → `editor.action.insertSnippet` → **「カテゴリ選択」** というユーザー設定が登録されています。物理側も数学と同じスニペット名に合わせているため、ショートカットの再登録や数学側の変更は不要です。

物理の入力候補は `.vscode/physics-log.code-snippets`、補完設定は `.vscode/settings.json` に保存しています。数学側のファイルや共通のキーバインドは変更していません。[VS Codeのプロジェクト別スニペット](https://code.visualstudio.com/docs/editing/userdefinedsnippets)を利用しています。

別のMacなどで共通ショートカットが未登録の場合は、`⌘ + Shift + P` →「基本設定: キーボードショートカットを開く（JSON）」で次の設定を既存配列に追加します。このMacでの追加作業は不要です。

```json
{
  "key": "cmd+alt+c",
  "command": "editor.action.insertSnippet",
  "when": "editorTextFocus && editorLangId == markdown",
  "args": {
    "langId": "markdown",
    "name": "カテゴリ選択"
  }
}
```

キーが反応しない場合も、`⌘ + Shift + P` →「スニペットの挿入」（Insert Snippet）→「カテゴリ選択」から同じ候補を呼べます。

## 保存構造・命名規則

```text
logs/YYYY/MM/DD/
  YYYYMMDD.md
  YYYYMMDD-1.webp
  YYYYMMDD-2.webp

data/curriculum.mjs             分野・Chapter・COREの目次
data/core-completion.json       COREの学習済み設定（VS Codeの操作で更新）
data/categories.md             指定できる全カテゴリー（自動生成）
templates/                     コピー用のMarkdownテンプレート
content/                       従来の教材（そのまま保持）
  mechanics/chapter-01/core-02/unit-01/
    question.md
    answer.md
    session.md
public/assets/                 既存キャラクターの画像・CSS
.vscode/physics-log.code-snippets 入力候補
.vscode/tasks.json              コマンドパレットから実行する完了設定タスク
scripts/load-logs.cjs           数学から移植した読み込み処理
scripts/study-log.mjs           写真記録・分類・アーカイブ生成
scripts/build.mjs               従来の教材と学習記録をdistへ生成
scripts/set-core-completion.mjs COREの学習済み設定・解除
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

同じCOREを再学習しても、次の日付フォルダに同じ `category` を指定して記録するだけです。過去ファイルは上書きしません。COREページには新しい日付順で蓄積します。1日は1つのMarkdownにまとめ、同じ日に同じCOREの写真を増やすときは、写真の連番と必要に応じて `images` を追加します。

### 分野・Chapter・COREの対応とカテゴリー一覧

`category: 力学｜Chapter 1｜1-3 等加速度運動` の1行で、力学 → Chapter 1「変位と速度と加速度」→ CORE 03「1-3 等加速度運動」を指定します。`field:`、`chapter:`、`core:` を別々に書く必要はありません。`CORE 03` という表示番号だけでは指定できません。

指定できるのは **力学43 CORE・波動35 COREの計78種類、および「未分類」「総合演習」** です。

- [全カテゴリー一覧](data/categories.md)：そのままコピーできる正確な指定文字列をChapter別に掲載しています。
- `data/curriculum.mjs`：分野・Chapter・COREの管理元です。
- VS Codeの「カテゴリ選択」：上記と同じ目次から自動生成した入力候補です。
- サイトの「分野別学習記録」：目次上で学ぶ単元を確認できます。

### 学習状況と「学習済み件数」が増える条件

| 状態 | 条件 |
| --- | --- |
| 未学習 | 学習済み設定がなく、そのCOREを指定した `logs/` の記録もない |
| 学習中 | そのCOREを指定した `logs/` の記録が1日分以上ある |
| 学習済み | VS CodeのタスクでそのCOREを「学習済み」に設定している（最優先） |

**写真やMarkdownの追加だけでは「学習済み件数」は増えません。** 今回リセットした集計元は目次内の旧 `completed: true` です。教材・問題・解答・SESSIONの有無や教材ファイルの完成状態は、学習状況・学習済み件数に影響しません。

自分で学習済みと判断した時だけ、次の操作をします。`curriculum.mjs` を直接編集する必要はありません。

### VS Codeのコマンドパレットで「学習済み」「学習済み解除」を選ぶ

1. VS Codeのデスクトップ版で **physics-study-logのフォルダ** を開き、編集中のファイルを保存します。複数のフォルダを開いている場合は、物理のタスクを選んでください。
2. Macは `⌘ + Shift + P`、Windows・Linuxは `Ctrl + Shift + P` でコマンドパレットを開きます。
3. **「タスク: タスクの実行」**（英語表示では **Tasks: Run Task**）を選びます。
4. 次のいずれかを選びます。
   - **物理学習記録: COREを学習済みにする**
   - **物理学習記録: COREの学習済みを解除する**
5. 続いて出るCORE一覧で、分野・Chapter・単元名を入力して絞り込み、対象を選んでEnterを押します。例えば `1-3` や `等加速度` で探せます。`未分類`・`総合演習` はCOREではないため、この一覧には含みません。
6. 下部のターミナルに「学習済みにしました」または「学習済みを解除しました」と表示されたら完了です。途中でやめる場合は、CORE選択中にEscapeを押します。選択を完了しなければデータは変わりません。

[VS Code標準のタスク機能](https://code.visualstudio.com/docs/debugtest/tasks)を使うため、追加の拡張機能は不要です。この操作はVS Codeに同梱された実行環境を使うため、完了設定のためだけにNode.jsを別途インストールする必要もありません。タスクが一覧に出ない場合は、Markdown単体ではなくリポジトリのフォルダを開いていることを確認してください。VS CodeのWeb版ではローカルタスクを実行できないため、デスクトップ版を使ってください。

操作結果は `data/core-completion.json` にCOREのURLをキーとして自動保存します。設定は `true`、解除は `false` です。目次・教材・日々のMarkdown・写真には書き込みません。**公開するときは、このJSONファイルもCommit・Pushの対象に含めてください。** この操作自体はビルド・Commit・Pushを行いません。公開画面は、これまでどおりmainへのPush後のビルドで更新されます。ローカル表示を確認したい場合は `npm run build` を実行します。

解除すると、該当COREに日付付き記録があれば「学習中」、なければ「未学習」に戻ります。記録や写真は消えません。同じCOREを繰り返し「学習済み」にしても、件数は重複して増えません。

従来の `curriculum.mjs` の `completed: true` は互換性のため読み込みますが、タスクで保存した `data/core-completion.json` の指定を優先します。通常の完了設定・解除は上記のタスクを使ってください。

同じCOREを何日復習しても、そのCOREの学習済み件数は最大1です。記録件数は学習日ごとに増えます。`未分類`・`総合演習` は特定のCOREに紐づかないため、そのCOREの学習状況を変えません。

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

## コピー用テンプレート

[1 CORE用](templates/daily.md) と [複数CORE用](templates/multiple-cores.md) を用意しています。中身をコピーして、その日の日付フォルダ内の `YYYYMMDD.md` に保存してください。テンプレートは `logs/` の外にあるため、サイトの記録として公開されません。カテゴリー名と画像番号をその日の内容に変更し、本文は短い一言だけで構いません。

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
2. Chapterを追加する場合は、`curriculum` 配列の末尾に `[分野slug, Chapter番号, Chapter名, CORE配列]` を追加します。例：`['thermal', 17, '熱と温度', ['17-1 温度と熱']]`。既存の力学なら分野slugに `mechanics`、波動なら `waves` を使います。新しい分野の追加は必要ありません。
   既存ChapterにCOREだけを追加する場合は、そのChapterのCORE配列の末尾に名前を追加します。例えばChapter 1の末尾へ `'1-7 復習'` を足すと、`mechanics/chapter-01/core-07/` が生成されます。
3. Chapter番号は全体で重複しない番号を使います。既存Chapterの番号やCORE配列の並びを変えるとURLが変わるため、既存項目は保持し、新しいCOREは末尾へ追加します。既存名を変えた場合、過去Markdownのカテゴリーも合わせるか、安定したCORE URLパスで指定してください。
4. `node scripts/update-snippets.mjs` を実行します（`npm run build` 時にも自動実行）。追加したCOREがカテゴリーの入力候補、完了設定のCORE選択一覧、`data/categories.md` に反映されます。
5. ビルド・テスト・プレビューで確認します。新しいCOREに教材フォルダは不要です。日々の記録は `logs/` に置くだけです。

新分野はトップ・ナビゲーション・分野別目次へ自動反映します。既存の目次を保持したまま追加すれば、生成ページ数やサイトマップのテストも追加分に追従します。

## 既存教材・URLの保持

今回のリセットでは、トップの旧記録一覧とそのセクションを削除し、旧答案写真 `content/mechanics/chapter-01/core-02/unit-01/log/log-01.webp` を削除しました。目次に残っていた2件の `completed: true` も解除しています。`logs/` は空の状態から始まります。

`content/` のオリジナル問題・解答・SESSION本文、Chapter・CORE構成、`public/assets/` のイラストは保持しています。分野・Chapter・CORE・UNITのページURLも維持し、教材は該当COREから閲覧できます。削除した旧答案写真は生成物にもコピーされません。年月別アーカイブには、これから `logs/` に追加する日付付き記録を表示します。

リセット時点の学習済み件数は、力学 **0 / 43 CORE**、波動 **0 / 35 CORE** です。教材が存在するCOREも、日々の記録と完了指定がなければ未学習です。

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
- 公開：`main` へのPush後、`.github/workflows/pages.yml` がビルドとテストを実行し、`dist/` をGitHub Pagesへ公開。

通常の日々の更新でローカルビルドは必須ではありません。写真とMarkdownをCommit・Pushし、Actionsと公開画面を確認すれば完了します。
