export const FLOW_FEATURES = [
    { name: 'feature/login', y: 180, color: '#A855F7', tw: 'purple' },
    { name: 'feature/profile', y: 250, color: '#EC4899', tw: 'pink' }
];

export const FLOW_STORY = [
    ['git checkout -b feature/login develop', 'สร้าง feature/login จาก develop', { type: 'NEW_FEATURE' }],
    ['git commit -m "add login form"', 'commit ฟอร์ม login', { type: 'COMMIT' }],
    ['git checkout -b feature/profile develop', 'สร้าง feature/profile จาก develop เพื่อทำงานขนานกัน', { type: 'NEW_FEATURE', branch: 'develop' }],
    ['git commit -m "add profile page"', 'commit หน้า profile', { type: 'COMMIT' }],
    ['git commit -m "add profile settings"', 'commit การตั้งค่า profile', { type: 'COMMIT' }],
    ['git commit -m "test profile flow"', 'commit การทดสอบ profile flow', { type: 'COMMIT' }],
    ['git checkout feature/login', 'กลับไปทำงานต่อบน feature/login', { type: 'CHECKOUT', branch: 'feature/login' }],
    ['git commit -m "validate password"', 'commit การตรวจรหัสผ่าน', { type: 'COMMIT' }],
    ['git checkout develop', 'กลับมาที่ develop เพื่อเตรียม merge', { type: 'CHECKOUT', branch: 'develop' }],
    ['git merge feature/login', 'merge login เข้า develop', { type: 'MERGE', branch: 'feature/login' }],
    ['git checkout feature/profile', 'ไปที่ feature/profile', { type: 'CHECKOUT', branch: 'feature/profile' }],
    ['git checkout develop', 'กลับมาที่ develop', { type: 'CHECKOUT', branch: 'develop' }],
    ['git merge feature/profile', 'merge profile เข้า develop', { type: 'MERGE', branch: 'feature/profile' }],
    ['git checkout main', 'สลับไป main เพื่อ release', { type: 'CHECKOUT', branch: 'main' }],
    ['git merge develop', 'release develop เข้า main', { type: 'MERGE', branch: 'develop' }]
].map(([command, text, action]) => ({ command, text, action }));

const BASE_BRANCHES = [
    { name: 'main', y: 40, color: '#10B981', tw: 'emerald' },
    { name: 'develop', y: 110, color: '#3B82F6', tw: 'blue' }
];

const FLOW_X_STEP = 120;

export function createFlowState() {
    return {
        current: 'develop',
        counter: 2,
        featureCount: 0,
        storyIndex: 0,
        nodes: [
            { id: 'c1', branch: 'main', x: 60, y: 40, color: '#10B981', label: 'c1', parent: null },
            { id: 'c2', branch: 'develop', x: 160, y: 110, color: '#3B82F6', label: 'c2', parent: 'c1' }
        ],
        branches: BASE_BRANCHES.map(branch => ({
            ...branch,
            tip: branch.name === 'main' ? 'c1' : 'c2',
            nextX: branch.name === 'main' ? 180 : 260
        })),
        lastStep: null
    };
}

function branchOf(state, name) {
    return state.branches.find(branch => branch.name === name);
}

function newFeature(state) {
    const feature = FLOW_FEATURES[state.featureCount];
    const source = branchOf(state, state.current);
    if (!feature || !source) return state;
    return {
        ...state,
        current: feature.name,
        featureCount: state.featureCount + 1,
        branches: [...state.branches, { ...feature, tip: source.tip, nextX: source.nextX }]
    };
}

function commit(state) {
    const branch = branchOf(state, state.current);
    if (!branch) return state;
    const id = `c${state.counter + 1}`;
    const x = branch.nextX;
    const node = {
        id,
        branch: branch.name,
        x,
        y: branch.y,
        color: branch.color,
        label: id,
        parent: branch.tip
    };
    return {
        ...state,
        counter: state.counter + 1,
        nodes: [...state.nodes, node],
        branches: state.branches.map(item => item.name === branch.name ? { ...item, tip: id, nextX: x + FLOW_X_STEP } : item)
    };
}

function merge(state, sourceName) {
    const target = branchOf(state, state.current);
    const source = branchOf(state, sourceName);
    if (!target || !source || target.name === source.name) return state;
    const id = `m${state.counter + 1}`;
    const x = Math.max(...state.branches.map(item => item.nextX));
    const node = {
        id,
        branch: target.name,
        x,
        y: target.y,
        color: target.color,
        label: id,
        parent: target.tip,
        mergeParent: source.tip
    };
    return {
        ...state,
        counter: state.counter + 1,
        nodes: [...state.nodes, node],
        branches: state.branches.map(item => item.name === target.name ? { ...item, tip: id, nextX: x + FLOW_X_STEP } : item)
    };
}

function applyAction(state, action) {
    if (action.type === 'NEW_FEATURE') {
        const source = action.branch ? { ...state, current: action.branch } : state;
        return newFeature(source);
    }
    if (action.type === 'COMMIT') return commit(state);
    if (action.type === 'CHECKOUT') return { ...state, current: action.branch };
    if (action.type === 'MERGE') return merge(state, action.branch);
    return state;
}

export function flowReducer(state, action) {
    if (action.type === 'RESET') return createFlowState();
    if (action.type !== 'ADVANCE' || state.storyIndex >= FLOW_STORY.length) return state;
    const step = FLOW_STORY[state.storyIndex];
    return {
        ...applyAction(state, step.action),
        storyIndex: state.storyIndex + 1,
        lastStep: step.command
    };
}

const NODE_RADIUS = 18;

function edgePath(parent, node) {
    const dx = node.x - parent.x;
    const dy = node.y - parent.y;
    const distance = Math.hypot(dx, dy) || 1;
    const endX = node.x - (dx / distance) * NODE_RADIUS;
    const endY = node.y - (dy / distance) * NODE_RADIUS;
    if (parent.y === node.y) return `M ${parent.x} ${parent.y} H ${endX}`;
    return `M ${parent.x} ${parent.y} L ${endX} ${endY}`;
}

export function layoutFlowGraph(state) {
    const nodeMap = new Map(state.nodes.map(node => [node.id, node]));
    const tipIds = new Set(state.branches.map(branch => branch.tip));
    const edges = [];

    state.nodes.forEach(node => {
        if (node.parent) {
            const parent = nodeMap.get(node.parent);
            if (parent) edges.push({
                id: `${parent.id}->${node.id}`,
                type: parent.branch === node.branch ? 'normal' : 'branch',
                color: node.color,
                d: edgePath(parent, node)
            });
        }
        if (node.mergeParent) {
            const parent = nodeMap.get(node.mergeParent);
            if (parent) edges.push({
                id: `${parent.id}->${node.id}:merge`,
                type: 'merge',
                color: node.color,
                d: edgePath(parent, node)
            });
        }
    });

    return {
        width: Math.max(620, Math.max(...state.nodes.map(node => node.x), 0) + 100),
        height: 320,
        lanes: state.branches.map(branch => ({ ...branch })),
        nodes: state.nodes.map(node => ({ ...node, isTip: tipIds.has(node.id) })),
        edges
    };
}

export function flowCurrentStep(state) {
    return FLOW_STORY[state.storyIndex] || null;
}
