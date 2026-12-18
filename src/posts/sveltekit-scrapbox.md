---
title: SvelteKitで作るScrapbox風ナレッジベース
date: '2026-10-20'
tags:
  - pin
  - SvelteKit
  - Scrapbox
  - TypeScript
summary: 'SvelteKitとTypeScriptを組み合わせて、標準MarkdownからScrapbox風のカード型UI・2-hopリンク・機能タグ（#pin / #sns）を自動生成する静的ブログ。'
---

## なぜScrapbox風のUIなのか？

従来の時系列ブログでは、過去に書いた記事が時間とともに埋もれてしまいがちです。
一方、**Scrapbox（現Cosense）**のようにページ同士をリンクやタグで有機的に結合すると、ノートが増えるほど過去の知識が再発見されやすくなります。

- 時系列ではなく**ネットワーク構造**で記事を整理する
- 各記事を独立したカードとして一覧表示する
- 記事の下部に **1-hop Link（直接関連）** と **2-hop Link（間接関連）** を自動表示する

> ※ 注記：このブログでは標準 Markdown の相対リンク（例：`./two-hop-links.md`）をそのまま書けます。GitHub や通常の Markdown ビューワでレビューできる状態を保ちつつ、ビルド時に自動でサイト内ルートと 2-hop リンクへ拡張されます。

## 技術スタックの選定

このブログでは以下の技術を採用しています。

1. **SvelteKit**: コンパイルベースで軽量・高速なフレームワーク
2. **TypeScript**: 2-hopリンクのグラフ計算ロジックを型安全に記述
3. **mdsvex**: Markdownファイル内でSvelteの機能を活用可能
4. **@sveltejs/adapter-static**: GitHub Pages向けの完全静的サイト生成（SSG）

<details>
<summary>機能タグ（#pin・#sns）の仕組みを見る</summary>

`#pin` を付けたノートはトップ一覧の先頭にピン留めされ、`#sns`（大文字小文字不問）を付けたノートはヘッダーに外部リンクボタンを自動生成しつつ、通常のノートとしてもネットワークに残ります。

</details>

詳細なリンク計算の仕組みについては [2-hop Linkが思考を繋げる仕組み](./two-hop-links.md) を、デプロイ設定については [GitHub Pagesとadapter-staticによるSSG構成](./static-site-generation.md) を、ソースコードは [GitHub](./github.md) を参照してください。
