import type { Component } from 'svelte';

export interface PostMetadata {
	title: string;
	date: string;
	tags: string[];
	links: string[];
	summary?: string;
}

export interface Post {
	id: string;
	title: string;
	date: string;
	tags: string[];
	links: string[];
	summary: string;
	content: string;
	component?: Component;
}

export type HopType = '1-hop' | '2-hop';

export interface RelatedPost {
	post: Post;
	hop: HopType;
	/** 1-hopの場合は直接の繋がり理由、2-hopの場合は経由したノート名やタグ */
	via: string[];
}

export interface RelatedPostsResult {
	oneHop: RelatedPost[];
	twoHop: RelatedPost[];
}

interface MdsvexModule {
	default: Component;
	metadata?: Partial<PostMetadata>;
}

/**
 * Markdownの生テキストからフロントマターとMarkdown記法を除去し、
 * 検索・プレビュー用のプレーンテキストを生成する
 */
function stripMarkdown(raw: string): string {
	return raw
		.replace(/^---[\s\S]*?---\s*/, '') // YAML frontmatterを除去
		.replace(/```[\s\S]*?```/g, ' ') // コードブロックを除去
		.replace(/`([^`]+)`/g, '$1') // インラインコード
		.replace(/!\[.*?\]\(.*?\)/g, '') // 画像
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Markdownリンク
		.replace(/^#{1,6}\s+/gm, '') // 見出し記号
		.replace(/[*_~>-]/g, ' ') // 装飾記号
		.replace(/\s+/g, ' ')
		.trim();
}

// mdsvexモジュール（コンポーネント＋フロントマター）の読み込み
const mdModules = import.meta.glob<MdsvexModule>('/src/posts/*.md', { eager: true });

// 検索・本文プレビュー用の生Markdown文字列の読み込み
const rawModules = import.meta.glob<string>('/src/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

/**
 * 全記事データ（日付の新しい順）
 */
export const posts: Post[] = Object.entries(mdModules)
	.map(([path, mod]) => {
		const id = path.split('/').pop()?.replace(/\.md$/, '') ?? path;
		const meta = mod.metadata ?? {};
		const rawText = rawModules[path] ?? '';
		const plainText = stripMarkdown(rawText);

		return {
			id,
			title: meta.title ?? id,
			date: meta.date ?? '2026-01-01',
			tags: Array.isArray(meta.tags) ? meta.tags : [],
			links: Array.isArray(meta.links) ? meta.links : [],
			summary: meta.summary ?? plainText.slice(0, 120),
			content: plainText,
			component: mod.default
		};
	})
	.sort((a, b) => b.date.localeCompare(a.date));

/**
 * IDから記事を取得する
 */
export function getPostById(id: string): Post | undefined {
	return posts.find((p) => p.id === id);
}

/**
 * 全記事で使用されているユニークなタグ一覧を取得する
 */
export function getAllTags(): string[] {
	const tagSet = new Set<string>();
	for (const post of posts) {
		for (const tag of post.tags) {
			tagSet.add(tag);
		}
	}
	return Array.from(tagSet).sort();
}

/**
 * 2つの記事間の直接の繋がり（1-hopの理由）を判定して返す
 * - 双方向リンク（A -> B または B -> A）
 * - 共通タグ（#tag）
 */
function getDirectConnections(postA: Post, postB: Post): string[] {
	if (postA.id === postB.id) return [];

	const reasons: string[] = [];

	if (postA.links.includes(postB.id)) {
		reasons.push('直接リンク');
	} else if (postB.links.includes(postA.id)) {
		reasons.push('被リンク');
	}

	const sharedTags = postA.tags.filter((tag) => postB.tags.includes(tag));
	for (const tag of sharedTags) {
		reasons.push(`#${tag}`);
	}

	return reasons;
}

/**
 * 指定した記事IDに対する 1-hop（直接関連）および 2-hop（間接関連）の記事を計算する
 */
export function getRelatedPosts(targetId: string): RelatedPostsResult {
	const target = getPostById(targetId);
	if (!target) {
		return { oneHop: [], twoHop: [] };
	}

	const oneHop: RelatedPost[] = [];
	const oneHopIds = new Set<string>();

	// Step 1: 1-hop（直接リンク・被リンク・タグ共有）の抽出
	for (const candidate of posts) {
		if (candidate.id === target.id) continue;

		const reasons = getDirectConnections(target, candidate);
		if (reasons.length > 0) {
			oneHop.push({
				post: candidate,
				hop: '1-hop',
				via: reasons
			});
			oneHopIds.add(candidate.id);
		}
	}

	// Step 2: 2-hop（1-hop記事を介して繋がっている記事）の抽出
	const twoHopMap = new Map<string, { post: Post; viaSet: Set<string> }>();

	for (const firstHopItem of oneHop) {
		const bridgePost = firstHopItem.post;

		for (const candidate of posts) {
			// 自分自身および既に1-hopに含まれている記事は除外
			if (candidate.id === target.id || oneHopIds.has(candidate.id)) {
				continue;
			}

			const bridgeReasons = getDirectConnections(bridgePost, candidate);
			if (bridgeReasons.length > 0) {
				let entry = twoHopMap.get(candidate.id);
				if (!entry) {
					entry = { post: candidate, viaSet: new Set<string>() };
					twoHopMap.set(candidate.id, entry);
				}
				entry.viaSet.add(`via: ${bridgePost.title}`);
			}
		}
	}

	const twoHop: RelatedPost[] = Array.from(twoHopMap.values()).map(({ post, viaSet }) => ({
		post,
		hop: '2-hop',
		via: Array.from(viaSet)
	}));

	return { oneHop, twoHop };
}

/**
 * タイトル・本文・サマリー・タグによるインクリメンタル検索
 */
export function searchPosts(query: string, activeTag: string | null = null): Post[] {
	const normalizedQuery = query.trim().toLowerCase();
	const keywords = normalizedQuery ? normalizedQuery.split(/\s+/) : [];

	return posts.filter((post) => {
		if (activeTag && !post.tags.includes(activeTag)) {
			return false;
		}

		if (keywords.length === 0) {
			return true;
		}

		const searchableText = [
			post.title,
			post.summary,
			post.content,
			...post.tags.map((t) => `#${t}`)
		]
			.join(' ')
			.toLowerCase();

		return keywords.every((kw) => searchableText.includes(kw));
	});
}

