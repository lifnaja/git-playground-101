import { describe, expect, it } from 'vitest';
import { basicButtonState, basicReducer, createBasicState } from './basic';

describe('basicReducer', () => {
    it('runs create, add, commit and push lifecycle', () => {
        let state = createBasicState();
        state = basicReducer(state, { type: 'CREATE_FILE' });
        state = basicReducer(state, { type: 'ADD_ALL' });
        state = basicReducer(state, { type: 'COMMIT', hash: 'abc12' });
        expect(state.localCommits).toHaveLength(1);
        expect(state.stagingFiles).toHaveLength(0);
        state = basicReducer(state, { type: 'PUSH' });
        expect(state.remoteCommits).toHaveLength(1);
        expect(basicButtonState(state).canPush).toBe(false);
    });

    it('supports selective staging and reset', () => {
        let state = createBasicState();
        state = basicReducer(state, { type: 'CREATE_FILE' });
        state = basicReducer(state, { type: 'CREATE_FILE' });
        state = basicReducer(state, { type: 'ADD_FILE', index: 0 });
        expect(state.workingFiles).toHaveLength(1);
        expect(state.stagingFiles).toHaveLength(1);
        state = basicReducer(state, { type: 'RESET' });
        expect(state.workingFiles).toHaveLength(0);
        expect(state.fileCounter).toBe(1);
    });
});
