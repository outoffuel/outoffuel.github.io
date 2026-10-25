---
title: GitHub Pagesとadapter-staticによるSSG構成
date: '2026-10-23'
tags:
  - SvelteKit
  - GitHubPages
  - SSG
links:
  - mdsvex-markdown
  - sveltekit-scrapbox
summary: SvelteKitを@sveltejs/adapter-staticでプリレンダリングし、404.htmlフォールバックと.nojekyllを用いてGitHub Pagesへホストする手順。
---

## `@sveltejs/adapter-static` の設定

GitHub PagesでSvelteKitアプリケーションを動作させるには、`svelte.config.js` で `@sveltejs/adapter-static` を使用します。

```js
adapter({
  pages: 'build',
  assets: 'build',
  fallback: '404.html'
})
```

また、`src/routes/+layout.ts` に以下を記述することで、全ルートをビルド時に静的HTMLとしてプリレンダリングします。

```ts
export const prerender = true;
```

## `.nojekyll` の役割

GitHub PagesはデフォルトでJekyllによる変換を行いますが、`_app` などのアンダースコアから始まるディレクトリが無視されるのを防ぐため、`static/.nojekyll` を配置しておくことが重要です。

Markdownの統合については [mdsvexでMarkdownとSvelteコンポーネントを融合する](/mdsvex-markdown) で解説しています。

