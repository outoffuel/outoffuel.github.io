---
title: TypeScriptで型安全なグラフ探索を書く
date: '2026-10-22'
tags:
  - TypeScript
  - Graph
  - Algorithm
links:
  - two-hop-links
summary: 記事間のリンク関係とタグ共有をグラフの隣接リストとして表現し、重複を除きながら1-hopと2-hopのノードおよび経由理由を算出する実装パターン。
---

## ノードとエッジの定義

ブログの各記事をグラフ上の頂点（Node）、リンクやタグ共有を辺（Edge）として扱います。

```ts
export interface Post {
  id: string;
  title: string;
  content: string;
  tags: string[];
  links: string[];
}
```

## 計算時のポイント

1. **自己参照の除外**: 現在の記事 `targetId` 自身は常に関連リストから除外します。
2. **1-hopの優先**: 1-hopと2-hopの両方の経路で到達できる記事は、より近い **1-hop** として分類します。
3. **経由情報（Via）の保持**: 2-hopの記事を表示する際、「どの1-hop記事（またはタグ）を経由して繋がったか」をバッジとして表示すると、Scrapboxらしい納得感のあるUIになります。

詳しくは [2-hop Linkが思考を繋げる仕組み](/two-hop-links) もあわせてご覧ください。

