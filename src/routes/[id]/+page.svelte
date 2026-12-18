<script lang="ts">
	import { page } from '$app/stores';
	import Card from '$lib/Card.svelte';
	import { getPostById, getRelatedPosts } from '$lib/posts';

	$: postId = $page.params.id ?? '';
	$: post = getPostById(postId);
	$: related = getRelatedPosts(postId);
	$: topicTags = post
		? post.tags.filter((t) => {
				const lower = t.toLowerCase();
				return lower !== 'pin' && lower !== 'sns';
			})
		: [];
</script>

<svelte:head>
	<title>{post ? `${post.title} — outoffuel` : 'Not Found — outoffuel'}</title>
</svelte:head>

<div class="breadcrumb">
	<a href="/" class="back-link">← ノート一覧へ戻る</a>
</div>

{#if post}
	<article class="scrapbox-page" data-note-sheet={post.id}>
		<header class="page-header">
			<div class="page-meta">
				<time datetime={post.date} class="page-date">{post.date}</time>
				<span class="page-id">/{post.id}</span>
			</div>

			<h1 class="page-title">{post.title}</h1>

			<div class="page-badges">
				{#if post.isPinned}
					<span class="pill pill-pin">📌 #pin</span>
				{/if}
				{#if post.isSns}
					<span class="pill pill-sns">🔗 #sns</span>
				{/if}
				{#each topicTags as tag}
					<span class="pill pill-topic">#{tag}</span>
				{/each}
			</div>

			{#if post.isSns && post.externalUrl}
				<div class="external-cta-wrap">
					<a
						href={post.externalUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="external-cta"
						aria-label={`${post.title} を開く（新しいタブで開く）`}
					>
						<span>{post.title} を開く</span>
						<span aria-hidden="true">↗</span>
					</a>
				</div>
			{/if}
		</header>

		<div class="markdown-body">
			{#if post.component}
				<svelte:component this={post.component} />
			{:else}
				<p>{post.content}</p>
			{/if}
		</div>
	</article>

	<section class="related-network" aria-label="関連ノート">
		<div class="hop-section">
			<div class="hop-header">
				<span class="hop-indicator one-hop-dot" aria-hidden="true"></span>
				<h2 class="hop-title">1-hop Links（直接関連）</h2>
				<span class="hop-count">{related.oneHop.length}</span>
			</div>
			<p class="hop-description">
				この記事と直接リンクしている、または同じタグを共有しているノートです。
			</p>

			{#if related.oneHop.length > 0}
				<div class="related-grid">
					{#each related.oneHop as item (item.post.id)}
						<Card post={item.post} hop="1-hop" via={item.via} compact={true} />
					{/each}
				</div>
			{:else}
				<p class="empty-hop">直接関連するノートはありません。</p>
			{/if}
		</div>

		<div class="hop-section">
			<div class="hop-header">
				<span class="hop-indicator two-hop-dot" aria-hidden="true"></span>
				<h2 class="hop-title">2-hop Links（間接関連）</h2>
				<span class="hop-count">{related.twoHop.length}</span>
			</div>
			<p class="hop-description">
				1-hop のノートを経由して繋がっている「リンク先のリンク先」のノートです。
			</p>

			{#if related.twoHop.length > 0}
				<div class="related-grid">
					{#each related.twoHop as item (item.post.id)}
						<Card post={item.post} hop="2-hop" via={item.via} compact={true} />
					{/each}
				</div>
			{:else}
				<p class="empty-hop">2-hop で関連するノートはありません。</p>
			{/if}
		</div>
	</section>
{:else}
	<div class="not-found">
		<h1>ページが見つかりません</h1>
		<p>指定された ID（<code>{postId}</code>）のノートは存在しません。</p>
		<a href="/" class="back-btn">トップページへ戻る</a>
	</div>
{/if}

<style>
	.breadcrumb {
		margin-bottom: 0.9rem;
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		padding: 0.25rem 0.4rem;
		border-radius: 8px;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--md-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.back-link:hover {
		background-color: var(--md-surface-container);
	}

	.scrapbox-page {
		background-color: var(--md-surface-container-lowest);
		border: 1px solid var(--md-outline-variant);
		border-radius: var(--radius-sheet);
		padding: 2rem 2.25rem;
		margin-bottom: 2rem;
	}

	.page-header {
		border-bottom: 1px solid var(--md-outline-variant);
		padding-bottom: 1.25rem;
		margin-bottom: 1.5rem;
	}

	.page-meta {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
		font-family: var(--font-mono);
		margin-bottom: 0.5rem;
	}

	.page-title {
		margin: 0 0 0.85rem;
		font-size: 1.625rem;
		line-height: 1.4;
		color: var(--md-on-surface);
	}

	.page-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.pill {
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.4;
		padding: 0.2rem 0.65rem;
		border-radius: var(--radius-chip);
	}

	.pill-pin {
		background-color: var(--pin-bg);
		color: var(--pin-fg);
	}

	.pill-sns {
		background-color: var(--sns-bg);
		color: var(--sns-fg);
	}

	.pill-topic {
		background-color: var(--md-surface-container);
		color: var(--md-on-surface);
	}

	.external-cta-wrap {
		margin-top: 1rem;
	}

	.external-cta {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 44px;
		padding: 0.45rem 1.1rem;
		border-radius: 999px;
		background-color: var(--md-primary-container);
		color: var(--md-on-primary-container);
		font-size: 0.9375rem;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.external-cta:hover {
		background-color: var(--md-primary);
		color: #ffffff;
	}

	.markdown-body {
		line-height: 1.75;
		color: var(--md-on-surface-body);
		font-size: 1rem;
	}

	.markdown-body :global(h2) {
		font-size: 1.3125rem;
		line-height: 1.45;
		color: var(--md-on-surface);
		margin: 2rem 0 0.85rem;
		padding-bottom: 0.35rem;
		border-bottom: 1px solid var(--md-outline-variant);
	}

	.markdown-body :global(h3) {
		font-size: 1.125rem;
		line-height: 1.5;
		color: var(--md-on-surface);
		margin: 1.5rem 0 0.65rem;
	}

	.markdown-body :global(p) {
		margin: 0 0 1.25rem;
	}

	.markdown-body :global(ul),
	.markdown-body :global(ol) {
		margin: 0 0 1.25rem;
		padding-left: 1.5rem;
	}

	.markdown-body :global(li) {
		margin-bottom: 0.4rem;
	}

	.markdown-body :global(a) {
		color: var(--md-primary);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.markdown-body :global(a:hover) {
		background-color: var(--md-primary-container);
		color: var(--md-on-primary-container);
	}

	/* DADS Notice Block mapping for Markdown blockquotes */
	.markdown-body :global(blockquote) {
		margin: 1.25rem 0;
		padding: 0.9rem 1.1rem;
		background-color: var(--dads-notice-bg);
		border-left: 4px solid var(--dads-notice-border);
		border-radius: 0 10px 10px 0;
		font-size: 0.9375rem;
		line-height: 1.65;
		color: var(--md-on-surface-body);
	}

	.markdown-body :global(blockquote p:last-child) {
		margin-bottom: 0;
	}

	/* DADS Disclosure mapping for HTML <details> in Markdown */
	.markdown-body :global(details) {
		margin: 1.25rem 0;
		padding: 0.85rem 1rem;
		background-color: var(--md-surface-container-low);
		border: 1px solid var(--md-outline-variant);
		border-radius: 10px;
		font-size: 0.9375rem;
	}

	.markdown-body :global(summary) {
		cursor: pointer;
		font-weight: 600;
		color: var(--md-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.markdown-body :global(details[open] summary) {
		margin-bottom: 0.65rem;
	}

	.markdown-body :global(pre) {
		background-color: #103c48;
		color: #ece3cc;
		padding: 1rem 1.2rem;
		border-radius: 12px;
		overflow-x: auto;
		font-size: 0.875rem;
		line-height: 1.6;
		margin: 1.25rem 0;
	}

	.markdown-body :global(code) {
		font-family: var(--font-mono);
		background-color: var(--md-surface-container);
		color: var(--md-on-surface);
		padding: 0.12rem 0.35rem;
		border-radius: 4px;
		font-size: max(0.875rem, 0.9em);
	}

	.markdown-body :global(pre code) {
		background-color: transparent;
		color: inherit;
		padding: 0;
		font-size: 1em;
	}

	.related-network {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.hop-section {
		background-color: var(--md-surface-container);
		border: 1px solid var(--md-outline-variant);
		border-radius: var(--radius-sheet);
		padding: 1.35rem 1.4rem;
	}

	.hop-header {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin-bottom: 0.3rem;
	}

	.hop-indicator {
		width: 12px;
		height: 12px;
		border-radius: 3px;
		display: inline-block;
	}

	.one-hop-dot {
		background-color: var(--hop1-fg);
	}

	.two-hop-dot {
		background-color: var(--hop2-fg);
	}

	.hop-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 700;
		color: var(--md-on-surface);
	}

	.hop-count {
		background-color: var(--md-surface-container-lowest);
		color: var(--md-on-surface);
		border: 1px solid var(--md-outline-variant);
		font-size: 0.875rem;
		font-weight: 700;
		padding: 0.05rem 0.55rem;
		border-radius: 999px;
	}

	.hop-description {
		margin: 0 0 1rem;
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
	}

	.related-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1rem;
	}

	.empty-hop {
		margin: 0;
		font-size: 0.9375rem;
		color: var(--md-on-surface-variant);
	}

	.not-found {
		background-color: var(--md-surface-container-lowest);
		border: 1px solid var(--md-outline-variant);
		border-radius: var(--radius-sheet);
		padding: 2.5rem;
		text-align: center;
	}

	.back-btn {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-top: 1rem;
		background-color: var(--md-primary);
		color: #ffffff;
		padding: 0.55rem 1.25rem;
		border-radius: 999px;
		text-decoration: underline;
		font-weight: 600;
	}

	@media (max-width: 639px) {
		.scrapbox-page {
			padding: 1.35rem 1.1rem;
			border-radius: var(--radius-card);
		}

		.page-title {
			font-size: 1.375rem;
		}

		.hop-section {
			padding: 1.1rem 0.95rem;
			border-radius: var(--radius-card);
		}

		.related-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.7rem;
		}
	}
</style>
