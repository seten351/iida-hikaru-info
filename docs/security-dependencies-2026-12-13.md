# 依存関係のセキュリティ更新（2026-12-13）

ローカルのNode.jsを24.20.0から[12月のセキュリティ修正版24.24.0](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)へ更新した。[Vercel側](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)は24.xで、細かなバージョンはプラットフォームが管理する。

Next.js 16.4.3はキャッシュ関連など7件の勧告の対象だった。サイトではCache Componentsを有効にしているため、[修正版16.4.5](https://github.com/advisories/GHSA-vvgp-ww4w-46vf)を含む同系列の[16.4.6](https://github.com/vercel/next.js/releases/tag/v16.4.6)に更新し、eslint-config-nextも揃えた。公開キャッシュの範囲、管理画面の設定、DBに変更はない。

開発依存では[Windowsでのコマンド実行に関する修正](https://github.com/advisories/GHSA-w3gc-668g-rf8f)を含むcross-spawn 7.1.2と、[minimatchの修正](https://github.com/advisories/GHSA-g3hv-75wg-m249)を取り込めるtypescript-eslint 8.75.0に更新した。

## 検証結果と残る警告

`npm ci` 後、本番依存の `npm audit --omit=dev` は0件。全体の監査は17件から中程度8件に減少した。残る警告は親パッケージを含む以下の2経路に限られる。

- Cheerio経由の[css-what 6.2.2](https://github.com/advisories/GHSA-2xp8-p559-r942)。巡回用のCSSセレクターはコード内で固定し、外部入力から生成していない。修正版8.1.0はcheerio-selectの指定範囲外。
- Drizzle Kit経由の[esbuild 0.18.20](https://github.com/evanw/esbuild/security/advisories/GHSA-67mh-4wv8-2f99)。[前回の調査](security-dependencies-2026-10-24.md)と同じ経路で、対象の開発用HTTPサーバーは起動していない。安定版Drizzle Kit 0.31.11も古いローダーに依存する。

自動修正はCheerio 0.22.0とDrizzle Kit 0.18.1への互換性を損なう変更を伴うため見送った。親パッケージ更新時や上記の利用条件を変える際に再確認する。

Lint、型チェック、本番ビルド、UI 54件、サーバー・巡回など180件、模擬DBを使ったNext.jsキャッシュ動作4件が成功した。
