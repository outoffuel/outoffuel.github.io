export interface ClickLikeEvent {
	button: number;
	metaKey: boolean;
	ctrlKey: boolean;
	shiftKey: boolean;
	altKey: boolean;
}

export interface TransitionDecisionInput {
	fromRoute: string | null | undefined;
	toRoute: string | null | undefined;
	fromId: string | null | undefined;
	toId: string | null | undefined;
	activeCardId: string | null | undefined;
}

export type TransitionDecision =
	| { kind: 'none' }
	| { kind: 'to-article'; cardId: string }
	| { kind: 'back-to-top'; cardId: string };

export function isPlainPrimaryClick(event: ClickLikeEvent): boolean {
	return (
		event.button === 0 &&
		!event.metaKey &&
		!event.ctrlKey &&
		!event.shiftKey &&
		!event.altKey
	);
}

export function decideCardTransition(input: TransitionDecisionInput): TransitionDecision {
	const { fromRoute, toRoute, fromId, toId, activeCardId } = input;

	if (fromRoute === toRoute && fromId && fromId === toId) {
		return { kind: 'none' };
	}

	if (toRoute === '/[id]' && toId) {
		const cardId = activeCardId === toId ? activeCardId : toId;
		return { kind: 'to-article', cardId };
	}

	if (fromRoute === '/[id]' && toRoute === '/' && fromId) {
		return { kind: 'back-to-top', cardId: fromId };
	}

	return { kind: 'none' };
}
