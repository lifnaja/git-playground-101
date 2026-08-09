import { describe, expect, it } from 'vitest';
import { collabReducer, collabStatus, createCollabState } from './collab';

describe('collabReducer', () => {
    it('models commit, push, clone, and pull', () => {
        let state = createCollabState();
        state = collabReducer(state, { type: 'COMMIT', user: 'A', hash: 'a1111' });
        state = collabReducer(state, { type: 'PUSH', user: 'A' });
        state = collabReducer(state, { type: 'CLONE' });
        state = collabReducer(state, { type: 'COMMIT', user: 'B', hash: 'b2222' });
        expect(collabStatus(state, 'B').ahead).toBe(1);
        state = collabReducer(state, { type: 'PUSH', user: 'B' });
        state = collabReducer(state, { type: 'PULL', user: 'A' });
        expect(state.localA.map(commit => commit.hash)).toEqual(['a1111', 'b2222']);
        expect(collabStatus(state, 'A')).toMatchObject({ ahead: 0, behind: 0 });
    });

    it('does not allow B to commit before clone', () => {
        const state = collabReducer(createCollabState(), { type: 'COMMIT', user: 'B', hash: 'b2222' });
        expect(state.localB).toHaveLength(0);
    });
});
