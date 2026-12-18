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

test('removeFrontmatterAndCode ignores tilde fences, 4-backtick fences, and --- inside YAML values', () => {
	const raw = [
		'---',
		'title: "Alpha --- Beta"',
		'---',
		'Real [B](./b.md)',
		'````md',
		'```',
		'[fake-four](./c.md)',
		'https://fake-four.example',
		'```',
		'````',
		'~~~md',
		'[fake-tilde](./d.md)',
		'https://fake-tilde.example',
		'~~~',
		'Real URL: https://real.example/profile'
	].join('\n');
	const valid = new Set(['a', 'b', 'c', 'd']);
	assert.deepEqual(extractInternalLinks(raw, valid, 'a'), ['b']);
	assert.equal(extractExternalUrl(raw), 'https://real.example/profile');
});
