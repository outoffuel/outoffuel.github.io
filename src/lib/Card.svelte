<script lang="ts">
	import type { HopType, Post } from './posts';
	import { isPlainPrimaryClick, setActiveTransitionCard } from './view-transition';

	export let post: Post;
	export let hop: HopType | undefined = undefined;
	export let via: string[] = [];
	export let compact = false;

	$: visibleTags = post.tags.filter((t) => {
		const lower = t.toLowerCase();
		return lower !== 'pin' && lower !== 'sns';
	});
</script>

<a
	href="/{post.id}"
	class="card"
	class:is-pinned={post.isPinned && !hop}
	class:one-hop={hop === '1-hop'}
	class:two-hop={hop === '2-hop'}
	class:compact
	data-note-card={post.id}
	on:click={(event) => {
		if (isPlainPrimaryClick(event)) {
			setActiveTransitionCard(post.id);
		}
	}}
>
	<div class="card-body">
		{#if hop || post.isPinned || post.isSns}
			<div class="badge-row">
				{#if hop}
					<span class="badge {hop === '1-hop' ? 'badge-1hop' : 'badge-2hop'}">
						{hop}
					</span>
				{/if}
				{#if !hop && post.isPinned}
					<span class="badge badge-pin">📌 #pin</span>
				{/if}
				{#if post.isSns}
					<span class="badge badge-sns">🔗 #sns</span>
				{/if}
			</div>
		{/if}

		<h3 class="card-title">{post.title}</h3>

		{#if hop && via.length > 0}
			<div class="via-row">
				{#each via as reason}
					<span class="via-badge" title={reason}>{reason}</span>
				{/each}
			</div>
		{/if}

		<p class="card-preview">
			{post.summary || post.content}
		</p>
	</div>

	<div class="card-footer">
		<div class="tag-list">
			{#each visibleTags as tag}
				<span class="tag">#{tag}</span>
			{/each}
		</div>
		<time class="card-date" datetime={post.date}>{post.date}</time>
	</div>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		background-color: var(--md-surface-container-lowest);
		border: 1px solid var(--md-outline-variant);
		border-radius: var(--radius-card);
		text-decoration: none;
		color: var(--md-on-surface);
		overflow: hidden;
		transition:
			background-color 0.12s ease,
			border-color 0.12s ease;
		min-height: 196px;
	}

	.card:hover {
		background-color: var(--md-surface-card-hover);
		border-color: var(--md-primary);
	}

	.card.is-pinned {
		border-left: 4px solid var(--pin-accent);
	}

	.card.one-hop {
		border-left: 4px solid var(--hop1-fg);
	}

	.card.two-hop {
		border-left: 4px solid var(--hop2-fg);
	}

	.card-body {
		padding: 1rem 1.1rem 0.75rem;
		flex: 1;
	}

	.badge-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.5rem;
		align-items: center;
	}

	.badge {
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.3;
		padding: 0.125rem 0.5rem;
		border-radius: 6px;
	}

	.badge-1hop {
		background-color: var(--hop1-bg);
		color: var(--hop1-fg);
	}

	.badge-2hop {
		background-color: var(--hop2-bg);
		color: var(--hop2-fg);
	}

	.badge-pin {
		background-color: var(--pin-bg);
		color: var(--pin-fg);
	}

	.badge-sns {
		background-color: var(--sns-bg);
		color: var(--sns-fg);
	}

	.card-title {
		margin: 0 0 0.5rem;
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.5;
		color: var(--md-on-surface);
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card:hover .card-title {
		color: var(--md-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.via-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.5rem;
	}

	.via-badge {
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--md-on-surface-variant);
		background-color: var(--md-surface-container);
		padding: 0.1rem 0.45rem;
		border-radius: 6px;
		max-width: 100%;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.card-preview {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.6;
		color: var(--md-on-surface-variant);
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-footer {
		padding: 0.65rem 1.1rem 0.85rem;
		border-top: 1px solid var(--md-outline-variant);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.tag {
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--md-primary);
		font-weight: 500;
	}

	.card-date {
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
		font-family: var(--font-mono);
	}

	@media (max-width: 639px) {
		.card.compact {
			min-height: 132px;
		}

		.card.compact .card-body {
			padding: 0.8rem 0.85rem;
		}

		.card.compact .card-preview,
		.card.compact .card-footer {
			display: none;
		}

		.card.compact .card-title {
			font-size: 0.9375rem;
			margin-bottom: 0.35rem;
		}
	}
</style>
