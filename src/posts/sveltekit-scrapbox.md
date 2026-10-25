---
title: SvelteKitで作るScrapbox風ナレッジベース
date: '2026-10-20'
tags:
  - SvelteKit
  - Scrapbox
  - TypeScript
links:
  - two-hop-links
  - static-site-generation
summary: SvelteKitとTypeScriptを組み合わせて、Scrapbox（Cosense）のようなカード型UIと2-hopリンクを備えた高速な静的ブログを構築する方法。
---

## なぜScrapbox風のUIなのか？

従来の時系列ブログでは、過去に書いた記事が時間とともに埋もれてしまいがちです。
一方、**Scrapbox（現Cosense）**のようにページ同士をリンクやタグで有機的に結合すると、ノートが増えるほど過去の知識が再発見されやすくなります。

- 時系列ではなく**ネットワーク構造**で記事を整理する
- 各記事を独立したカードとして一覧表示する
- 記事の下部に **1-hop Link（直接関連）** と **2-hop Link（間接関連）** を自動表示する

## 技術スタックの選定

このブログでは以下の技術を採用しています。

1. **SvelteKit**: コンパイルベースで軽量・高速なフレームワーク
2. **TypeScript**: 2-hopリンクのグラフ計算ロジックを型安全に記述
3. **mdsvex**: Markdownファイル内でSvelteの機能を活用可能
4. **@sveltejs/adapter-static**: GitHub Pages向けの完全静的サイト生成（SSG）

詳細なリンク計算の仕組みについては [2-hop Linkが思考を繋げる仕組み](/two-hop-links) を、デプロイ設定については [GitHub Pagesとadapter-staticによるSSG構成](/static-site-generation) を参照してください。

