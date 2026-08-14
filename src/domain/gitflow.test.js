import { describe, expect, it } from 'vitest';
import { FLOW_STORY, createFlowState, flowReducer, layoutFlowGraph } from './gitflow';

describe('git flow model', () => {
    it('starts with main and dev', () => {
        const state = createFlowState();
        expect(state.current).toBe('dev');
        expect(state.branches.map(branch => branch.name)).toEqual(['main', 'dev']);
        expect(layoutFlowGraph(state).edges).toHaveLength(1);
    });

    it('builds the parallel feature story and releases to main', () => {
        let state = createFlowState();
        for (let index = 0; index < FLOW_STORY.length; index++) state = flowReducer(state, { type: 'ADVANCE' });
        const layout = layoutFlowGraph(state);
        expect(state.storyIndex).toBe(14);
        expect(state.current).toBe('main');
        expect(state.branches.map(branch => branch.name)).toEqual([
            'main', 'dev', 'feature/login', 'feature/payment'
        ]);
        expect(layout.nodes).toHaveLength(12);
        expect(layout.edges.filter(edge => edge.type === 'merge')).toHaveLength(3);
        expect(state.branches.find(branch => branch.name === 'main').tip).toBe('m12');
        expect(state.nodes.find(node => node.id === 'm12').label).toBe('v1.0.0');
        expect(state.nodes.filter(node => node.branch === 'feature/login')).toHaveLength(3);
        expect(state.nodes.filter(node => node.branch === 'feature/payment')).toHaveLength(4);
        // feature/login and feature/payment branch from the same dev commit → parallel columns
        expect(state.nodes.find(node => node.id === 'c3').x).toBe(state.nodes.find(node => node.id === 'c6').x);
        expect(state.nodes.find(node => node.id === 'c5').x).toBe(state.nodes.find(node => node.id === 'c8').x);
    });

    it('resets from any point', () => {
        const advanced = flowReducer(createFlowState(), { type: 'ADVANCE' });
        const reset = flowReducer(advanced, { type: 'RESET' });
        expect(reset.storyIndex).toBe(0);
        expect(reset.nodes).toHaveLength(2);
    });
});
