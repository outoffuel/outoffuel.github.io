---
title: mdsvexでMarkdownとSvelteコンポーネントを融合する
date: '2026-10-24'
tags:
  - Markdown
  - SvelteKit
  - mdsvex
links:
  - sveltekit-scrapbox
  - static-site-generation
summary: SvelteKit環境でMarkdownファイルをそのままコンポーネントとしてインポートし、フロントマターと本文検索を両立する方法。
---

## mdsvex とは？

**mdsvex** は Svelte 向けの Markdown プリプロセッサ（MDXのSvelte版）です。
`.md` や `.svx` ファイルをSvelteコンポーネントとしてコンパイルできるため、YAMLフロントマターの取得とリッチな記事レンダリングをシームレスに行えます。

## Viteの `import.meta.glob` との組み合わせ

SvelteKitでは `import.meta.glob('/src/posts/*.md', { eager: true })` を使うことで、ビルド時にすべてのMarkdown記事のメタデータ（`title`, `tags`, `links`, `date`）と描画用コンポーネントを一括取得できます。

さらに `?raw` クエリを併用すれば、インクリメンタル検索用のプレーンテキストも同時に抽出可能です。

