import { posts } from '$lib/posts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => {
	return posts.map((post) => ({ id: post.id }));
};

