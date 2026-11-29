# タスク: 親画面と審査員の入口

> 和訳です。**正本は英語版** [`../tasks.md`](../tasks.md) です。英語版を変えたら、同じPRでこのファイルも直します。識別子・パス・コマンド・要件ID（`REQ-10.n`）・不変条件ID（`INV-n`）は原文のままです。

1ブランチ・1PRに1タスクが原則です（`AGENTS.md`）。spec 08・09 と同じく、この spec は1セッション・1ブランチ（`10-parent-judge/parents-and-judges`）で作り、1つのPRにします。ユーザーが spec と機能一式をまとめて求めたことと、`window.__game` を隠す変更と smoke の `?judge=1` への移行は同じ変更でしか成り立たないためです。PR にもそう書きます。

状態: `[ ]` 未完了、`[x]` 完了。Result には実行したことと見たことだけを書き、実行していないものを実行済みとして書きません。

結果はすべて、`scripts/setup-session.sh` が `.cache/node` に入れる固定の Node 26.13.0 で得たものです。ここでは WebKit が起動しないので、モバイル smoke はコミットしないローカル設定で iPhone 13 タッチプロファイルの Chromium で実行しました。CI の WebKit 実行を正とします。`semantic_reviewer` エージェントは差分に対して実行しました。`reviewer` と `kid-reader` は実行しておらず、観点を手で当てました。

## この spec で変わる旧テスト（REQ-10.12.1）

テストの削除、アサーションの緩和、しきい値・設定・チェックスクリプトの変更はありません。

| 旧テスト | 新テスト | 弱くならない理由 |
|---|---|---|
| `page.goto("./")`、`"./?lang=…"` を使う既存の `e2e/smoke.*.spec.ts`（11ファイル、24か所） | 同じ呼び出しの先頭に `judge=1` | `window.__game` は審査員モードだけになり、これらのテストはそれを読みます。変わるのはアドレスだけで、審査員モードはルールを変えず、オーバーレイで canvas が 32 CSS ピクセル下がるだけです。ヘルパーは canvas の枠から測ります。通常モードは `smoke.mobile.judge.spec.ts` と `smoke.mobile.parents.spec.ts` で画面から確かめます |
| `title-view.test.ts` の「各言語のタイトルの言葉」 | `parents` を足した同じテスト | 期待を足しただけです |
| `judge.test.ts` | 直接開始を後ろに足した同じファイル | 既存のケースは変わりません |

## 1. spec

- [x] 1.1 `requirements.md`・`design.md`・`tasks.md` と `jp/` の和訳を書き、09 の要件（と `jp/`）の冒頭に範囲の注記を足す。
  - 要件: REQ-10.1〜REQ-10.12
  - 結果: `check-trace` は不変条件 70、テストのないもの 0。ID は足していません。英語版を先に書き、実装とレビューで分かったこと（ページの入力ガード、帯の高さ 32 px、フォーカスと Escape、「1行」の表現）に合わせて直しました。和訳は最終の英語版に合わせています。

## 2. 審査員のロジック

- [x] 2.1 `src/game/judge.ts` に `startEventFor` と `directStart` を足す。
  - 結果: `judge.test.ts` 13 件が通過。各試練の直接開始が、`TitleScene` の入口のイベントと同じ状態になること、`judge=1` での不正な `trial` 7通り、`judge` なし4通りを含みます。カバレッジ 100%、Stryker は変異 71 個をすべて検出。

## 3. コンテンツ

- [x] 3.1 `parents.*.json`（L1〜L5 と4つの節）、`strings.*.json` の `grownups.enter`、`judge.json` を書き、`npm run kid` と `npm run font` を通す。
  - 結果: `parents-content.test.ts` 10 件が通過。`npm run kid` 通過。`npm run font` でサブセットフォントは 352 → 520 字（35.2 KB → 66.1 KB、上限 200 KB 以内）、`check-font-coverage` 通過。最初は `parents.en.json` に `日本語` を入れて CJK 許可リストの外になり、`check-submission` が検出したので、各ファイルは自分の言語名だけ（`languageName`）を持つようにしました。

## 4. ビューとレイアウト

- [x] 4.1 `judge-view.ts`・`parents-view.ts`・`parents-layout.ts` を足し、`titleView` に `parents` を足す。
  - 結果: 8・3・4・4 件が通過。4ファイルともカバレッジ 100%、Stryker は全変異を検出（55・14・1 個）。

## 5. ページ、オーバーレイ、入口

- [x] 5.1 `ui/parents-page.ts`・`ui/judge-bar.ts`、`index.html` のスタイル、タイトルのボタン、`main.ts` の審査員モードと直接開始。
  - 結果: `npm run build` 通過。スクリーンショットを目で確認しました。smoke で、ページへの押下が Phaser のウィンドウのリスナー経由でタイトルのボタンに届くことが分かり、ページが開いている間 `TitleScene` は何も受け付けないようにしました。レビュー後、フォーカス移動と Escape を足しました。

## 6. smoke

- [x] 6.1 親画面、審査員モード、直接開始、README の経路を実タップ・クリックで遊び、既存 smoke を `?judge=1` に移す。
  - 結果: 最終ビルドでワーカー1つで smoke 83 件すべて通過（既存 64、新規 19: モバイル 18、デスクトップ 1）、17.3 分。ワーカー2つでは 81 件通過で、既存の2件（crown の「5つ目のボタン…」、field の「色なしで…」）が 30 秒の上限に達しましたが、それぞれ単独では 19 秒で通過しました。spec 09 もワーカー1つで計測しています。CI での最初の WebKit 実行（PR #89）は 83 件中 82 件通過でした。モバイル WebKit の Playwright にはマウスホイールがないので、スクロールのテストの WebKit 側はスクロール領域と `touch-action` を確かめてスクリプトでスクロールするようにしました。この分岐は CI でだけ動きます。ここでの未実行: WebKit、実機、週ごとの実機確認。

## 7. README と記録

- [x] 7.1 README の「Play」「For judges」「For parents」を書き、変更履歴、学習設計、`AGENTS.md`、`structure.md`、実機チェックリスト、evidence に記録し、全体のチェックを通す。
  - 結果: バックグラウンド実行がこのサンドボックスではツール呼び出しをまたいで残らないので、`npm run check` の各段を順に最終ツリーで実行しました。`vp check` 通過、knip 通過、テスト 64 ファイル 1,389 件通過・カバレッジ 100%（文 985、分岐 630、関数 322、行 844）、`npm run verify` 通過（ライセンス 481、kid、フォント、evidence、trace 70）、ShellCheck はスキップ（バイナリも Docker もない。CI で実行）、Stryker は CI と同じ3シャードで全対象を実行し 2,350 killed、5 timeout、0 survived、各シャード 100.00、本番ビルド通過・gzip JS 384.0 KB / 1,024 KB。README の4分経路は smoke で書いたとおりに遊びました。以後に変えたのはこのファイルと英語版だけです。未実行: `npm audit`、Semgrep、gitleaks、zizmor、zghalint、`perf`、CI の WebKit smoke。CI が通るまで完了とは言いません。
