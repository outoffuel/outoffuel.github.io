# Scrapbox風個人ブログ リデザイン＆Markdown自動拡張 実装プラン

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Selenized Light × Material Design 3 × DADS のデザイン体系へ刷新し、標準 Markdown の自動リンク・`#pin` / `#sns` 機能タグ・1/2画面ウェルカム・M3 カード拡大遷移・モバイル最適化（横スクロール＋`▾`展開チップバー＆2列関連カード）を `superpowers` ブランチ上に実装する。

**Architecture:** Vite 非依存の純 TypeScript モジュール `src/lib/post-logic.ts` に記事パース・機能タグ判定・内部リンク抽出・`#sns` URL 抽出・2-hop グラフ計算を集約し、Node 22 標準の `node --test` で依存ゼロの TDD を行う。`mdsvex` には外部依存なしの軽量 remark 変換 `src/lib/remark-rewrite-md-links.js` を接続して相対 `.md` リンクを `/<slug>` へ書き換え、UI は `src/lib/styles/theme.css` のデザイントークンと SvelteKit `onNavigate` の View Transitions API で構成する。

**Tech Stack:** SvelteKit 2, Svelte 5, TypeScript, mdsvex 0.12.8, `@sveltejs/adapter-static`, Node 22 built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-19-scrapbox-blog-redesign-design.md`

## Global Constraints

- 作業ブランチは `superpowers` のみ（`dev` / `master` へ直接変更しない）。
- 新規の npm パッケージ依存は追加しない（`package.json` の `devDependencies` / `dependencies` を増やさない）。
- 静的サイト生成（SSG）：`src/routes/+layout.ts` の `export const prerender = true;`、`svelte.config.js` の `fallback: '404.html'`、`static/.nojekyll`、`static/.well-known/` を維持する。
- DADS 基準：本文 `16px`（`1rem`）、行間 `1.5` 以上、注釈・タグ・日付・バッジを含む全テキスト最小 `14px`（`0.875rem`）以上、テキストコントラスト比一律 `4.5:1` 以上、リンクの下線明示、`:focus-visible` に `3px solid #a36800`。
- Selenized Light トークン：背景 `#fbf3db`、サーフェス `#ece3cc`、ヒーロー `#f1e8d0`、カード `#fdf8e7`（ホバー `#fffbef`）、見出し `#3a4d53`、本文 `#475b61`、補助 `#53676d`、罫線 `#d5cdb6` / `#b9b19a`、プライマリ `#0066be`、プライマリコンテナ `#d4e6f5` / `#003a6e`、2-hop `#f5dfcf` / `#94410d`、`#pin` `#e7dfb9` / `#594b00` / 左線 `#8a7300`、`#sns` `#dcebe6` / `#00574f`、フォーカス `#a36800`。
- 機能タグは大文字・小文字不問（`#pin`/`#PIN`、`#sns`/`#SNS`）。`#pin` は 1-hop / 2-hop の共通タグ判定から除外し、`#sns` は関連判定に残す。`#hidden` は実装しない。
- モーション：カード拡大遷移（`240ms`, `cubic-bezier(0.2, 0, 0, 1)`）のみ実装し、`prefers-reduced-motion: reduce` または View Transitions API 非対応時は即時遷移とする。派手なホバー浮き上がり等の装飾アニメーションは入れない。

## Review Focus

1. **コードブロック・インラインコード内の疑似リンク/URL**：```` ``` ```` や `` `...` `` 内の `[foo](./bar.md)` や `https://example.com` が `post.links` や `#sns` の `externalUrl` に誤抽出されないこと（Task 1 でテスト固定）。
2. **アンカー付き相対 `.md` リンクと画像/外部 `.md` リンク**：`[詳細](./two-hop-links.md#overview)` は `/two-hop-links#overview` へ書き換えられ、画像 `![img](./a.png)` や外部 `https://github.com/org/repo/blob/main/README.md` は書き換えられないこと（Task 1・Task 2 でテスト固定）。
3. **本文由来 `#sns` URL の末尾記号と URL 欠落フォールバック**：`（https://bsky.app/profile/outoffuel.github.io）` のような文脈から末尾の `）` や句読点を除いた綺麗な URL を抽出し、URL が一切無い `#sns` 記事では `externalUrl` が `undefined` となりヘッダーリンクがサイト内 `/<id>` へ安全にフォールバックすること（Task 1・Task 4 で検証）。
4. **機能タグの大文字小文字正規化とグラフ分離**：`#SNS` と `#sns` は `getAllTags()` で重複せず 1 つに集約され、かつ 1-hop / 2-hop で共有タグとして繋がる一方、`#pin` / `#PIN` は共有タグによる 1-hop / 2-hop 結びつきを発生させないこと（Task 1 でテスト固定）。
5. **存在しない内部リンク・自己リンクの安全な無視**：未作成記事 `[draft](./missing.md)` や自己参照 `[self](./self.md)` が `post.links` に混入せず、かつプリレンダリングビルド時に壊れた `build/*.md` が出力されないこと（Task 1・Task 6 で検証）。

---

## File Map

- Create: `src/lib/post-logic.ts` — Vite 非依存の純 TypeScript ロジック（型定義、Markdown テキスト抽出、内部リンク抽出、`#sns` URL 抽出、`#pin` ソート、1-hop/2-hop グラフ計算、検索）
- Modify: `src/lib/posts.ts` — `import.meta.glob` ローダー＋ `post-logic.ts` のバインド済みエクスポート
- Create: `tests/post-logic.test.mjs` — `post-logic.ts` のユニットテスト
- Create: `src/lib/remark-rewrite-md-links.js` — 依存ゼロの `mdsvex` 用相対 `.md` リンク書き換え remark プラグイン
- Modify: `svelte.config.js` — `mdsvex` へ `remarkRewriteMdLinks` を登録
- Create: `tests/remark-rewrite-md-links.test.mjs` — `remark-rewrite-md-links.js` のユニットテスト
- Modify: `package.json` — `"test": "node --test tests/*.test.mjs"` スクリプト追加（依存追加なし）
- Create: `src/lib/styles/theme.css` — Selenized Light × M3 × DADS トークン、共通タイポグラフィ、DADS 注記スタイル、View Transitions CSS
- Modify: `src/app.html` — `Noto Sans JP` / `Noto Sans Mono` の非ブロッキング読み込み
- Create: `src/lib/view-transition.ts` — クライアント側カード拡大 View Transition 制御ヘルパー
- Modify: `src/routes/+layout.svelte` — トークン読み込み、View Transitions 初期化、`#sns` 自動ヘッダーボタン
- Modify: `src/lib/Card.svelte` — M3 × DADS カード（`compact` モード、`#pin` / `#sns` / `1-hop` / `2-hop` バッジ、遷移元属性）
- Modify: `src/routes/+page.svelte` — 1/2 画面ウェルカムヒーロー、DADS ディスクロージャー＆サポートテキスト、モバイル横スクロール＋フェード＋`▾` 展開チップバー、モバイル 1 列グリッド
- Modify: `src/routes/[id]/+page.svelte` — 記事詳細シート（View Transitions 対象）、`#sns` 外部リンクボタン、DADS 注釈・折りたたみスタイル、モバイル 2 列関連カード
- Modify: `src/posts/sveltekit-scrapbox.md` — `pin` タグ、相対 `.md` リンク、DADS 注記・折りたたみ例を追加
- Create: `src/posts/github.md`, `src/posts/bluesky.md`, `src/posts/nostr.md` — `#sns` 動作確認用サンプル記事

---

### Task 1: Markdown 自動拡張・機能タグ・2-hop グラフの純ロジック構築

**Files:**
- Create: `src/lib/post-logic.ts`
- Modify: `src/lib/posts.ts`
- Modify: `package.json`
- Test: `tests/post-logic.test.mjs`

**Interfaces:**
- Produces (`src/lib/post-logic.ts`):
  - `export interface PostMetadata { title: string; date: string; tags: string[]; links: string[]; summary?: string; url?: string; }`
  - `export interface Post { id: string; title: string; date: string; tags: string[]; links: string[]; summary: string; content: string; externalUrl?: string; isPinned: boolean; isSns: boolean; component?: unknown; }`
  - `export interface RawPostInput { id: string; metadata?: Partial<PostMetadata>; raw: string; component?: unknown; }`
  - `export type HopType = '1-hop' | '2-hop';`
  - `export interface RelatedPost { post: Post; hop: HopType; via: string[]; }`
  - `export interface RelatedPostsResult { oneHop: RelatedPost[]; twoHop: RelatedPost[]; }`
  - `export function stripMarkdown(raw: string): string`
  - `export function hasTag(post: Pick<Post, 'tags'>, tagName: string): boolean`
  - `export function extractInternalLinks(raw: string, validIds: Set<string>, selfId: string): string[]`
  - `export function extractExternalUrl(raw: string, frontmatterUrl?: string): string | undefined`
  - `export function buildPosts(inputs: RawPostInput[]): Post[]`
  - `export function getSnsPosts(allPosts: Post[]): Post[]`
  - `export function getAllTagsFrom(allPosts: Post[]): string[]`
  - `export function getRelatedPostsFor(allPosts: Post[], targetId: string): RelatedPostsResult`
  - `export function searchPostsFrom(allPosts: Post[], query: string, activeTag?: string | null): Post[]`
- Produces (`src/lib/posts.ts`):
  - Re-exports types and `hasTag` from `./post-logic`, plus bound `posts: Post[]`, `snsPosts: Post[]`, `getPostById(id: string): Post | undefined`, `getAllTags(): string[]`, `getRelatedPosts(targetId: string): RelatedPostsResult`, `searchPosts(query: string, activeTag?: string | null): Post[]`.

- [ ] **Step 1: `tests/post-logic.test.mjs` に失敗するテストを書く**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
	buildPosts,
	extractExternalUrl,
	extractInternalLinks,
	getAllTagsFrom,
	getRelatedPostsFor,
	getSnsPosts,
	hasTag,
	searchPostsFrom
} from '../src/lib/post-logic.ts';

test('extractInternalLinks: extracts /slug, ./slug.md, ./slug.md#anchor and ignores code, images, external, missing, self', () => {
	const raw = [
		'---',
		'title: A',
		'---',
		'See [B](./b.md), [C](/c), [D with hash](./d.md#sec), [Self](./a.md), [Missing](./nope.md).',
		'Image ![pic](./b.png) and [Ext](https://example.com/b.md).',
		'Inline `[fake](./e.md)` code.',
		'```md',
		'[fenced](./f.md)',
		'```'
	].join('\n');
	const valid = new Set(['a', 'b', 'c', 'd', 'e', 'f']);
	assert.deepEqual(extractInternalLinks(raw, valid, 'a'), ['b', 'c', 'd']);
});

test('extractExternalUrl: prefers frontmatter url, falls back to first body http(s) url stripping trailing punctuation, ignores code', () => {
	assert.equal(
		extractExternalUrl('body https://ignored.example', 'https://github.com/outoffuel'),
		'https://github.com/outoffuel'
	);
	const bodyWithCode = [
		'---',
		'title: Bluesky',
		'---',
		'```txt',
		'https://code-only.example',
		'```',
		'プロフィール（https://bsky.app/profile/outoffuel.github.io）。'
	].join('\n');
	assert.equal(
		extractExternalUrl(bodyWithCode),
		'https://bsky.app/profile/outoffuel.github.io'
	);
	assert.equal(extractExternalUrl('No URL here at all.'), undefined);
});

test('buildPosts: sorts #pin first (case-insensitive), resolves #sns externalUrl, merges body links', () => {
	const posts = buildPosts([
		{ id: 'normal', metadata: { title: 'Normal', date: '2026-10-25', tags: ['PKM'] }, raw: 'Link to [GH](./gh.md)' },
		{ id: 'pinned', metadata: { title: 'Pinned', date: '2026-10-20', tags: ['PIN', 'PKM'] }, raw: 'Hello' },
		{ id: 'gh', metadata: { title: 'GitHub', date: '2026-10-21', tags: ['sns'], url: 'https://github.com/outoffuel' }, raw: 'GH' },
		{ id: 'bsky', metadata: { title: 'Bluesky', date: '2026-10-22', tags: ['SNS'] }, raw: 'See https://bsky.app/profile/outoffuel.github.io' },
		{ id: 'nourl-sns', metadata: { title: 'NoUrl', date: '2026-10-19', tags: ['sns'] }, raw: 'Just text' }
	]);

	assert.equal(posts[0].id, 'pinned');
	assert.equal(posts[0].isPinned, true);
	assert.equal(posts.find((p) => p.id === 'normal')?.links.includes('gh'), true);
	assert.equal(posts.find((p) => p.id === 'bsky')?.externalUrl, 'https://bsky.app/profile/outoffuel.github.io');
	assert.equal(posts.find((p) => p.id === 'nourl-sns')?.externalUrl, undefined);
	assert.deepEqual(
		getSnsPosts(posts).map((p) => p.id),
		['bsky', 'gh', 'nourl-sns']
	);
	assert.equal(hasTag(posts[0], 'pin'), true);
});

test('getRelatedPostsFor: excludes #pin from shared-tag connections, keeps #sns (case-insensitive) in 1-hop and 2-hop', () => {
	const posts = buildPosts([
		{ id: 'pin1', metadata: { title: 'Pin 1', date: '2026-10-20', tags: ['pin', 'Alpha'] }, raw: '' },
		{ id: 'pin2', metadata: { title: 'Pin 2', date: '2026-10-21', tags: ['PIN', 'Beta'] }, raw: '' },
		{ id: 'note', metadata: { title: 'Note', date: '2026-10-22', tags: ['Gamma'] }, raw: 'Check [GH](./gh.md)' },
		{ id: 'gh', metadata: { title: 'GitHub', date: '2026-10-23', tags: ['sns'] }, raw: 'https://github.com/outoffuel' },
		{ id: 'nostr', metadata: { title: 'Nostr', date: '2026-10-24', tags: ['SNS'] }, raw: 'https://njump.me/outoffuel.github.io' }
	]);

	// pin1 and pin2 must NOT connect via #pin
	const pin1Rel = getRelatedPostsFor(posts, 'pin1');
	assert.deepEqual(pin1Rel.oneHop.map((r) => r.post.id), []);

	// note -> gh (1-hop via link) -> nostr (2-hop via #sns)
	const noteRel = getRelatedPostsFor(posts, 'note');
	assert.deepEqual(noteRel.oneHop.map((r) => r.post.id), ['gh']);
	assert.deepEqual(noteRel.twoHop.map((r) => r.post.id), ['nostr']);
});

test('getAllTagsFrom deduplicates case-insensitively and searchPostsFrom matches tags case-insensitively preserving #pin order', () => {
	const posts = buildPosts([
		{ id: 'a', metadata: { title: 'A', date: '2026-10-20', tags: ['sns', 'SvelteKit'] }, raw: '' },
		{ id: 'b', metadata: { title: 'B', date: '2026-10-21', tags: ['SNS', 'pin'] }, raw: '' }
	]);
	const tags = getAllTagsFrom(posts);
	assert.equal(tags.filter((t) => t.toLowerCase() === 'sns').length, 1);
	assert.equal(tags[0].toLowerCase(), 'pin');

	const filtered = searchPostsFrom(posts, '', 'SNS');
	assert.deepEqual(filtered.map((p) => p.id), ['b', 'a']);
});
```

- [ ] **Step 2: テストを実行して失敗を確認する**

Run: `node --test tests/post-logic.test.mjs`
Expected: FAIL (`Cannot find module '../src/lib/post-logic.ts'`)

- [ ] **Step 3: `src/lib/post-logic.ts` を実装する**

Interfaces 記載の型・関数を実装する。ポイント：
- コード除去ヘルパー `removeFrontmatterAndCode(raw)` を `extractInternalLinks` と `extractExternalUrl` で共有し、YAML frontmatter・```` ```...``` ```` フェンス・`` `...` `` インラインコードを除去した上で走査する。
- `extractInternalLinks` は `(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)` で画像記法を除外しつつリンク先を抽出し、外部プロトコル（`/^[a-z][a-z0-9+.-]*:/i`）や `#` のみ、画像拡張子（`.png`, `.jpg`, `.svg`, `.gif`, `.webp`）をスキップ。クエリ/ハッシュを切り落とし、先頭の `/` や `./`・末尾の `/` や `.md` を除去した文字列が `validIds` に存在し `!== selfId` のものだけ重複排除して返す。
- `extractExternalUrl` は `frontmatterUrl` が `^https?://` ならそれを返し、無ければコード除去後テキストから最初の `https?://[^\s<>)"'\]）】」』、。]+` を取り、末尾の ASCII 句読点（`[.,;:!?]+$`）を除去して返す。
- `getRelatedPostsFor` はタグ比較を小文字正規化し、`tag.toLowerCase() === 'pin'` のみ共通タグ接続から除外する（`sns` は残す）。
- `getAllTagsFrom` は小文字キーで重複排除（`sns` のような小文字表記があれば小文字を優先）し、`pin` があれば先頭、残りはアルファベット順で返す。

- [ ] **Step 4: `src/lib/posts.ts` を `post-logic.ts` ベースに更新し、`package.json` に `test` スクリプトを追加する**

- `src/lib/posts.ts` で `import.meta.glob` から `RawPostInput[]` を組み立てて `buildPosts()` を呼び出し、`posts`, `snsPosts`, `getPostById`, `getAllTags`, `getRelatedPosts`, `searchPosts`, `hasTag` および型をエクスポートする（`Post.component` 型は Svelte の `Component` として扱う）。
- `package.json` の `scripts` に `"test": "node --test tests/*.test.mjs"` を追加する。

- [ ] **Step 5: テストと型チェックを実行して合格を確認する**

Run: `npm test && npm run check`
Expected: 全テスト PASS、`svelte-check found 0 errors and 0 warnings`

- [ ] **Step 6: コミットする**

```bash
git add -- src/lib/post-logic.ts src/lib/posts.ts tests/post-logic.test.mjs package.json
git commit -m "feat: add pure Markdown auto-link, #pin/#sns extraction, and graph logic" -- src/lib/post-logic.ts src/lib/posts.ts tests/post-logic.test.mjs package.json
```

---

### Task 2: 相対 `.md` リンク書き換えプラグインの実装と `svelte.config.js` 接続

**Files:**
- Create: `src/lib/remark-rewrite-md-links.js`
- Modify: `svelte.config.js`
- Test: `tests/remark-rewrite-md-links.test.mjs`

**Interfaces:**
- Produces (`src/lib/remark-rewrite-md-links.js`):
  - `export function rewriteInternalMdHref(href)` (`string -> string`)
  - `export function remarkRewriteMdLinks()` (unified v9 / mdsvex 0.12 compatible remark plugin returning `(tree) => void`)

- [ ] **Step 1: `tests/remark-rewrite-md-links.test.mjs` に失敗するテストを書く**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { remarkRewriteMdLinks, rewriteInternalMdHref } from '../src/lib/remark-rewrite-md-links.js';

test('rewriteInternalMdHref rewrites relative and root .md links while preserving anchors/queries', () => {
	assert.equal(rewriteInternalMdHref('./two-hop-links.md'), '/two-hop-links');
	assert.equal(rewriteInternalMdHref('two-hop-links.md'), '/two-hop-links');
	assert.equal(rewriteInternalMdHref('/two-hop-links.md'), '/two-hop-links');
	assert.equal(rewriteInternalMdHref('./two-hop-links.md#overview'), '/two-hop-links#overview');
	assert.equal(rewriteInternalMdHref('./two-hop-links.md?ref=1#top'), '/two-hop-links?ref=1#top');
});

test('rewriteInternalMdHref leaves external URLs, anchors, non-md assets, and clean slugs untouched', () => {
	assert.equal(rewriteInternalMdHref('https://github.com/outoffuel/repo/blob/main/README.md'), 'https://github.com/outoffuel/repo/blob/main/README.md');
	assert.equal(rewriteInternalMdHref('mailto:test@example.com'), 'mailto:test@example.com');
	assert.equal(rewriteInternalMdHref('#section-1'), '#section-1');
	assert.equal(rewriteInternalMdHref('/two-hop-links'), '/two-hop-links');
	assert.equal(rewriteInternalMdHref('./diagram.png'), './diagram.png');
});

test('remarkRewriteMdLinks walks nested AST nodes and rewrites link urls only', () => {
	const tree = {
		type: 'root',
		children: [
			{
				type: 'blockquote',
				children: [
					{
						type: 'paragraph',
						children: [
							{ type: 'link', url: './two-hop-links.md#sec', children: [{ type: 'text', value: '2-hop' }] },
							{ type: 'image', url: './pic.md', alt: 'ignored' }
						]
					}
				]
			}
		]
	};
	const transform = remarkRewriteMdLinks();
	transform(tree);
	assert.equal(tree.children[0].children[0].children[0].url, '/two-hop-links#sec');
	assert.equal(tree.children[0].children[0].children[1].url, './pic.md');
});
```

- [ ] **Step 2: テストを実行して失敗を確認する**

Run: `node --test tests/remark-rewrite-md-links.test.mjs`
Expected: FAIL (`Cannot find module '../src/lib/remark-rewrite-md-links.js'`)

- [ ] **Step 3: `src/lib/remark-rewrite-md-links.js` を実装し、`svelte.config.js` に接続する**

- `rewriteInternalMdHref(href)`: 外部プロトコル（`/^[a-z][a-z0-9+.-]*:/i`）や `#` 始まり、または `.md` で終わらないパス（クエリ/ハッシュ手前が `.md` でないもの）はそのまま返す。該当する内部 `.md` パス（先頭 `./` や `/` を正規化、`../` を含む上位参照は安全のため変換しない）は `/<slug><suffix>` へ書き換える。
- `remarkRewriteMdLinks()`: 外部依存なしで `node.children` を再帰走査し、`node.type === 'link' && typeof node.url === 'string'` のとき `node.url = rewriteInternalMdHref(node.url)` を実行。
- `svelte.config.js`: `import { remarkRewriteMdLinks } from './src/lib/remark-rewrite-md-links.js';` を追加し、`mdsvex({ extensions: ['.md', '.svx'], remarkPlugins: [remarkRewriteMdLinks] })` とする。

- [ ] **Step 4: テスト・型チェック・ビルドで動作を確認する**

Run: `npm test && npm run check && npm run build`
Expected: 全テスト PASS、`svelte-check` 0 errors、ビルド成功

- [ ] **Step 5: コミットする**

```bash
git add -- src/lib/remark-rewrite-md-links.js svelte.config.js tests/remark-rewrite-md-links.test.mjs
git commit -m "feat: rewrite relative internal .md links to site routes in mdsvex" -- src/lib/remark-rewrite-md-links.js svelte.config.js tests/remark-rewrite-md-links.test.mjs
```

---

### Task 3: Selenized Light × M3 × DADS テーマトークン＆View Transitions 基盤

**Files:**
- Create: `src/lib/styles/theme.css`
- Modify: `src/app.html`
- Create: `src/lib/view-transition.ts`

**Interfaces:**
- Produces (`src/lib/styles/theme.css`):
  - CSS custom properties (`:root`): `--md-surface`, `--md-surface-container`, `--md-surface-container-low`, `--md-surface-container-lowest`, `--md-surface-card-hover`, `--md-on-surface`, `--md-on-surface-body`, `--md-on-surface-variant`, `--md-outline`, `--md-outline-variant`, `--md-primary`, `--md-primary-container`, `--md-on-primary-container`, `--hop1-bg`, `--hop1-fg`, `--hop2-bg`, `--hop2-fg`, `--pin-bg`, `--pin-fg`, `--pin-accent`, `--sns-bg`, `--sns-fg`, `--dads-notice-bg`, `--dads-notice-border`, `--dads-focus`, `--font-sans`, `--font-mono`, `--radius-card` (`16px`), `--radius-sheet` (`20px`), `--radius-chip` (`8px`).
  - Reusable DADS utility styles (`.dads-notice`, `.dads-disclosure`, `.dads-support-text`) and `::view-transition-old(active-note-card)` / `::view-transition-new(active-note-card)` (`240ms cubic-bezier(0.2, 0, 0, 1)`) + `prefers-reduced-motion: reduce` guard.
- Produces (`src/lib/view-transition.ts`):
  - `export function setActiveTransitionCard(id: string | null): void`
  - `export function getActiveTransitionCard(): string | null`
  - `export function setupCardViewTransitions(): void`

- [ ] **Step 1: `src/app.html` に `Noto Sans JP` / `Noto Sans Mono` の非ブロッキング読み込みを追加する**

`<head>` 内に `fonts.googleapis.com` / `fonts.gstatic.com` への `preconnect` と `Noto Sans JP:wght@400;500;700` および `Noto Sans Mono:wght@400;600` の `display=swap` リンクを追加し、`%sveltekit.head%` は維持する。

- [ ] **Step 2: `src/lib/styles/theme.css` を作成する**

Global Constraints の正確なカラー値・タイポグラフィ（`16px` 本文、`line-height: 1.7`、`:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }`、リンク下線標準）と DADS 注記スタイル・View Transitions スタイルを定義する。

- [ ] **Step 3: `src/lib/view-transition.ts` を実装する**

SvelteKit の `onNavigate` を使い、以下を行う：
- `typeof document === 'undefined' || !('startViewTransition' in document)` または `window.matchMedia('(prefers-reduced-motion: reduce)').matches` のときは何もしない。
- 遷移前（`from` → `to`）：
  - `to.route.id === '/[id]'` のとき：対象 ID（`to.params?.id`）の `[data-note-card="${id}"]`（クリック時に記録した ID または一致要素）に一時的に `view-transition-name: active-note-card` を付与。
  - `from?.route.id === '/[id]' && to?.route.id === '/'` のとき：現在の `[data-note-sheet]` に一時的に `view-transition-name: active-note-card` を付与し、遷移後に一覧上の `[data-note-card="${from.params?.id}"]` へ付け替えて収束させる。
- `document.startViewTransition` の完了（`finished`）後に、すべての `view-transition-name` をクリアして後続遷移と干渉しないようにする。

- [ ] **Step 4: 型チェックとビルドを確認する**

Run: `npm run check && npm run build`
Expected: `svelte-check` 0 errors、ビルド成功

- [ ] **Step 5: コミットする**

```bash
git add -- src/app.html src/lib/styles/theme.css src/lib/view-transition.ts
git commit -m "feat: add Selenized Light M3/DADS theme tokens and View Transitions helper" -- src/app.html src/lib/styles/theme.css src/lib/view-transition.ts
```

---

### Task 4: 共通レイアウト（`#sns` 自動ヘッダー）と Scrapbox 風 M3 カードコンポーネント

**Files:**
- Modify: `src/routes/+layout.svelte`
- Modify: `src/lib/Card.svelte`

**Interfaces:**
- Consumes: `snsPosts` from `$lib/posts`, `$lib/styles/theme.css`, `setupCardViewTransitions` & `setActiveTransitionCard` from `$lib/view-transition`.
- Produces (`src/lib/Card.svelte` props):
  - `export let post: Post;`
  - `export let hop: HopType | undefined = undefined;`
  - `export let via: string[] = [];`
  - `export let compact = false;`

- [ ] **Step 1: `src/routes/+layout.svelte` を Selenized Light × M3 Top App Bar＋`#sns` 自動ボタンへ刷新する**

- `$lib/styles/theme.css` をインポートし、`setupCardViewTransitions()` を呼び出す。
- ヘッダー左に `▣ outoffuel` ブランドリンク（`/`）、右に `snsPosts` から生成するボタン群を配置：
  - `snsPost.externalUrl` がある場合：`<a href={snsPost.externalUrl} target="_blank" rel="noopener noreferrer" class="sns-link">{snsPost.title} <span aria-hidden="true">↗</span></a>`（スクリーンリーダー用に別タブ表記を意識した適切なラベル）。
  - `snsPost.externalUrl` が無い場合：`<a href="/{snsPost.id}" class="sns-link">{snsPost.title}</a>`（`↗`・`target="_blank"` なし）。
- ハンバーガーメニューは設けない。モバイル幅でもタップ高さ 40px 以上・折り返し可能なコンパクト配置にする。
- フッターも Selenized Light サーフェス・最小 `14px`・コントラスト 4.5:1 以上に統一する。

- [ ] **Step 2: `src/lib/Card.svelte` を Selenized Light × M3 × DADS 対応へ刷新する**

- `<a href="/{post.id}" data-note-card={post.id} on:click={() => setActiveTransitionCard(post.id)} ...>` とする。
- 全テキスト（バッジ・タグ・日付・本文プレビュー）を **`14px`（`0.875rem`）以上**、タイトルを **`16px`（`1rem`）** に設定。
- `post.isPinned` のとき左ボーダー `4px solid var(--pin-accent)` と `📌 #pin` バッジ、`post.isSns` のとき `🔗 #sns` バッジ、`hop` 指定時に `1-hop` / `2-hop` バッジと `via` バッジを表示。
- ホバーは派手な `translateY` 浮き上がりを廃止し、背景 `--md-surface-card-hover`＋ボーダー `--md-primary` の静かな M3 ステート変化にする。
- `compact` が `true` のとき、`@media (max-width: 639px)` では本文プレビュー（`.card-preview`）とフッターのタグ一覧・日付を非表示にし、「バッジ＋タイトル（最大 3 行）＋経由情報」の 2 列向きコンパクト表示にする。

- [ ] **Step 3: 型チェックとビルドを確認する**

Run: `npm run check && npm run build`
Expected: `svelte-check` 0 errors、ビルド成功

- [ ] **Step 4: コミットする**

```bash
git add -- src/routes/+layout.svelte src/lib/Card.svelte
git commit -m "feat: redesign layout header with auto #sns buttons and M3/DADS Card" -- src/routes/+layout.svelte src/lib/Card.svelte
```

---

### Task 5: トップページ（1/2画面ヒーロー＋M3 チップバー）＆記事詳細ページ（DADS 注記＋2列関連リスト）

**Files:**
- Modify: `src/routes/+page.svelte`
- Modify: `src/routes/[id]/+page.svelte`

**Interfaces:**
- Consumes: `Card` from `$lib/Card.svelte`, `getAllTags`, `getPostById`, `getRelatedPosts`, `posts`, `searchPosts` from `$lib/posts`.

- [ ] **Step 1: `src/routes/+page.svelte` を 1/2 画面ウェルカムヒーロー＋M3 フィルターチップバー＋モバイル 1 列一覧へ刷新する**

- **コンパクトなウェルカムヒーロー（`border-radius: 20px`, 背景 `--md-surface-container-low`）**：
  - サイト名（`outoffuel's notes`）＋ページ数（`{posts.length} ページ`）、1〜2 行の説明文。
  - DADS ディスクロージャー（`<details class="dads-disclosure"><summary>このサイトの歩き方（#pin・#sns・2-hop リンク）</summary>...</details>`）。
  - リアルタイム検索入力欄（角丸ピル型、`16px`）＋クリアボタン＋ DADS サポートテキスト（`14px`：「※ スペース区切りで AND 検索できます。カードをクリックすると拡大して記事が開きます。」）。
  - 横長画面でヒーローが画面高さの 1/2 以内に収まり、初期表示下部にカード一覧が見える余白・密度にする。
- **M3 フィルターチップバー（モバイル最適化）**：
  - デスクトップ（`>= 640px`）：通常どおり複数行折り返しで全チップ表示。
  - モバイル（`< 640px`）：
    - デフォルトは 1 行横スクロール（`flex-wrap: nowrap; overflow-x: auto;`、スクロールバー非表示）。
    - 横スクロール可能な端には blur ではなく **CSS `mask-image: linear-gradient(...)` の穏やかなフェードマスク**を適用（スクロール位置に応じて左右端フェードを動的制御、または右端フェード）。個別チップの長すぎる名前は `max-width: 14rem; overflow: hidden; text-overflow: ellipsis;` で保護。
    - タグ数が閾値（例：モバイルで 5 個超、または要素の `scrollWidth > clientWidth` で横オーバーフロー検知）を超える場合は、右端に **`▾` / `▴` 展開トグルボタン**（最小 `44px × 44px`、`aria-expanded={tagsExpanded}`、`aria-label` 付き）を表示し、タップで全タグを複数行折り返し展開／1 行へ格納できるようにする。
- **トップカード一覧**：
  - デスクトップ：`repeat(auto-fill, minmax(280px, 1fr))`
  - モバイル（`< 640px`）：**1 列表示（`grid-template-columns: 1fr`、本文プレビューあり、`compact={false}`）**。

- [ ] **Step 2: `src/routes/[id]/+page.svelte` を DADS 記事シート＋`#sns` 外部リンクボタン＋モバイル 2 列関連リストへ刷新する**

- `<article class="scrapbox-page" data-note-sheet={post.id}>` とし、Selenized Light カード面・`border-radius: 20px`・DADS タイポグラフィ（本文 `16px`・行間 `1.75`・段落間余白・下線リンク・コードブロック・`blockquote` を DADS 注釈ブロック・`<details>` を DADS ディスクロージャーとしてスタイル統一）。
- `post.isPinned` / `post.isSns` バッジをヘッダーに表示し、`post.isSns && post.externalUrl` のときは記事ヘッダー内に明確な外部リンクボタン（`{post.title} を開く ↗`, `target="_blank" rel="noopener noreferrer"`）を配置。
- 下部の 1-hop / 2-hop セクションで `<Card post={item.post} hop="1-hop" via={item.via} compact={true} />` を使用。
- 関連カードのグリッド：デスクトップ `repeat(auto-fill, minmax(260px, 1fr))`、モバイル（`< 640px`）は **2 列表示（`grid-template-columns: repeat(2, minmax(0, 1fr))`, `gap: 0.75rem`）**。

- [ ] **Step 3: 型チェックとビルドを確認する**

Run: `npm run check && npm run build`
Expected: `svelte-check` 0 errors、ビルド成功

- [ ] **Step 4: コミットする**

```bash
git add -- src/routes/+page.svelte src/routes/[id]/+page.svelte
git commit -m "feat: implement compact hero, M3 chip bar, DADS article page, and mobile 2-col related cards" -- src/routes/+page.svelte src/routes/[id]/+page.svelte
```

---

### Task 6: サンプル Markdown 整備（`#pin` / `#sns` / 相対 `.md` リンク / DADS 注記）＆全体検証

**Files:**
- Modify: `src/posts/sveltekit-scrapbox.md`
- Create: `src/posts/github.md`
- Create: `src/posts/bluesky.md`
- Create: `src/posts/nostr.md`

- [ ] **Step 1: `src/posts/sveltekit-scrapbox.md` を更新する**

- フロントマター `tags` に `pin` を追加し、フロントマターの `links` は省略または最小限にして本文中の相対 `.md` リンク（`[2-hop Linkが思考を繋げる仕組み](./two-hop-links.md)`、`[GitHub Pagesとadapter-staticによるSSG構成](./static-site-generation.md)`、`[GitHub](./github.md)`）から自動抽出＆自動書き換えが機能する実例にする。
- DADS 注釈ブロック（`> ※ 注記：...`）と DADS ディスクロージャー（`<details><summary>...</summary>...</details>`）の実例を本文に追加する。

- [ ] **Step 2: `#sns` サンプル記事 3 件を作成する**

- `src/posts/github.md`：`tags: [sns]`、`url: https://github.com/outoffuel`（フロントマター `url` 優先の実例）
- `src/posts/bluesky.md`：`tags: [sns]`、フロントマター `url` なしで本文に `https://bsky.app/profile/outoffuel.github.io` を記述（本文 URL 自動抽出の実例＋`.well-known/atproto-did` への言及）
- `src/posts/nostr.md`：`tags: [SNS, PKM]`、本文に `https://njump.me/outoffuel.github.io` を記述（大文字 `#SNS`＋トピックタグ＋`.well-known/nostr.json` への言及）

- [ ] **Step 3: テスト・型チェック・静的ビルド・出力検証を一括実行する**

Run:
1. `npm test` → 全ユニットテスト PASS
2. `npm run check` → `svelte-check found 0 errors and 0 warnings`
3. `npm run build` → `Wrote site to "build" ✔ done`
4. 出力検証コマンド：
   - `ls -la build` で `index.html`, `404.html`, `.nojekyll`, `.well-known/`, `github.html`, `bluesky.html`, `nostr.html`, `sveltekit-scrapbox.html` が存在し、**`build/*.md` が 0 件であること**を確認
   - `build/sveltekit-scrapbox.html` に `href="/two-hop-links"`（相対 `.md` 書き換え結果）と `1-hop` / `2-hop`（`nostr` 等が `#sns` 経由で 2-hop に現れること）が含まれることを確認
   - `build/index.html` にヘッダーの `GitHub` / `Bluesky` / `Nostr` 外部リンクボタンと `📌` ピン留めカードが含まれることを確認

- [ ] **Step 4: コミットする**

```bash
git add -- src/posts/sveltekit-scrapbox.md src/posts/github.md src/posts/bluesky.md src/posts/nostr.md
git commit -m "content: add #pin and #sns sample notes demonstrating relative .md links and DADS notes" -- src/posts/sveltekit-scrapbox.md src/posts/github.md src/posts/bluesky.md src/posts/nostr.md
```
