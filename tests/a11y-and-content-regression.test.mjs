import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('sveltekit-scrapbox.md quotes summary containing #sns so YAML does not strip it as a comment', () => {
	const md = readFileSync(new URL('../src/posts/sveltekit-scrapbox.md', import.meta.url), 'utf8');
	assert.match(md, /^summary:\s*['"].*#pin \/ #sns.*自動生成する静的ブログ。['"]$/m);
});

test('detail page enforces >= 14px code font-size and WCAG 2.5.3 Label in Name on #sns CTA', () => {
	const svelte = readFileSync(new URL('../src/routes/[id]/+page.svelte', import.meta.url), 'utf8');
	assert.match(svelte, /\.markdown-body :global\(code\)\s*\{[^}]*font-size:\s*max\(0\.875rem,\s*0\.9em\)/s);
	assert.match(svelte, /\.markdown-body :global\(pre code\)\s*\{[^}]*font-size:\s*1em/s);
	assert.match(svelte, /aria-label=\{\`\$\{post\.title\} を開く（新しいタブで開く）\`\}/);
});

test('mobile horizontal chip bar reserves >= 6px padding so 5px DADS focus outline is not clipped', () => {
	const page = readFileSync(new URL('../src/routes/+page.svelte', import.meta.url), 'utf8');
	assert.match(page, /@media \(max-width: 639px\)\s*\{[\s\S]*?\.tag-filter-bar\s*\{[^}]*padding:\s*6px/s);
});
