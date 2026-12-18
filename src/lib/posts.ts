import type { Component } from 'svelte';
import {
	buildPosts,
	getAllTagsFrom,
	getRelatedPostsFor,
	getSnsPosts,
	hasTag,
	searchPostsFrom,
	type HopType,
	type Post,
	type PostMetadata,
	type RawPostInput,
	type RelatedPost,
	type RelatedPostsResult
} from './post-logic';

export type { HopType, Post, PostMetadata, RawPostInput, RelatedPost, RelatedPostsResult };
export { hasTag };

interface MdsvexModule {
	default: Component;
	metadata?: Partial<PostMetadata>;
}

const mdModules = import.meta.glob<MdsvexModule>('/src/posts/*.md', { eager: true });

const rawModules = import.meta.glob<string>('/src/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const rawInputs: RawPostInput[] = Object.entries(mdModules).map(([path, mod]) => {
	const id = path.split('/').pop()?.replace(/\.md$/, '') ?? path;
	return {
		id,
		metadata: mod.metadata,
		raw: rawModules[path] ?? '',
		component: mod.default
	};
});

export const posts: Post[] = buildPosts(rawInputs);

export const snsPosts: Post[] = getSnsPosts(posts);

export function getPostById(id: string): Post | undefined {
	return posts.find((p) => p.id === id);
}

export function getAllTags(): string[] {
	return getAllTagsFrom(posts);
}

export function getRelatedPosts(targetId: string): RelatedPostsResult {
	return getRelatedPostsFor(posts, targetId);
}

export function searchPosts(query: string, activeTag: string | null = null): Post[] {
	return searchPostsFrom(posts, query, activeTag);
}
