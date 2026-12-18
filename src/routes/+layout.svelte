<script lang="ts">
	import '$lib/styles/theme.css';
	import { snsPosts } from '$lib/posts';
	import { setupCardViewTransitions } from '$lib/view-transition';

	setupCardViewTransitions();
</script>

<div class="app-shell">
	<header class="topbar">
		<div class="topbar-inner">
			<a href="/" class="brand">
				<span class="brand-icon" aria-hidden="true">▣</span>
				<span class="brand-name">outoffuel</span>
			</a>

			{#if snsPosts.length > 0}
				<nav class="sns-nav" aria-label="SNSリンク">
					{#each snsPosts as snsPost (snsPost.id)}
						{#if snsPost.externalUrl}
							<a
								href={snsPost.externalUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="sns-link"
								aria-label={`${snsPost.title}（新しいタブで開く）`}
							>
								<span>{snsPost.title}</span>
								<span aria-hidden="true">↗</span>
							</a>
						{:else}
							<a href="/{snsPost.id}" class="sns-link">
								<span>{snsPost.title}</span>
							</a>
						{/if}
					{/each}
				</nav>
			{/if}
		</div>
	</header>

	<main class="main-container">
		<slot />
	</main>

	<footer class="footer">
		<div class="footer-inner">
			<p>outoffuel — SvelteKit + TypeScript + mdsvex (2-hop Link Network)</p>
		</div>
	</footer>
</div>

<style>
	.app-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background-color: var(--md-surface);
	}

	.topbar {
		background-color: var(--md-surface);
		border-bottom: 1px solid var(--md-outline-variant);
		position: sticky;
		top: 0;
		z-index: 30;
	}

	.topbar-inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 0.65rem 1.25rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--md-on-surface);
		text-decoration: none;
		font-weight: 700;
		font-size: 1.0625rem;
		min-height: 40px;
		padding: 0.2rem 0.35rem;
		border-radius: 8px;
	}

	.brand:hover {
		background-color: var(--md-surface-container);
	}

	.brand-icon {
		color: var(--md-primary);
		font-size: 1.125rem;
	}

	.sns-nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.sns-link {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		min-height: 40px;
		padding: 0.35rem 0.85rem;
		border-radius: 999px;
		border: 1px solid var(--md-outline);
		background-color: var(--md-surface-container-lowest);
		color: var(--md-primary);
		font-size: 0.875rem;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		transition:
			background-color 0.12s ease,
			border-color 0.12s ease,
			color 0.12s ease;
	}

	.sns-link:hover {
		background-color: var(--md-primary-container);
		color: var(--md-on-primary-container);
		border-color: transparent;
	}

	.main-container {
		flex: 1;
		width: 100%;
		max-width: 1120px;
		margin: 0 auto;
		padding: 1.25rem 1.25rem 3rem;
	}

	.footer {
		border-top: 1px solid var(--md-outline-variant);
		background-color: var(--md-surface-container);
	}

	.footer-inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 1.25rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--md-on-surface-variant);
	}

	.footer-inner p {
		margin: 0;
	}

	@media (max-width: 639px) {
		.topbar-inner {
			padding: 0.5rem 1rem;
		}

		.main-container {
			padding: 1rem 1rem 2.5rem;
		}

		.sns-link {
			padding: 0.35rem 0.75rem;
		}
	}
</style>
