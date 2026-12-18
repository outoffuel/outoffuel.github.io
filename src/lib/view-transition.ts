import { onNavigate } from '$app/navigation';

let activeCardId: string | null = null;

export function setActiveTransitionCard(id: string | null): void {
	activeCardId = id;
}

export function getActiveTransitionCard(): string | null {
	return activeCardId;
}

function escapeAttrValue(value: string): string {
	if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
		return CSS.escape(value);
	}
	return value.replace(/["\\]/g, '\\$&');
}

function findCardElement(id: string | null | undefined): HTMLElement | null {
	if (!id || typeof document === 'undefined') return null;
	return document.querySelector<HTMLElement>(`[data-note-card="${escapeAttrValue(id)}"]`);
}

function findSheetElement(): HTMLElement | null {
	if (typeof document === 'undefined') return null;
	return document.querySelector<HTMLElement>('[data-note-sheet]');
}

function clearTransitionNames(): void {
	if (typeof document === 'undefined') return;
	document.querySelectorAll<HTMLElement>('[data-note-card], [data-note-sheet]').forEach((el) => {
		if (el.style.viewTransitionName === 'active-note-card') {
			el.style.viewTransitionName = '';
		}
	});
}

export function setupCardViewTransitions(): void {
	onNavigate((navigation) => {
		if (typeof document === 'undefined' || !('startViewTransition' in document)) {
			return;
		}
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}

		const fromRoute = navigation.from?.route.id;
		const toRoute = navigation.to?.route.id;
		const fromId = navigation.from?.params?.id ?? null;
		const toId = navigation.to?.params?.id ?? null;

		const isToArticle = toRoute === '/[id]' && Boolean(toId);
		const isBackToTop = fromRoute === '/[id]' && toRoute === '/' && Boolean(fromId);

		if (!isToArticle && !isBackToTop) {
			return;
		}

		clearTransitionNames();

		let sourceEl: HTMLElement | null = null;
		if (isToArticle) {
			sourceEl = findCardElement(activeCardId ?? toId);
		} else if (isBackToTop) {
			sourceEl = findSheetElement();
		}

		if (sourceEl) {
			sourceEl.style.viewTransitionName = 'active-note-card';
		}

		return new Promise<void>((resolve) => {
			const doc = document as Document & {
				startViewTransition: (cb: () => Promise<void> | void) => { finished: Promise<void> };
			};

			const transition = doc.startViewTransition(async () => {
				if (sourceEl) {
					sourceEl.style.viewTransitionName = '';
				}
				resolve();
				await navigation.complete;

				let targetEl: HTMLElement | null = null;
				if (isToArticle) {
					targetEl = findSheetElement();
				} else if (isBackToTop) {
					targetEl = findCardElement(fromId);
				}

				if (targetEl) {
					targetEl.style.viewTransitionName = 'active-note-card';
				}
			});

			transition.finished.finally(() => {
				clearTransitionNames();
				activeCardId = null;
			});
		});
	});
}
