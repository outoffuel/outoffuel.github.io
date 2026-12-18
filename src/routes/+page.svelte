<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/Card.svelte';
	import { getAllTags, posts, searchPosts } from '$lib/posts';

	let searchQuery = '';
	let selectedTag: string | null = null;
	let tagsExpanded = false;

	let chipScrollEl: HTMLDivElement | null = null;
	let canScrollLeft = false;
	let canScrollRight = false;
	let hasTagOverflow = false;

	const allTags = getAllTags();

	$: filteredPosts = searchPosts(searchQuery, selectedTag);
	$: showMobileExpandBtn = allTags.length > 4 || hasTagOverflow || tagsExpanded;

	function toggleTag(tag: string) {
		selectedTag =
			selectedTag && selectedTag.toLowerCase() === tag.toLowerCase() ? null : tag;
	}

	function clearFilters() {
		searchQuery = '';
		selectedTag = null;
	}

	function updateChipScrollState() {
		if (!chipScrollEl) return;
		const { scrollLeft, scrollWidth, clientWidth } = chipScrollEl;
		hasTagOverflow = scrollWidth - clientWidth > 2;
		canScrollLeft = scrollLeft > 2;
		canScrollRight = scrollLeft + clientWidth < scrollWidth - 2;
	}

	function toggleTagsExpanded() {
		tagsExpanded = !tagsExpanded;
		if (!tagsExpanded) {
			requestAnimationFrame(updateChipScrollState);
		}
	}

	onMount(() => {
		updateChipScrollState();
		if (typeof ResizeObserver === 'undefined' || !chipScrollEl) return;
		const observer = new ResizeObserver(updateChipScrollState);
		observer.observe(chipScrollEl);
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<title>outoffuel — Scrapbox風個人ブログ</title>
</svelte:head>

<section class="welcome-hero" aria-label="サイト案内と検索">
	<div class="hero-header">
		<h1 class="hero-title">outoffuel's notes</h1>
		<span class="hero-count">{posts.length} ページ</span>
	</div>

	<p class="hero-desc">
		個人ブログ用の Markdown をリポジトリに置くだけで、タグと本文リンクから Scrapbox のように繋がるメモ置き場です。
	</p>

	<details class="dads-disclosure hero-disclosure">
		<summary>このサイトの歩き方（#pin・#sns・2-hop リンク）</summary>
		<div class="dads-disclosure-body dads-notice">
			<strong>※ 注記：</strong>
			<code>#pin</code> タグを付けた記事は一覧の先頭に固定表示され、<code>#sns</code>
			タグを付けた記事はヘッダーに外部リンクボタンを自動生成します。各記事の下部には直接関連（1-hop）と間接関連（2-hop）のノートが並びます。
		</div>
	</details>

	<div class="search-block">
		<div class="search-bar-wrapper">
			<span class="search-icon" aria-hidden="true">🔍</span>
			<input
				type="search"
				class="search-input"
				placeholder="タイトル・本文・#タグでリアルタイム検索..."
				bind:value={searchQuery}
				aria-label="記事を検索"
				aria-describedby="search-support-text"
			/>
			{#if searchQuery || selectedTag}
				<button type="button" class="clear-btn" on:click={clearFilters}>クリア</button>
			{/if}
		</div>
		<p id="search-support-text" class="dads-support-text">
			※ スペース区切りで AND 検索できます。カードをクリックすると拡大して記事が開きます。
		</p>
	</div>
</section>

<section class="filter-section" aria-label="タグで絞り込み">
	<div class="tag-bar-row" class:expanded={tagsExpanded}>
		<div
			bind:this={chipScrollEl}
			class="tag-filter-bar"
			class:expanded={tagsExpanded}
			class:fade-left={!tagsExpanded && canScrollLeft}
			class:fade-right={!tagsExpanded && canScrollRight}
			on:scroll={updateChipScrollState}
		>
			<button
				type="button"
				class="tag-chip"
				class:active={selectedTag === null}
				aria-pressed={selectedTag === null}
				on:click={() => (selectedTag = null)}
			>
				すべて ({posts.length})
			</button>
			{#each allTags as tag}
				{@const isActive =
					selectedTag !== null && selectedTag.toLowerCase() === tag.toLowerCase()}
				<button
					type="button"
					class="tag-chip"
					class:active={isActive}
					aria-pressed={isActive}
					title={`#${tag}`}
					on:click={() => toggleTag(tag)}
				>
					{#if tag.toLowerCase() === 'pin'}
						📌 #{tag}
					{:else}
						#{tag}
					{/if}
				</button>
			{/each}
		</div>

		{#if showMobileExpandBtn}
			<button
				type="button"
				class="expand-tags-btn"
				aria-expanded={tagsExpanded}
				aria-label={tagsExpanded ? 'タグ一覧を1行に折りたたむ' : 'すべてのタグを展開表示する'}
				on:click={toggleTagsExpanded}
			>
				<span aria-hidden="true">{tagsExpanded ? '▴' : '▾'}</span>
			</button>
		{/if}
	</div>

	<div class="status-bar">
		<span class="result-count">
			{#if searchQuery || selectedTag}
				検索結果: <strong>{filteredPosts.length}</strong> 件
			{:else}
				全 <strong>{filteredPosts.length}</strong> 件のノート
			{/if}
		</span>
	</div>
</section>

{#if filteredPosts.length > 0}
	<div class="card-grid">
		{#each filteredPosts as post (post.id)}
			<Card {post} compact={false} />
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
	.welcome-hero {
		background-color: var(--md-surface-container-low);
		border: 1px solid var(--md-outline-variant);
		border-radius: var(--radius-sheet);
		padding: 1.35rem 1.6rem;
		margin-bottom: 1.15rem;
	}

	.hero-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-bottom: 0.4rem;
	}

	.hero-title {
		margin: 0;
		font-size: 1.5rem;
		line-height: 1.35;
		color: var(--md-on-surface);
		letter-spacing: -0.01em;
	}

	.hero-count {
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
		font-family: var(--font-mono);
	}

	.hero-desc {
		margin: 0 0 0.75rem;
		font-size: 1rem;
		line-height: 1.65;
		color: var(--md-on-surface-body);
	}

	.hero-disclosure {
		margin-bottom: 0.9rem;
	}

	.hero-disclosure code {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		background-color: var(--md-surface-container-lowest);
		padding: 0.08rem 0.35rem;
		border-radius: 4px;
	}

	.search-bar-wrapper {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 0.95rem;
		font-size: 1rem;
		pointer-events: none;
	}

	.search-input {
		width: 100%;
		min-height: 44px;
		padding: 0.65rem 5.5rem 0.65rem 2.6rem;
		font-size: 1rem;
		font-family: inherit;
		border: 1px solid var(--md-outline);
		border-radius: 999px;
		background-color: var(--md-surface-container-lowest);
		color: var(--md-on-surface);
	}

	.search-input::placeholder {
		color: var(--md-on-surface-variant);
	}

	.clear-btn {
		position: absolute;
		right: 0.45rem;
		min-height: 36px;
		padding: 0.25rem 0.8rem;
		border-radius: 999px;
		border: 1px solid var(--md-outline);
		background-color: var(--md-surface-container);
		color: var(--md-on-surface);
		font-size: 0.875rem;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
	}

	.clear-btn:hover {
		background-color: var(--md-primary-container);
		color: var(--md-on-primary-container);
		border-color: transparent;
	}

	.filter-section {
		margin-bottom: 0.9rem;
	}

	.tag-bar-row {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.tag-filter-bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		flex: 1;
		min-width: 0;
	}

	.tag-chip {
		min-height: 40px;
		padding: 0.35rem 0.85rem;
		border: 1px solid var(--md-outline);
		border-radius: var(--radius-chip);
		background-color: var(--md-surface);
		color: var(--md-on-surface-body);
		font-size: 0.875rem;
		font-weight: 500;
		font-family: inherit;
		cursor: pointer;
		max-width: 14rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		flex-shrink: 0;
		transition:
			background-color 0.12s ease,
			border-color 0.12s ease,
			color 0.12s ease;
	}

	.tag-chip:hover {
		background-color: var(--md-surface-container);
		border-color: var(--md-primary);
		color: var(--md-on-surface);
	}

	.tag-chip.active {
		background-color: var(--md-primary-container);
		border-color: transparent;
		color: var(--md-on-primary-container);
		font-weight: 700;
	}

	.expand-tags-btn {
		display: none;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		min-width: 44px;
		min-height: 44px;
		border-radius: var(--radius-chip);
		border: 1px solid var(--md-outline);
		background-color: var(--md-surface-container-lowest);
		color: var(--md-on-surface);
		font-size: 1.1rem;
		font-weight: 700;
		cursor: pointer;
	}

	.expand-tags-btn:hover {
		background-color: var(--md-primary-container);
		color: var(--md-on-primary-container);
		border-color: transparent;
	}

	.status-bar {
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
	}

	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.1rem;
	}

	.empty-state {
		text-align: center;
		background-color: var(--md-surface-container-lowest);
		border: 1px dashed var(--md-outline);
		border-radius: var(--radius-card);
		padding: 2.5rem 1.5rem;
	}

	.empty-title {
		font-weight: 700;
		font-size: 1rem;
		margin: 0 0 0.4rem;
		color: var(--md-on-surface);
	}

	.empty-desc {
		font-size: 0.9375rem;
		color: var(--md-on-surface-variant);
		margin: 0 0 1.1rem;
	}

	.reset-btn {
		min-height: 44px;
		background-color: var(--md-primary);
		color: #ffffff;
		border: none;
		border-radius: 999px;
		padding: 0.55rem 1.25rem;
		font-size: 0.9375rem;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
	}

	@media (max-width: 639px) {
		.welcome-hero {
			padding: 1.05rem 1.1rem;
			border-radius: var(--radius-card);
		}

		.hero-title {
			font-size: 1.3125rem;
		}

		.tag-filter-bar {
			flex-wrap: nowrap;
			overflow-x: auto;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
			padding: 6px 4px;
			margin: -4px 0;
		}

		.tag-filter-bar::-webkit-scrollbar {
			display: none;
		}

		.tag-filter-bar.fade-right {
			-webkit-mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
			mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
		}

		.tag-filter-bar.fade-left {
			-webkit-mask-image: linear-gradient(to right, transparent, #000 24px);
			mask-image: linear-gradient(to right, transparent, #000 24px);
		}

		.tag-filter-bar.fade-left.fade-right {
			-webkit-mask-image: linear-gradient(
				to right,
				transparent,
				#000 24px,
				#000 calc(100% - 28px),
				transparent
			);
			mask-image: linear-gradient(
				to right,
				transparent,
				#000 24px,
				#000 calc(100% - 28px),
				transparent
			);
		}

		.tag-filter-bar.expanded {
			flex-wrap: wrap;
			overflow-x: visible;
			-webkit-mask-image: none;
			mask-image: none;
		}

		.expand-tags-btn {
			display: inline-flex;
		}

		.card-grid {
			grid-template-columns: 1fr;
			gap: 0.9rem;
		}
	}
</style>
