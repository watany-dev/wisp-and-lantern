# 設計: 親画面と審査員の入口

> 和訳です。**正本は英語版** [`../design.md`](../design.md) です。英語版を変えたら、同じPRでこのファイルも直します。識別子・パス・コマンド・要件ID（`REQ-10.n`）・不変条件ID（`INV-n`）は原文のままです。spec 08・09 と同じく、表や例の一部は短くまとめています。

`requirements.md`（REQ-10.n）を実装します。ADR 0001（純粋な reducer）、ADR 0003（ゲート）、`.kiro/steering/structure.md` の配置ルールに従います。ロジックは `src/game/` の単体テスト付きの普通のモジュールに、描画は `src/game/ui/` と `scenes/` に、文言は `src/content/` に置きます。新しい依存、アセット、domain の変更、ADR はありません。

## 訪問者がすること

```text
タイトル      --「おうちのかたへ」を押す--> 親画面（状態はタイトルのまま）
親画面        --もう一方の言語を押す--> 親画面とゲームがその言語に（SetLang）
親画面        --「タイトルに もどる」を押す--> タイトル（0.7 秒タップを無視）
?judge=1&trial=n（1..6）を読み込む--> 試練 n の最初のラウンドまたはチェーン、上にオーバーレイ
?judge=1、trial なし・不正--> タイトル、上にオーバーレイ
?trial=n、judge なし--> タイトル、オーバーレイなし、window.__game なし
```

## アドレスのパラメーター（`src/game/judge.ts`）

`readJudgeParams` は変えません。純粋な関数を2つ足します。

- `startEventFor(trial, seed)`: 各試練の開始イベント。タイトルの入口が送るものと同じで、`Start`、`StartShed { seed }`、`StartField { seed }`、`StartShadows { seed }`、`StartLantern { seed }`、`StartCrown { seed }`。試練番号をキーにした表なので、6つの場合はデータで、テストで入口と比べられます。
- `directStart(params, seed)`: `params.judge` でなければ `null`、そうでなければ `startEventFor(params.trial ?? 0, seed)`。

`main.ts` は `params.judge` のときだけ `exposeGame` とオーバーレイを使い、`directStart` がイベントを返せば `boot` の前に送ります。最初のシーンはタイトルで、最初の描画で `phase` が `trial` なのを見て試練のシーンを始めます（`sceneFor`）。入口をタップしたあとと同じです。シードは `TitleScene` と同じく `newSeed()` で引きます。テストは `initialState` に `startEventFor(n, seed)` と、`TitleScene` が同じ試練・シードで送るイベント（テストに書き出したもの）を適用し、同じ状態になることを確かめます。

## オーバーレイ（`judge-view.ts`、`ui/judge-bar.ts`、`content/judge.json`）

`judgeLine(state)` は " / " で区切った1行を返します。例: `JUDGE / title / best 0 / en`、`JUDGE / trial 3 The Wisp Field / sorting / round 2 / 42 s / score 300 / best 500 / en`、`JUDGE / trial 6 The Hollow Crown / checking / lamp 2 of 3 / en`、`JUDGE / trial 2 The Locked Shed / end / score 300 / best 500 / en`。段階は各試練の `stage`（試練1は `picking` か `asked`）、ラウンドは `round + 1`、ランプは `chain + 1`（クリアでは灯った数）、秒は切り上げです。言葉は英語のみ・印字可能 ASCII の `judge.json` から取ります。`check-font-coverage` は `check-content-lib.mjs`（保護対象）に挙げた5つのファイルしか読まないので、ASCII のルールはテストで確かめます。サブセットフォントには印字可能 ASCII が常に入っています。

`mountJudgeBar(game)` は `#app` の前に `<div class="judge-bar">` を足し、`<body>` に `judge` クラスを付け、状態が変わるたびに、文字が変わったときだけ行を書き換えます（`Tick` は毎フレーム来ます）。`index.html` で、高さ 32 px（11 px の2行が幅 390 のスマートフォンに収まる）、上端固定、`pointer-events: none` とし、`body.judge` に上 32 px の余白を付けて `#app` を 32 px 短くします。`boot` の前に付けるので、Phaser の `FIT` は帯の下の空間に canvas を合わせ、ゲームは何も隠れません。

## 親ボタン（`parents-layout.ts`、`TitleScene`）

`titleParentsButton` は (195, 812) の 200 x 56 で、y 784〜840。試練2の入口（776 で終わる）から 8 ピクセル下、canvas の下端から 4 ピクセル上です。390 x 664 CSS ピクセルのスマートフォンでは canvas は 664 / 844 倍なので、157 x 44 CSS ピクセルです。金色の入口とは違い、不透明な暗いパネルに明るい枠線と明るい言葉で描きます（後ろで何も動かないので、smoke が指紋を取れます）。`TitleScene` は6つ目の操作対象として足し、`phase` が `title` でタイトルが押せる状態のとき、`pointerdown` で親画面を開きます。`titleView` に `parents`（`strings.*.json` の `grownups.enter`、`おうちのかたへ`／"For parents"）を足します。キーに "parent" を含まないので、`check-kid-strings.mjs` がハードルール2を適用します。

## 親画面

### 内容（`parents.*.json`）

見出し、戻るボタン、言語ラベルと2つの言語名、紹介文、対象年齢、レッスンの見出しと各行のラベル、L1〜L5 の5つのレッスン（id、name、trials、game、real、limit、ask）、4つの節（together、limits、data、language）。レッスンは `docs/learning-design.md` の行に合わせ、「limit」は試練表の最後の列（演出についての注記）を保護者の言葉にしたものです。通信とデータの行は、コードと smoke で確かめたことだけを書きます。

### ビュー（`parents-view.ts`）とページ（`ui/parents-page.ts`）

`parentsView(lang)` は、その言語の画面のデータ（`lang` 属性、見出し、戻る、言語ボタン `{ lang, label, current }`、紹介文、年齢、ラベル付きのレッスン、節）を返す、単体テスト付きの純粋な関数です。

`openParents(game, onClose)` は `document.createElement` と `textContent` だけでページを作り（HTML 文字列は使わない）、`#app` の中で canvas の上に置きます。スクロールする `<section role="dialog" aria-modal="true">` で、上端に固定のヘッダー（戻る、2つの言語ボタン）があります。スタイルは `index.html` の `.parents` にあり、同梱フォント、`touch-action: pan-y`、`overflow-y: auto` です。

- 言語ボタンは `SetLang` を送り、新しいビューで文を描き直します。使用中の言語には `aria-pressed="true"`、言葉の前のチェック（CSS の枠線で描くので字形は不要）、下線があります。
- 戻るボタンはページを外して `onClose` を呼び、タイトルに 0.7 秒のロック（試練のあとと同じ `returnLockMs`）をかけます。
- 開いてから 450 ms の押下は無視します（`button-lock.ts` の `pressable`）。すばやい2回目のタップ対策です。
- 開くとフォーカスを戻るボタンに移し、描き直したあとは押した言語ボタンに戻すので、`body` に落ちません。Escape キーは戻るボタンと同じく閉じます。
- ボタンは `click` を受けます。ページは canvas を覆いますが、Phaser はウィンドウ全体のタッチとクリックも聞いているので、`TitleScene` は `parentsOpen` フラグを持ち、開いている間は何も始めず何も開きません（smoke で見つかった問題、`docs/evidence/didnt-work.md`）。

## smoke

`e2e/parents-helpers.ts` は canvas 上の親ボタンを実タップで押してページが見えるまで続け、ページはロールと文字のロケーターで読みます。「タイトルが描かれている」は5つの入口の金色のパネル上の10点で読みます（両言語のタイトルと全試練の最初の画面を調べ、10点すべて金色なのはタイトルだけでした）。タイトルの言語は、不透明な親ボタンの指紋を、各言語の新しいタイトルと比べて読みます。

- `smoke.mobile.parents.spec.ts`: 通常モードで、`window.__game` がなくオーバーレイもないこと、親画面を開き L1〜L5 を読み、言語を切り替え、戻り、タイトルのボタンがもう一方の言語の指紋になり、再び開くとその言語であること、オフライン。審査員モードで、開いても状態が変わらないこと、戻ったあとは言語だけが変わっていること、「もどる」とタイトル中央の2回タップで試練1が始まらないこと、ページへのタップがタイトルに届かないこと、スクロール（Chromium は実際のタッチのドラッグ。Playwright でホイールもタッチのドラッグも使えない WebKit では、スクロール領域と `touch-action` を確かめてスクリプトでスクロール）。
- `smoke.mobile.judge.spec.ts`: 試練1〜6の直接開始（入口の最初の状態、オーバーレイの文字と位置、タイトルが描かれていない）、不正値はタイトル、`judge` なしはタイトルで `__game` もオーバーレイもない、通常モードで6つの入口がタップで開くこと（画面で読む）、審査員モードでの `lang`、直接開始のオフライン、README の4分の経路。
- `smoke.desktop.parents.spec.ts`: マウスで、開く、横スクロールなし、ホイールでスクロール、切り替え、戻る、新しい言語で再び開く。

`window.__game` を読む既存の smoke は、`page.goto("./?lang=…")` と `page.goto("./")` を、先頭に `judge=1` を付けたアドレスに変えました。アサーションは変えていません。オーバーレイで canvas は 32 CSS ピクセル短くなりますが、ヘルパーは canvas の枠から位置と倍率を求めるので、そのまま動きます。

## 判断と代案

- **親画面は HTML で、Phaser のシーンでも domain の phase でもない。** 読むための文なので、HTML ならスクロール、日本語の改行、スクリーンリーダー、文字サイズの設定、選択が手に入り、smoke もロケーターで読めます。phase にしないので INV-1 の3つの phase は変わらず、`src/domain` にも触れません。開いている間の状態はタイトルのものです。
- **親ボタンは 200 x 56 で、子ども向けの 80 x 80 より小さい。** いちばん下の入口の下の帯は 68 ピクセルしかなく、入口は動かせません（REQ-10.1.4）。大人向けで、スマートフォンでは一般的な 44 x 44 CSS ピクセルのタッチ目標を満たします。小さく控えめなボタンは子どもの気を引きにくくもあります。代案: 隅のアイコン（記号を推測させる）、長押し（隠れていて、指とマウスで同じにならない）、アドレス（`?parents=1`、保護者に必要であってはならない）。
- **ラベルは子どもの文字で書く。** タイトルは子どもの画面なので、日本語はかな（`おうちのかたへ`、日本の子ども向けの本で保護者向けの注記によく使う見出し）で `npm run kid` を通します。ページの戻るボタンも `タイトルに もどる` とかなです。それ以外は通常の日本語です。
- **言語ボタンは両方の言語名をそれぞれの言語で示す。** いま表示中の言語が読めない保護者でも自分の言語を見つけられます。
- **何も保存しない。** 選んだ言語はその訪問の間だけ保たれます。保存には今のゲームが使っていないストレージが要り、ページにもそう書きます。`?lang=` はアドレスで言語を保ちます。
- **オーバーレイはゲームの上に浮かせず、ゲームを下に押す。** 浮かせると画面の一部（試練6の手順の列は最上部）を隠し、smoke のピクセル読み取りも壊れます。代案: 左右の余白に置く（余白のないスマートフォンがある）、表示切り替え（審査員の操作が1つ増える）。
- **オーバーレイは英語だけで、別ファイル。** 審査員向けで、README も英語です。`strings.*.json` の `judge` グループにすると、子どもが見ない言葉に日本語の kid ルールがかかります。
- **`window.__game` は審査員モードだけ。** どのページスクリプトからも状態を読み書きできてしまうので、通常のプレイヤーには不要です。e2e の約束はもともと `?judge=1` です（`AGENTS.md`）。付けずに開いていた smoke は移し、通常モードは状態ではなく画面で確かめます。
- **直接開始は最初のフレームの前。** `boot` の前に送るので、タイトルは一瞬も出ず、タップのあとと同じ流れで試練のシーンが始まります。
- **`judge` なしの `trial` はエラーにせず無視する。** `?trial=3` の共有リンクは通常のタイトルを開きます。不正な `trial`（`0`、`7`、`1.5`、`x`、空）もタイトルで、オーバーレイがタイトルと示します。
- **新しい domain の不変条件はない。** ここでのルールはアドレス・ページ・画面についてで、単体テストと smoke で確かめます。

## リスク

- 子どもが偶然親画面を開くことがあります。戻るボタンは上端にかなで書かれ、閉じたあと 0.7 秒タイトルはロックされるので、失うものはありません。
- 作成用サンドボックスでは WebKit が起動しません。モバイル smoke はそこでは iPhone 13 タッチプロファイルの Chromium で動かし、CI の WebKit 実行を正とします。
- 本番アドレスにこの spec が出るのは、プルリクエストがマージされデプロイされたあとです。README はマージ後の状態を書いています。
- `parents.ja.json` の漢字でサブセットフォントが大きくなります。`check-size.mjs` が 200 KB 以下に保ちます。
