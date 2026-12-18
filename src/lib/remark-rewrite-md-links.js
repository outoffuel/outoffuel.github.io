const EXTERNAL_PROTOCOL_RE = /^[a-z][a-z0-9+.-]*:/i;

/**
 * 内部の相対/ルート .md リンクをサイトルート（/<slug>）へ書き換える。
 * 外部 URL、アンカーのみ、非 .md パス、親ディレクトリ参照（..）はそのまま返す。
 * @param {string} href
 * @returns {string}
 */
export function rewriteInternalMdHref(href) {
	if (typeof href !== 'string' || !href) return href;
	if (href.startsWith('#') || EXTERNAL_PROTOCOL_RE.test(href)) {
		return href;
	}

	const match = href.match(/^([^?#]+)([?#].*)?$/);
	if (!match) return href;

	const rawPath = match[1];
	const suffix = match[2] ?? '';

	if (!/\.md$/i.test(rawPath) || rawPath.includes('..')) {
		return href;
	}

	const slug = rawPath
		.replace(/^\.\//, '')
		.replace(/^\/+/, '')
		.replace(/\.md$/i, '');

	if (!slug || slug.includes('/')) {
		return href;
	}

	return `/${slug}${suffix}`;
}

/**
 * @param {any} node
 */
function walk(node) {
	if (!node || typeof node !== 'object') return;
	if (node.type === 'link' && typeof node.url === 'string') {
		node.url = rewriteInternalMdHref(node.url);
	}
	if (Array.isArray(node.children)) {
		for (const child of node.children) {
			walk(child);
		}
	}
}

/**
 * mdsvex (unified v9) 互換の依存ゼロ remark プラグイン
 * @returns {(tree: any) => void}
 */
export function remarkRewriteMdLinks() {
	return (tree) => {
		walk(tree);
	};
}
