import { onNavigate } from '$app/navigation';
import { decideCardTransition, isPlainPrimaryClick } from './view-transition-guard';

let activeCardId: string | null = null;

export { isPlainPrimaryClick };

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
		const currentActive = activeCardId;
		activeCardId = null;

		if (typeof document === 'undefined' || !('startViewTransition' in document)) {
			return;
		}
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}

		const decision = decideCardTransition({
			fromRoute: navigation.from?.route.id,
			toRoute: navigation.to?.route.id,
			fromId: navigation.from?.params?.id ?? null,
			toId: navigation.to?.params?.id ?? null,
			activeCardId: currentActive
		});

		if (decision.kind === 'none') {
			return;
		}

		clearTransitionNames();

		const sourceEl =
			decision.kind === 'to-article'
				? findCardElement(decision.cardId)
				: findSheetElement();

		// 記事本文内の通常テキストリンク等（対応カードなし）の遷移はアニメーションを挟まず即時切替
		if (!sourceEl) {
			return;
		}

		sourceEl.style.viewTransitionName = 'active-note-card';

		return new Promise<void>((resolve) => {
			const doc = document as Document & {
				startViewTransition: (cb: () => Promise<void> | void) => { finished: Promise<void> };
			};

			const transition = doc.startViewTransition(async () => {
				sourceEl.style.viewTransitionName = '';
				resolve();
				await navigation.complete;

				const targetEl =
					decision.kind === 'to-article'
						? findSheetElement()
						: findCardElement(decision.cardId);

				if (targetEl) {
					targetEl.style.viewTransitionName = 'active-note-card';
				}
			});

			transition.finished
				.finally(() => {
					clearTransitionNames();
				})
				.catch(() => {});
		});
	});
}
