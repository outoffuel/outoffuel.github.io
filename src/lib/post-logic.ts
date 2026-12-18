import type { Component } from 'svelte';

export interface PostMetadata {
	title: string;
	date: string;
	tags: string[];
	links: string[];
	summary?: string;
	url?: string;
}

export interface Post {
	id: string;
	title: string;
	date: string;
	tags: string[];
	links: string[];
	summary: string;
	content: string;
	externalUrl?: string;
	isPinned: boolean;
	isSns: boolean;
	component?: Component;
}

export interface RawPostInput {
	id: string;
	metadata?: Partial<PostMetadata>;
	raw: string;
	component?: Component;
}

export type HopType = '1-hop' | '2-hop';

export interface RelatedPost {
	post: Post;
	hop: HopType;
	/** 1-hopの場合は直接の繋がり理由、2-hopの場合は経由したノート名 */
	via: string[];
}

export interface RelatedPostsResult {
	oneHop: RelatedPost[];
	twoHop: RelatedPost[];
}

function stripFrontmatter(raw: string): string {
	return raw.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
}

function stripFencedCodeBlocks(text: string): string {
	const lines = text.split(/\r?\n/);
	const kept: string[] = [];
	let fenceChar: '`' | '~' | null = null;
	let fenceLen = 0;

	for (const line of lines) {
		if (!fenceChar) {
			const openMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
			if (openMatch) {
				fenceChar = openMatch[1][0] as '`' | '~';
				fenceLen = openMatch[1].length;
				continue;
			}
			kept.push(line);
		} else {
			const closeRe = new RegExp(`^\\s{0,3}${fenceChar}{${fenceLen},}\\s*$`);
			if (closeRe.test(line)) {
				fenceChar = null;
				fenceLen = 0;
			}
		}
	}

	return kept.join('\n');
}

function removeFrontmatterAndCode(raw: string): string {
	const withoutFrontmatter = stripFrontmatter(raw);
	const withoutFences = stripFencedCodeBlocks(withoutFrontmatter);
	return withoutFences.replace(/`+[^`]*`+/g, ' ');
}

/**
 * Markdownの生テキストからフロントマターとMarkdown記法を除去し、
 * 検索・プレビュー用のプレーンテキストを生成する
 */
export function stripMarkdown(raw: string): string {
	return stripFencedCodeBlocks(stripFrontmatter(raw))
		.replace(/`([^`]+)`/g, '$1')
		.replace(/!\[.*?\]\(.*?\)/g, '')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/[*_~>-]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export function hasTag(post: Pick<Post, 'tags'>, tagName: string): boolean {
	const target = tagName.trim().toLowerCase();
	return post.tags.some((t) => t.trim().toLowerCase() === target);
}

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|svg|webp|avif|ico)$/i;
const EXTERNAL_PROTO_RE = /^[a-z][a-z0-9+.-]*:/i;

/**
 * 本文中の標準 Markdown リンク（[label](./slug.md), [label](/slug) 等）から
 * 実在するサイト内記事 ID を重複なく抽出する（コード・画像・外部リンク・自己リンクは除外）
 */
export function extractInternalLinks(
	raw: string,
	validIds: Set<string>,
	selfId: string
): string[] {
	const cleaned = removeFrontmatterAndCode(raw);
	const linkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
	const found: string[] = [];
	const seen = new Set<string>();

	for (const match of cleaned.matchAll(linkRe)) {
		const href = match[1]?.trim() ?? '';
		if (!href || href.startsWith('#') || EXTERNAL_PROTO_RE.test(href)) {
			continue;
		}
		const withoutHashQuery = href.split(/[?#]/)[0] ?? '';
		if (!withoutHashQuery || IMAGE_EXT_RE.test(withoutHashQuery) || withoutHashQuery.startsWith('..')) {
			continue;
		}
		const normalized = withoutHashQuery
			.replace(/^\.\//, '')
			.replace(/^\/+/, '')
			.replace(/\/+$/, '')
			.replace(/\.md$/i, '');

		if (normalized && normalized !== selfId && validIds.has(normalized) && !seen.has(normalized)) {
			seen.add(normalized);
			found.push(normalized);
		}
	}

	return found;
}

/**
 * #sns 記事用の外部 URL を抽出する（フロントマター url 優先、無ければ本文先頭の http(s) URL）
 */
export function extractExternalUrl(raw: string, frontmatterUrl?: string): string | undefined {
	if (typeof frontmatterUrl === 'string') {
		const trimmed = frontmatterUrl.trim();
		if (/^https?:\/\//i.test(trimmed)) {
			return trimmed;
		}
	}

	const cleaned = removeFrontmatterAndCode(raw);
	const urlMatch = cleaned.match(/https?:\/\/[^\s<>)"'\]）】」』、。]+/i);
	if (!urlMatch) return undefined;

	const candidate = urlMatch[0].replace(/[.,;:!?]+$/, '');
	return /^https?:\/\/.+/i.test(candidate) ? candidate : undefined;
}

export function buildPosts(inputs: RawPostInput[]): Post[] {
	const validIds = new Set(inputs.map((item) => item.id));

	return inputs
		.map((item) => {
			const meta = item.metadata ?? {};
			const tags = Array.isArray(meta.tags) ? meta.tags.map((t) => String(t).trim()).filter(Boolean) : [];
			const frontmatterLinks = Array.isArray(meta.links)
				? meta.links.map((l) => String(l).trim()).filter((l) => l && l !== item.id && validIds.has(l))
				: [];
			const bodyLinks = extractInternalLinks(item.raw, validIds, item.id);
			const links = Array.from(new Set([...frontmatterLinks, ...bodyLinks]));
			const plainText = stripMarkdown(item.raw);
			const isPinned = hasTag({ tags }, 'pin');
			const isSns = hasTag({ tags }, 'sns');
			const externalUrl = isSns ? extractExternalUrl(item.raw, meta.url) : undefined;

			return {
				id: item.id,
				title: meta.title ?? item.id,
				date: meta.date ?? '2026-01-01',
				tags,
				links,
				summary: meta.summary ?? plainText.slice(0, 120),
				content: plainText,
				externalUrl,
				isPinned,
				isSns,
				component: item.component
			};
		})
		.sort((a, b) => {
			if (a.isPinned !== b.isPinned) {
				return a.isPinned ? -1 : 1;
			}
			return b.date.localeCompare(a.date);
		});
}

export function getSnsPosts(allPosts: Post[]): Post[] {
	return allPosts.filter((p) => p.isSns);
}

/**
 * 大文字・小文字を区別せずユニークなタグ一覧を取得する（#pin があれば先頭、他はアルファベット順）
 */
export function getAllTagsFrom(allPosts: Post[]): string[] {
	const canonicalByLower = new Map<string, string>();
	for (const post of allPosts) {
		for (const tag of post.tags) {
			const lower = tag.toLowerCase();
			const existing = canonicalByLower.get(lower);
			if (!existing) {
				canonicalByLower.set(lower, tag);
			} else if (tag === lower && existing !== lower) {
				canonicalByLower.set(lower, tag);
			}
		}
	}

	return Array.from(canonicalByLower.entries())
		.sort(([lowerA], [lowerB]) => {
			if (lowerA === 'pin' && lowerB !== 'pin') return -1;
			if (lowerB === 'pin' && lowerA !== 'pin') return 1;
			return lowerA.localeCompare(lowerB);
		})
		.map(([, display]) => display);
}

function getDirectConnections(postA: Post, postB: Post): string[] {
	if (postA.id === postB.id) return [];

	const reasons: string[] = [];

	if (postA.links.includes(postB.id)) {
		reasons.push('直接リンク');
	} else if (postB.links.includes(postA.id)) {
		reasons.push('被リンク');
	}

	const tagsB = new Map<string, string>();
	for (const tag of postB.tags) {
		const lower = tag.toLowerCase();
		if (lower !== 'pin' && !tagsB.has(lower)) {
			tagsB.set(lower, tag);
		}
	}

	const addedShared = new Set<string>();
	for (const tag of postA.tags) {
		const lower = tag.toLowerCase();
		if (lower === 'pin' || addedShared.has(lower)) continue;
		if (tagsB.has(lower)) {
			addedShared.add(lower);
			const label = tag === lower ? tag : (tagsB.get(lower) === lower ? lower : tag);
			reasons.push(`#${label}`);
		}
	}

	return reasons;
}

export function getRelatedPostsFor(allPosts: Post[], targetId: string): RelatedPostsResult {
	const target = allPosts.find((p) => p.id === targetId);
	if (!target) {
		return { oneHop: [], twoHop: [] };
	}

	const oneHop: RelatedPost[] = [];
	const oneHopIds = new Set<string>();

	for (const candidate of allPosts) {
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

	const twoHopMap = new Map<string, { post: Post; viaSet: Set<string> }>();

	for (const firstHopItem of oneHop) {
		const bridgePost = firstHopItem.post;
		for (const candidate of allPosts) {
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

export function searchPostsFrom(
	allPosts: Post[],
	query: string,
	activeTag: string | null = null
): Post[] {
	const normalizedQuery = query.trim().toLowerCase();
	const keywords = normalizedQuery ? normalizedQuery.split(/\s+/) : [];

	return allPosts.filter((post) => {
		if (activeTag && !hasTag(post, activeTag)) {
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
