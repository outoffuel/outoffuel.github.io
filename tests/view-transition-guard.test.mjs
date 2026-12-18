import test from 'node:test';
import assert from 'node:assert/strict';
import { decideCardTransition, isPlainPrimaryClick } from '../src/lib/view-transition-guard.ts';

test('isPlainPrimaryClick allows only unmodified left clicks', () => {
	assert.equal(isPlainPrimaryClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }), true);
	assert.equal(isPlainPrimaryClick({ button: 1, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }), false);
	assert.equal(isPlainPrimaryClick({ button: 0, metaKey: true, ctrlKey: false, shiftKey: false, altKey: false }), false);
	assert.equal(isPlainPrimaryClick({ button: 0, metaKey: false, ctrlKey: true, shiftKey: false, altKey: false }), false);
	assert.equal(isPlainPrimaryClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: true, altKey: false }), false);
	assert.equal(isPlainPrimaryClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: true }), false);
});

test('decideCardTransition skips same-page hash navigation and ignores stale activeCardId', () => {
	// Same article hash jump: skip
	assert.deepEqual(
		decideCardTransition({
			fromRoute: '/[id]',
			toRoute: '/[id]',
			fromId: 'two-hop-links',
			toId: 'two-hop-links',
			activeCardId: 'other-card'
		}),
		{ kind: 'none' }
	);

	// Stale activeCardId pointing to a different article must NOT morph from wrong card; falls back to toId only
	assert.deepEqual(
		decideCardTransition({
			fromRoute: '/',
			toRoute: '/[id]',
			fromId: null,
			toId: 'two-hop-links',
			activeCardId: 'stale-card'
		}),
		{ kind: 'to-article', cardId: 'two-hop-links' }
	);

	// Back to top uses fromId
	assert.deepEqual(
		decideCardTransition({
			fromRoute: '/[id]',
			toRoute: '/',
			fromId: 'two-hop-links',
			toId: null,
			activeCardId: null
		}),
		{ kind: 'back-to-top', cardId: 'two-hop-links' }
	);
});
