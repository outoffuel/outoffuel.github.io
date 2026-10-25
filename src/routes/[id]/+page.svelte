<script lang="ts">
	import { page } from '$app/stores';
	import Card from '$lib/Card.svelte';
	import { getPostById, getRelatedPosts } from '$lib/posts';

	$: postId = $page.params.id ?? '';
	$: post = getPostById(postId);
	$: related = getRelatedPosts(postId);
</script>

<svelte:head>
	<title>{post ? `${post.title} — outoffuel` : 'Not Found — outoffuel'}</title>
</svelte:head>

<div class="breadcrumb">
	<a href="/" class="back-link">← ノート一覧へ戻る</a>
</div>

{#if post}
	<article class="scrapbox-page">
		<header class="page-header">
			<div class="page-meta">
				<time datetime={post.date} class="page-date">{post.date}</time>
				<span class="page-id">/{post.id}</span>
			</div>
			<h1 class="page-title">{post.title}</h1>

			<div class="page-tags">
				{#each post.tags as tag}
					<span class="tag-pill">#{tag}</span>
				{/each}
			</div>
		</header>

		<div class="markdown-body">
			{#if post.component}
				<svelte:component this={post.component} />
			{:else}
				<p>{post.content}</p>
			{/if}
		</div>
	</article>

	<section class="related-network">
		<div class="hop-section">
			<div class="hop-header">
				<span class="hop-indicator one-hop-dot"></span>
				<h2 class="hop-title">1-hop Links（直接関連）</h2>
				<span class="hop-count">{related.oneHop.length}</span>
			</div>
			<p class="hop-description">
				この記事と直接リンクしている、または同じタグを共有しているノートです。
			</p>

			{#if related.oneHop.length > 0}
				<div class="card-grid">
					{#each related.oneHop as item (item.post.id)}
						<Card post={item.post} hop="1-hop" via={item.via} />
					{/each}
				</div>
			{:else}
				<p class="empty-hop">直接関連するノートはありません。</p>
			{/if}
		</div>

		<div class="hop-section">
			<div class="hop-header">
				<span class="hop-indicator two-hop-dot"></span>
				<h2 class="hop-title">2-hop Links（間接関連）</h2>
				<span class="hop-count">{related.twoHop.length}</span>
			</div>
			<p class="hop-description">
				1-hopのノートを経由して繋がっている「リンク先のリンク先」のノートです。
			</p>

			{#if related.twoHop.length > 0}
				<div class="card-grid">
					{#each related.twoHop as item (item.post.id)}
						<Card post={item.post} hop="2-hop" via={item.via} />
					{/each}
				</div>
			{:else}
				<p class="empty-hop">2-hopで関連するノートはありません。</p>
			{/if}
		</div>
	</section>
{:else}
	<div class="not-found">
		<h1>ページが見つかりません</h1>
		<p>指定されたID（<code>{postId}</code>）のノートは存在しません。</p>
		<a href="/" class="back-btn">トップページへ戻る</a>
	</div>
{/if}

<style>
	.breadcrumb {
		margin-bottom: 1rem;
	}

	.back-link {
		display: inline-flex;
		align-items: center;
		font-size: 0.88rem;
		font-weight: 600;
		color: #0d9488;
		text-decoration: none;
	}

	.back-link:hover {
		text-decoration: underline;
	}

	.scrapbox-page {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 2rem 2.25rem;
		box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
		margin-bottom: 2.5rem;
	}

	.page-header {
		border-bottom: 1px solid #f1f5f9;
		padding-bottom: 1.25rem;
		margin-bottom: 1.5rem;
	}

	.page-meta {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.8rem;
		color: #94a3b8;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		margin-bottom: 0.5rem;
	}

	.page-title {
		margin: 0 0 0.9rem;
		font-size: 1.65rem;
		line-height: 1.35;
		color: #0f172a;
	}

	.page-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.tag-pill {
		font-size: 0.8rem;
		font-weight: 600;
		color: #0d9488;
		background: #f0fdfa;
		border: 1px solid #ccfbf1;
		padding: 0.18rem 0.6rem;
		border-radius: 6px;
	}

	.markdown-body {
		line-height: 1.8;
		color: #334155;
		font-size: 0.98rem;
	}

	.markdown-body :global(h2) {
		font-size: 1.28rem;
		color: #1e293b;
		margin: 1.8rem 0 0.75rem;
		padding-bottom: 0.35rem;
		border-bottom: 2px solid #f1f5f9;
	}

	.markdown-body :global(p) {
		margin: 0 0 1.1rem;
	}

	.markdown-body :global(ul),
	.markdown-body :global(ol) {
		margin: 0 0 1.2rem;
		padding-left: 1.5rem;
	}

	.markdown-body :global(li) {
		margin-bottom: 0.35rem;
	}

	.markdown-body :global(a) {
		color: #2b6cb0;
		text-decoration: none;
		font-weight: 600;
		border-bottom: 1px dashed #90cdf4;
	}

	.markdown-body :global(a:hover) {
		background: #ebf8ff;
	}

	.markdown-body :global(pre) {
		background: #1e293b;
		color: #f8fafc;
		padding: 1rem 1.2rem;
		border-radius: 8px;
		overflow-x: auto;
		font-size: 0.86rem;
		line-height: 1.55;
		margin: 1rem 0 1.25rem;
	}

	.markdown-body :global(code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		background: #f1f5f9;
		padding: 0.15rem 0.35rem;
		border-radius: 4px;
		font-size: 0.88em;
	}

	.markdown-body :global(pre code) {
		background: transparent;
		padding: 0;
	}

	.related-network {
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
	}

	.hop-section {
		background: #ebedf2;
		border-radius: 10px;
		padding: 1.35rem 1.4rem;
	}

	.hop-header {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin-bottom: 0.3rem;
	}

	.hop-indicator {
		width: 11px;
		height: 11px;
		border-radius: 3px;
		display: inline-block;
	}

	.one-hop-dot {
		background: #2b6cb0;
	}

	.two-hop-dot {
		background: #ed8936;
	}

	.hop-title {
		margin: 0;
		font-size: 1.08rem;
		font-weight: 700;
		color: #1e293b;
	}

	.hop-count {
		background: #cbd5e1;
		color: #1e293b;
		font-size: 0.75rem;
		font-weight: 700;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
	}

	.hop-description {
		margin: 0 0 1rem;
		font-size: 0.83rem;
		color: #64748b;
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 1rem;
	}

	.empty-hop {
		margin: 0;
		font-size: 0.86rem;
		color: #64748b;
		font-style: italic;
	}

	.not-found {
		background: #ffffff;
		border-radius: 10px;
		padding: 2.5rem;
		text-align: center;
	}

	.back-btn {
		display: inline-block;
		margin-top: 1rem;
		background: #0d9488;
		color: #ffffff;
		padding: 0.55rem 1.15rem;
		border-radius: 6px;
		text-decoration: none;
		font-weight: 600;
	}

	@media (max-width: 640px) {
		.scrapbox-page {
			padding: 1.35rem 1.15rem;
		}
		.page-title {
			font-size: 1.35rem;
		}
	}
</style>
