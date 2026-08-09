// ==========================================
// PAGE 3: GIT FLOW STORY MODE
// Press Space (or "ถัดไป") to walk through a narrated Git Flow one step at a
// time. Each step drives the same commit-graph engine (checkout/commit/merge/
// new feature branch) so the graph grows and animates as the story unfolds.
// ==========================================
const FLOW_BASE = {
    main: { y: 40,  color: '#10B981', tw: 'emerald' },
    dev:  { y: 110, color: '#3B82F6', tw: 'blue' }
};
const FLOW_FEATURES = [
    { name: 'feature/login',   y: 180, color: '#A855F7', tw: 'purple' },
    { name: 'feature/profile', y: 250, color: '#EC4899', tw: 'pink' }
];

let flowState;
let flowStoryIndex = 0;

function flowInitState() {
    flowState = {
        current: 'dev',
        counter: 2,
        x: 260,
        featureCount: 0,
        nodes: [
            { id: 'c1', branch: 'main', x: 60,  y: 40,  color: '#10B981', label: 'c1', parent: null },
            { id: 'c2', branch: 'dev',  x: 160, y: 110, color: '#3B82F6', label: 'c2', parent: 'c1' }
        ],
        branches: [
            { name: 'main', y: 40,  color: '#10B981', tw: 'emerald', tip: 'c1' },
            { name: 'dev',  y: 110, color: '#3B82F6', tw: 'blue',    tip: 'c2' }
        ]
    };
}

const flowBranch = (name) => flowState.branches.find(b => b.name === name);

function flowSetExplanation(html) {
    const el = document.getElementById('flow-explanation');
    if (el) el.innerHTML = html;
}

// --- Low-level engine ops (used by the story) ---
function flowNewFeature() {
    if (flowState.featureCount >= FLOW_FEATURES.length) return;
    const f = FLOW_FEATURES[flowState.featureCount];
    const from = flowBranch(flowState.current);
    flowState.branches.push({ name: f.name, y: f.y, color: f.color, tw: f.tw, tip: from.tip });
    flowState.current = f.name;
    flowState.featureCount++;
    renderGitFlowGraph();
}

function flowCheckout(branch) {
    flowState.current = branch;
    renderGitFlowGraph();
}

function flowCommit() {
    const b = flowBranch(flowState.current);
    flowState.counter++;
    const id = 'c' + flowState.counter;
    flowState.nodes.push({ id, branch: b.name, x: flowState.x, y: b.y, color: b.color, label: id, parent: b.tip });
    b.tip = id;
    flowState.x += 90;
    renderGitFlowGraph();
}

function flowMerge(from) {
    const to = flowBranch(flowState.current);
    const src = flowBranch(from);
    if (!src || from === to.name) return;
    flowState.counter++;
    const id = 'm' + flowState.counter;
    flowState.nodes.push({ id, branch: to.name, x: flowState.x, y: to.y, color: to.color, label: id, parent: to.tip, mergeParent: src.tip });
    to.tip = id;
    flowState.x += 90;
    renderGitFlowGraph();
}

// --- The narrated story (each Space press runs one entry) ---
const FLOW_STORY = [
    {
        cmd: 'git checkout -b feature/login dev',
        do: () => { flowState.current = 'dev'; flowNewFeature(); },
        text: 'พนักงานคนแรกรับงานทำระบบ Login จึง <b>แตก branch</b> <code class="text-purple-300">feature/login</code> ออกจาก <code class="text-blue-300">dev</code> เพื่อทำงานแยกโดยไม่กระทบใคร'
    },
    {
        cmd: 'git commit -m "add login form"',
        do: () => flowCommit(),
        text: 'เขียนฟอร์ม login แล้ว <b>commit</b> — งานอยู่บน <code class="text-purple-300">feature/login</code> เท่านั้น dev/main ยังไม่เปลี่ยน'
    },
    {
        cmd: 'git commit -m "validate password"',
        do: () => flowCommit(),
        text: 'commit เพิ่มอีกก้อน (ตรวจรหัสผ่าน) — เห็นว่า branch feature ยาวขึ้นเรื่อยๆ ตามงานที่ทำ'
    },
    {
        cmd: 'git checkout dev',
        do: () => flowCheckout('dev'),
        text: 'ทำ feature เสร็จแล้ว <b>สลับกลับมาที่</b> <code class="text-blue-300">dev</code> เพื่อเตรียมรวมงาน'
    },
    {
        cmd: 'git merge feature/login',
        do: () => flowMerge('feature/login'),
        text: '<b>merge</b> งาน login กลับเข้า <code class="text-blue-300">dev</code> เกิดเป็น merge commit — ตอนนี้ dev มีฟีเจอร์ login แล้ว'
    },
    {
        cmd: 'git checkout -b feature/profile dev',
        do: () => { flowState.current = 'dev'; flowNewFeature(); },
        text: 'อีกคนรับงานหน้า Profile จึงแตก <code class="text-pink-300">feature/profile</code> จาก dev — <b>ทำขนานกันได้</b> โดยไม่ชนกัน'
    },
    {
        cmd: 'git commit -m "add profile page"',
        do: () => flowCommit(),
        text: 'ทำหน้า profile แล้ว commit บน branch ของตัวเอง'
    },
    {
        cmd: 'git checkout dev',
        do: () => flowCheckout('dev'),
        text: 'กลับมาที่ <code class="text-blue-300">dev</code> อีกครั้งเพื่อรวมงาน profile'
    },
    {
        cmd: 'git merge feature/profile',
        do: () => flowMerge('feature/profile'),
        text: '<b>merge</b> profile เข้า dev — ตอนนี้ <code class="text-blue-300">dev</code> รวมทั้ง login และ profile ครบ พร้อมทดสอบ'
    },
    {
        cmd: 'git checkout main',
        do: () => flowCheckout('main'),
        text: 'ทดสอบบน dev ผ่านหมดแล้ว สลับไป <code class="text-emerald-300">main</code> เพื่อปล่อยขึ้นระบบจริง'
    },
    {
        cmd: 'git merge dev',
        do: () => flowMerge('dev'),
        text: '🎉 <b>Release!</b> merge <code class="text-blue-300">dev</code> เข้า <code class="text-emerald-300">main</code> — โค้ดทั้งหมดขึ้นโปรดักชันแล้ว นี่คือวงจร Git Flow มาตรฐาน'
    }
];

function advanceStory() {
    if (!flowState) resetGitFlow();
    if (flowStoryIndex >= FLOW_STORY.length) return;
    const step = FLOW_STORY[flowStoryIndex];
    step.do();
    flowStoryIndex++;
    flowSetExplanation(`
        <div class="p-3 bg-gray-950 border border-gray-800 rounded-xl space-y-1">
            <div class="font-bold text-amber-300 font-mono text-xs">$ ${step.cmd}</div>
            <p class="leading-relaxed">${step.text}</p>
        </div>
    `);
    renderStoryControls();
}

// --- Rendering ---
function renderGitFlowGraph() {
    if (!flowState) flowInitState();

    const svgLines = document.getElementById('git-graph-lines');
    const container = document.getElementById('git-nodes-container');
    const inner = document.getElementById('git-graph-inner');
    if (!svgLines || !container) return;

    const maxX = flowState.nodes.reduce((m, n) => Math.max(m, n.x), 0);
    if (inner) inner.style.width = (maxX + 100) + 'px';

    svgLines.innerHTML = '';
    container.innerHTML = '';

    // Guidelines per branch lane
    flowState.branches.forEach(b => {
        svgLines.innerHTML += `<line x1="0" y1="${b.y}" x2="100%" y2="${b.y}" stroke="${b.color}" stroke-opacity="0.15" stroke-width="2" stroke-dasharray="4"/>`;
    });

    // Edges
    flowState.nodes.forEach(node => {
        if (node.parent) {
            const p = flowState.nodes.find(n => n.id === node.parent);
            if (p) svgLines.innerHTML += `<line x1="${p.x}" y1="${p.y}" x2="${node.x}" y2="${node.y}" stroke="${node.color}" stroke-width="3" stroke-linecap="round"/>`;
        }
        if (node.mergeParent) {
            const mp = flowState.nodes.find(n => n.id === node.mergeParent);
            if (mp) svgLines.innerHTML += `<line x1="${mp.x}" y1="${mp.y}" x2="${node.x}" y2="${node.y}" stroke="${node.color}" stroke-width="3" stroke-dasharray="3,3" stroke-linecap="round"/>`;
        }
    });

    // Nodes (only the most recently added one pops, so the graph doesn't re-flicker each step)
    const newestId = flowState.nodes.length ? flowState.nodes[flowState.nodes.length - 1].id : null;
    flowState.nodes.forEach(node => {
        const branch = flowBranch(node.branch);
        const isTip = branch && branch.tip === node.id;
        const div = document.createElement('div');
        div.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer' + (node.id === newestId ? ' node-pop' : '');
        div.style.left = `${node.x}px`;
        div.style.top = `${node.y}px`;
        div.innerHTML = `
            <div class="w-7 h-7 rounded-full flex items-center justify-center border-2 ${isTip ? 'border-white' : 'border-gray-900'} shadow-lg text-xs font-bold text-white transition-transform group-hover:scale-125" style="background-color: ${node.color}">
                <i class="fa-solid fa-code-commit text-[10px]"></i>
            </div>
            <span class="mt-1 text-[10px] font-mono bg-gray-900/90 text-gray-200 px-2 py-0.5 rounded border border-gray-800 whitespace-nowrap shadow-md">
                ${node.label}
            </span>
        `;
        container.appendChild(div);
    });

    renderStoryControls();
}

function renderStoryControls() {
    // HEAD badge
    const curB = flowBranch(flowState.current);
    const badge = document.getElementById('current-head-badge');
    if (badge && curB) {
        badge.innerText = 'HEAD: ' + flowState.current;
        badge.className = `px-3 py-1 bg-${curB.tw}-500/10 border border-${curB.tw}-500/30 text-${curB.tw}-400 text-xs font-mono rounded-full`;
    }

    // Progress
    const prog = document.getElementById('story-progress');
    if (prog) prog.innerText = `ขั้น ${flowStoryIndex}/${FLOW_STORY.length}`;

    // Next button
    const next = document.getElementById('story-next');
    if (next) {
        const done = flowStoryIndex >= FLOW_STORY.length;
        next.disabled = done;
        next.className = 'flex-1 py-3 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 ' +
            (done ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20');
        next.innerHTML = done
            ? '✅ จบเรื่องแล้ว — กด "เริ่มใหม่"'
            : 'ถัดไป <kbd class="px-1.5 py-0.5 bg-black/30 rounded text-xs border border-white/20">Space</kbd>';
    }
}

function resetGitFlow() {
    flowInitState();
    flowStoryIndex = 0;
    flowSetExplanation(`
        <p class="p-3 bg-gray-950 rounded-xl border border-gray-800 text-xs leading-relaxed">
            📌 <strong class="text-white">เริ่มต้น:</strong> มี <span class="text-emerald-400">main</span> (โปรดักชัน) และ <span class="text-blue-400">dev</span> (รวมงานทีม)
            <br>กด <kbd class="px-1.5 py-0.5 bg-gray-800 rounded border border-gray-700">Space</kbd> เพื่อเริ่มเล่าเรื่อง Git Flow ทีละขั้น
        </p>
    `);
    renderGitFlowGraph();
}

// Space advances the story when the Git Flow page is visible
window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' && e.key !== ' ') return;
    const flow = document.getElementById('page-flow');
    if (!flow || flow.classList.contains('hidden')) return;
    e.preventDefault();
    advanceStory();
});
