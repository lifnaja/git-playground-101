export const FLOW_FEATURES = [
    { name: 'feature/login', y: 180, color: '#A855F7', tw: 'purple' },
    { name: 'feature/payment', y: 250, color: '#F97316', tw: 'orange' }
];

export const FLOW_STORY = [
    ['git checkout -b feature/login dev', 'สร้าง feature/login จาก dev', { type: 'NEW_FEATURE' }],
    ['git commit -m "add login form"', 'commit ฟอร์ม login', { type: 'COMMIT', label: 'f1' }],
    ['git commit -m "validate password"', 'commit การตรวจรหัสผ่าน', { type: 'COMMIT', label: 'f2' }],
    ['git commit -m "handle login errors"', 'commit จัดการ error ตอน login', { type: 'COMMIT', label: 'f3' }],
    ['git checkout -b feature/payment dev', 'สร้าง feature/payment จาก dev เพื่อทำงานขนานกัน', { type: 'NEW_FEATURE', branch: 'dev' }],
    ['git commit -m "add payment form"', 'commit ฟอร์มชำระเงิน', { type: 'COMMIT', label: 'p1' }],
    ['git commit -m "integrate gateway"', 'commit เชื่อม payment gateway', { type: 'COMMIT', label: 'p2' }],
    ['git commit -m "add receipt"', 'commit ใบเสร็จ', { type: 'COMMIT', label: 'p3' }],
    ['git commit -m "test payment flow"', 'commit ทดสอบ payment flow', { type: 'COMMIT', label: 'p4' }],
    ['git checkout dev', 'กลับมาที่ dev เพื่อเตรียม merge', { type: 'CHECKOUT', branch: 'dev' }],
    ['git merge feature/login', 'merge feature/login เข้า dev', { type: 'MERGE', branch: 'feature/login', label: 'merge' }],
    ['git merge feature/payment', 'merge feature/payment เข้า dev', { type: 'MERGE', branch: 'feature/payment', label: 'merge' }],
    ['git checkout main', 'สลับไป main เพื่อ release', { type: 'CHECKOUT', branch: 'main' }],
    ['git merge dev', 'release dev เข้า main เป็น v1.0.0', { type: 'MERGE', branch: 'dev', label: 'v1.0.0' }]
].map(([command, text, action]) => ({ command, text, action }));

const BASE_BRANCHES = [
    { name: 'main', y: 40, color: '#10B981', tw: 'emerald' },
    { name: 'dev', y: 110, color: '#3B82F6', tw: 'blue' }
];

const FLOW_X_STEP = 120;

export function createFlowState() {
    return {
        current: 'dev',
        counter: 2,
        featureCount: 0,
        storyIndex: 0,
        nodes: [
            { id: 'c1', branch: 'main', x: 60, y: 40, color: '#10B981', label: 'init', parent: null },
            { id: 'c2', branch: 'dev', x: 160, y: 110, color: '#3B82F6', label: 'dev', parent: 'c1' }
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

function commit(state, label) {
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
        label: label || id,
        parent: branch.tip
    };
    return {
        ...state,
        counter: state.counter + 1,
        nodes: [...state.nodes, node],
        branches: state.branches.map(item => item.name === branch.name ? { ...item, tip: id, nextX: x + FLOW_X_STEP } : item)
    };
}

function merge(state, sourceName, label) {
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
        label: label || id,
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
    if (action.type === 'COMMIT') return commit(state, action.label);
    if (action.type === 'CHECKOUT') return { ...state, current: action.branch };
    if (action.type === 'MERGE') return merge(state, action.branch, action.label);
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
