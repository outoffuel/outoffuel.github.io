<script lang="ts">
	import { posts } from '$lib/posts';
</script>

<div class="app-shell">
	<header class="navbar">
		<div class="navbar-inner">
			<a href="/" class="brand">
				<span class="brand-icon">▣</span>
				<span class="brand-name">outoffuel</span>
				<span class="brand-sub">/ scrapbox-style notes</span>
			</a>
			<div class="nav-meta">
				<span class="note-count">{posts.length} Pages</span>
			</div>
		</div>
	</header>

	<main class="main-container">
		<slot />
	</main>

	<footer class="footer">
		<p>Built with SvelteKit + TypeScript + mdsvex (2-hop Link Network)</p>
	</footer>
</div>

<style>
	:global(*, *::before, *::after) {
		box-sizing: border-box;
	}

	:global(body) {
		margin: 0;
		font-family:
			-apple-system, BlinkMacSystemFont, 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', Meiryo,
			sans-serif;
		background-color: #f4f5f7;
		color: #1e293b;
		-webkit-font-smoothing: antialiased;
	}

	.app-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.navbar {
		background: #263238;
		color: #ffffff;
		position: sticky;
		top: 0;
		z-index: 30;
		box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
	}

	.navbar-inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 0.75rem 1.25rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: #ffffff;
		text-decoration: none;
		font-weight: 700;
		font-size: 1.05rem;
	}

	.brand-icon {
		color: #4fd1c5;
		font-size: 1.15rem;
	}

	.brand-sub {
		font-weight: 400;
		font-size: 0.85rem;
		color: #94a3b8;
	}

	.note-count {
		font-size: 0.78rem;
		background: rgba(255, 255, 255, 0.1);
		padding: 0.25rem 0.65rem;
		border-radius: 999px;
		color: #e2e8f0;
	}

	.main-container {
		flex: 1;
		width: 100%;
		max-width: 1120px;
		margin: 0 auto;
		padding: 1.75rem 1.25rem 3.5rem;
	}

	.footer {
		text-align: center;
		padding: 1.5rem 1rem;
		font-size: 0.8rem;
		color: #64748b;
		border-top: 1px solid #e2e8f0;
		background: #eef0f4;
	}
</style>

