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
	assert.equal(
		rewriteInternalMdHref('https://github.com/outoffuel/repo/blob/main/README.md'),
		'https://github.com/outoffuel/repo/blob/main/README.md'
	);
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
							{
								type: 'link',
								url: './two-hop-links.md#sec',
								children: [{ type: 'text', value: '2-hop' }]
							},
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
