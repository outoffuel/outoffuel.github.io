<script lang="ts">
	import Card from '$lib/Card.svelte';
	import { getAllTags, posts, searchPosts } from '$lib/posts';

	let searchQuery = '';
	let selectedTag: string | null = null;

	const allTags = getAllTags();

	$: filteredPosts = searchPosts(searchQuery, selectedTag);

	function toggleTag(tag: string) {
		selectedTag = selectedTag === tag ? null : tag;
	}

	function clearFilters() {
		searchQuery = '';
		selectedTag = null;
	}
</script>

<svelte:head>
	<title>outoffuel — Scrapbox風個人ブログ</title>
</svelte:head>

<section class="hero-controls">
	<div class="search-bar-wrapper">
		<span class="search-icon" aria-hidden="true">🔍</span>
		<input
			type="search"
			class="search-input"
			placeholder="タイトル・本文・#タグでリアルタイム検索..."
			bind:value={searchQuery}
			aria-label="記事を検索"
		/>
		{#if searchQuery || selectedTag}
			<button type="button" class="clear-btn" on:click={clearFilters}>クリア</button>
		{/if}
	</div>

	<div class="tag-filter-bar">
		<button
			type="button"
			class="tag-chip"
			class:active={selectedTag === null}
			on:click={() => (selectedTag = null)}
		>
			すべて ({posts.length})
		</button>
		{#each allTags as tag}
			<button
				type="button"
				class="tag-chip"
				class:active={selectedTag === tag}
				on:click={() => toggleTag(tag)}
			>
				#{tag}
			</button>
		{/each}
	</div>
</section>

<section class="status-bar">
	<span class="result-count">
		{#if searchQuery || selectedTag}
			検索結果: <strong>{filteredPosts.length}</strong> 件
		{:else}
			全 <strong>{filteredPosts.length}</strong> 件のノート
		{/if}
	</span>
</section>

{#if filteredPosts.length > 0}
	<div class="card-grid">
		{#each filteredPosts as post (post.id)}
			<Card {post} />
		{/each}
	</div>
{:else}
	<div class="empty-state">
		<p class="empty-title">一致するノートが見つかりませんでした。</p>
		<p class="empty-desc">別のキーワードを試すか、フィルターをリセットしてください。</p>
		<button type="button" class="reset-btn" on:click={clearFilters}>すべて表示に戻す</button>
	</div>
{/if}

<style>
	.hero-controls {
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		padding: 1.15rem 1.25rem;
		margin-bottom: 1.25rem;
		box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
	}

	.search-bar-wrapper {
		position: relative;
		display: flex;
		align-items: center;
		margin-bottom: 0.9rem;
	}

	.search-icon {
		position: absolute;
		left: 0.9rem;
		font-size: 0.95rem;
		pointer-events: none;
	}

	.search-input {
		width: 100%;
		padding: 0.7rem 5rem 0.7rem 2.5rem;
		font-size: 0.95rem;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		background: #f8fafc;
		color: #0f172a;
		transition:
			border-color 0.15s ease,
			background-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.search-input:focus {
		outline: none;
		background: #ffffff;
		border-color: #0d9488;
		box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
	}

	.clear-btn {
		position: absolute;
		right: 0.55rem;
		background: #e2e8f0;
		border: none;
		border-radius: 6px;
		padding: 0.3rem 0.65rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: #334155;
		cursor: pointer;
	}

	.clear-btn:hover {
		background: #cbd5e1;
	}

	.tag-filter-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.tag-chip {
		border: 1px solid #e2e8f0;
		background: #f8fafc;
		color: #475569;
		font-size: 0.78rem;
		font-weight: 500;
		padding: 0.28rem 0.7rem;
		border-radius: 999px;
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.tag-chip:hover {
		border-color: #94a3b8;
		color: #0f172a;
	}

	.tag-chip.active {
		background: #0d9488;
		border-color: #0d9488;
		color: #ffffff;
	}

	.status-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.9rem;
		font-size: 0.85rem;
		color: #64748b;
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1.1rem;
	}

	.empty-state {
		text-align: center;
		background: #ffffff;
		border: 1px dashed #cbd5e1;
		border-radius: 10px;
		padding: 3rem 1.5rem;
	}

	.empty-title {
		font-weight: 700;
		font-size: 1rem;
		margin: 0 0 0.4rem;
		color: #334155;
	}

	.empty-desc {
		font-size: 0.85rem;
		color: #64748b;
		margin: 0 0 1.1rem;
	}

	.reset-btn {
		background: #0d9488;
		color: #ffffff;
		border: none;
		border-radius: 6px;
		padding: 0.55rem 1.1rem;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
</style>

