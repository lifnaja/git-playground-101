import { describe, expect, it } from 'vitest';
import { FLOW_STORY, createFlowState, flowReducer, layoutFlowGraph } from './gitflow';

describe('git flow model', () => {
    it('starts with main and develop', () => {
        const state = createFlowState();
        expect(state.current).toBe('develop');
        expect(state.branches.map(branch => branch.name)).toEqual(['main', 'develop']);
        expect(layoutFlowGraph(state).edges).toHaveLength(1);
    });

    it('builds the parallel feature story and releases to main', () => {
        let state = createFlowState();
        for (let index = 0; index < FLOW_STORY.length; index++) state = flowReducer(state, { type: 'ADVANCE' });
        const layout = layoutFlowGraph(state);
        expect(state.storyIndex).toBe(13);
        expect(state.current).toBe('main');
        expect(state.branches.map(branch => branch.name)).toEqual([
            'main', 'develop', 'feature/login', 'feature/profile'
        ]);
        expect(layout.nodes).toHaveLength(8);
        expect(layout.edges.filter(edge => edge.type === 'merge')).toHaveLength(3);
        expect(state.branches.find(branch => branch.name === 'main').tip).toBe('m8');
    });

    it('resets from any point', () => {
        const advanced = flowReducer(createFlowState(), { type: 'ADVANCE' });
        const reset = flowReducer(advanced, { type: 'RESET' });
        expect(reset.storyIndex).toBe(0);
        expect(reset.nodes).toHaveLength(2);
    });
});
