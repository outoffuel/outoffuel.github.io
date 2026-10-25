<script lang="ts">
	import type { HopType, Post } from './posts';

	export let post: Post;
	export let hop: HopType | undefined = undefined;
	export let via: string[] = [];
</script>

<a href="/{post.id}" class="card" class:one-hop={hop === '1-hop'} class:two-hop={hop === '2-hop'}>
	<div class="card-top-bar"></div>

	<div class="card-body">
		{#if hop}
			<div class="badge-row">
				<span class="hop-badge {hop === '1-hop' ? 'badge-1hop' : 'badge-2hop'}">
					{hop}
				</span>
				{#each via as reason}
					<span class="via-badge" title={reason}>{reason}</span>
				{/each}
			</div>
		{/if}

		<h3 class="card-title">{post.title}</h3>

		<p class="card-preview">
			{post.summary || post.content}
		</p>
	</div>

	<div class="card-footer">
		<div class="tag-list">
			{#each post.tags as tag}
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
		background: #ffffff;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		text-decoration: none;
		color: inherit;
		overflow: hidden;
		transition:
			transform 0.16s ease,
			box-shadow 0.16s ease,
			border-color 0.16s ease;
		min-height: 210px;
		box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
	}

	.card:hover {
		transform: translateY(-3px);
		box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
		border-color: #cbd5e1;
	}

	.card-top-bar {
		height: 5px;
		background: #38b2ac;
		width: 100%;
	}

	.card.one-hop .card-top-bar {
		background: #2b6cb0;
	}

	.card.two-hop .card-top-bar {
		background: #ed8936;
	}

	.card-body {
		padding: 1rem 1.1rem 0.75rem;
		flex: 1;
	}

	.badge-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.55rem;
		align-items: center;
	}

	.hop-badge {
		font-size: 0.7rem;
		font-weight: 700;
		padding: 0.15rem 0.45rem;
		border-radius: 4px;
		letter-spacing: 0.03em;
		text-transform: uppercase;
	}

	.badge-1hop {
		background: #ebf8ff;
		color: #2b6cb0;
		border: 1px solid #bee3f8;
	}

	.badge-2hop {
		background: #fffaf0;
		color: #c05621;
		border: 1px solid #fbd38d;
	}

	.via-badge {
		font-size: 0.7rem;
		color: #475569;
		background: #f1f5f9;
		padding: 0.12rem 0.45rem;
		border-radius: 4px;
		max-width: 180px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.card-title {
		margin: 0 0 0.55rem;
		font-size: 1.02rem;
		font-weight: 700;
		line-height: 1.4;
		color: #1e293b;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-preview {
		margin: 0;
		font-size: 0.84rem;
		line-height: 1.6;
		color: #64748b;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-footer {
		padding: 0.65rem 1.1rem 0.85rem;
		border-top: 1px dashed #f1f5f9;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.tag {
		font-size: 0.74rem;
		color: #0d9488;
		background: #f0fdfa;
		padding: 0.1rem 0.42rem;
		border-radius: 4px;
		font-weight: 500;
	}

	.card-date {
		font-size: 0.72rem;
		color: #94a3b8;
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	}
</style>

