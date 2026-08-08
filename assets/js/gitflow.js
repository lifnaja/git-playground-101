// ==========================================
// PAGE 3: GIT FLOW & BRANCHING GRAPH LOGIC
// ==========================================
let gitFlowStep = 0;

/*
   Graph Nodes Definition:
   y-positions: main = 40px, dev = 120px, feature = 200px
*/
const flowNodes = [
    // Initial Nodes
    { id: 'c1', branch: 'main', x: 60, y: 40, label: 'c1: Initial', color: '#10B981', visible: true },
    { id: 'c2', branch: 'dev', x: 160, y: 120, label: 'c2: Init Dev', color: '#3B82F6', visible: true, parent: 'c1' },
    
    // Step 1: Branch Feature
    { id: 'f1', branch: 'feature', x: 280, y: 200, label: 'f1: Checkout', color: '#A855F7', visible: false, parent: 'c2' },
    
    // Step 2: Commit on Feature
    { id: 'f2', branch: 'feature', x: 400, y: 200, label: 'f2: Add Login', color: '#A855F7', visible: false, parent: 'f1' },
    
    // Step 3: Merge Feature to Dev
    { id: 'c3', branch: 'dev', x: 520, y: 120, label: 'c3: Merge Feature', color: '#3B82F6', visible: false, parent: 'c2', mergeParent: 'f2' },
    
    // Step 4: Merge Dev to Main
    { id: 'm1', branch: 'main', x: 640, y: 40, label: 'm1: Release v1.0', color: '#10B981', visible: false, parent: 'c1', mergeParent: 'c3' }
];

function renderGitFlowGraph() {
    const svgLines = document.getElementById('git-graph-lines');
    const container = document.getElementById('git-nodes-container');
    if (!svgLines || !container) return;

    svgLines.innerHTML = '';
    container.innerHTML = '';

    // Draw Horizontal Branch Guidelines
    const linesY = [
        { y: 40, color: 'rgba(16, 185, 129, 0.15)', name: 'main' },
        { y: 120, color: 'rgba(59, 130, 246, 0.15)', name: 'dev' },
        { y: 200, color: 'rgba(168, 85, 247, 0.15)', name: 'feature/auth' }
    ];

    linesY.forEach(l => {
        svgLines.innerHTML += `<line x1="0" y1="${l.y}" x2="100%" y2="${l.y}" stroke="${l.color}" stroke-width="2" stroke-dasharray="4"/>`;
    });

    // Filter Visible Nodes
    const visibleNodes = flowNodes.filter(n => n.visible);

    // Draw Connections / Edges
    visibleNodes.forEach(node => {
        if (node.parent) {
            const parentNode = flowNodes.find(n => n.id === node.parent);
            if (parentNode && parentNode.visible) {
                svgLines.innerHTML += `<line x1="${parentNode.x}" y1="${parentNode.y}" x2="${node.x}" y2="${node.y}" stroke="${node.color}" stroke-width="3" stroke-linecap="round"/>`;
            }
        }
        if (node.mergeParent) {
            const mergeNode = flowNodes.find(n => n.id === node.mergeParent);
            if (mergeNode && mergeNode.visible) {
                svgLines.innerHTML += `<line x1="${mergeNode.x}" y1="${mergeNode.y}" x2="${node.x}" y2="${node.y}" stroke="${node.color}" stroke-width="3" stroke-dasharray="3,3" stroke-linecap="round"/>`;
            }
        }
    });

    // Draw Nodes
    visibleNodes.forEach(node => {
        const nodeDiv = document.createElement('div');
        nodeDiv.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer node-pop';
        nodeDiv.style.left = `${node.x}px`;
        nodeDiv.style.top = `${node.y}px`;

        nodeDiv.innerHTML = `
            <div class="w-7 h-7 rounded-full flex items-center justify-center border-2 border-gray-900 shadow-lg text-xs font-bold text-white transition-transform group-hover:scale-125" style="background-color: ${node.color}">
                <i class="fa-solid fa-code-commit text-[10px]"></i>
            </div>
            <span class="mt-1 text-[10px] font-mono bg-gray-900/90 text-gray-200 px-2 py-0.5 rounded border border-gray-800 whitespace-nowrap shadow-md">
                ${node.label}
            </span>
        `;
        container.appendChild(nodeDiv);
    });
}

// Flow Steps Functions
function flowStep1CheckoutFeature() {
    gitFlowStep = 1;
    flowNodes.find(n => n.id === 'f1').visible = true;

    document.getElementById('current-head-badge').innerText = 'HEAD อยู่ที่: feature/auth';
    document.getElementById('current-head-badge').className = 'px-3 py-1 bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-mono rounded-full';

    document.getElementById('flow-explanation').innerHTML = `
        <div class="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-1">
            <div class="font-bold text-purple-400 font-mono text-xs">คำสั่ง: git checkout -b feature/auth dev</div>
            <p>สร้าง Branch ใหม่ชื่อ <code class="text-purple-300">feature/auth</code> โดยแตกยอดออกมาจากจุดล่าสุดของ <code class="text-blue-300">dev</code></p>
        </div>
    `;

    // Button States
    document.getElementById('flow-btn-1').disabled = true;
    document.getElementById('flow-btn-1').classList.add('opacity-50', 'cursor-not-allowed');

    const btn2 = document.getElementById('flow-btn-2');
    btn2.disabled = false;
    btn2.className = "mt-3 w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-mono transition font-semibold shadow-lg shadow-purple-600/20";

    renderGitFlowGraph();
}

function flowStep2CommitFeature() {
    gitFlowStep = 2;
    flowNodes.find(n => n.id === 'f2').visible = true;

    document.getElementById('flow-explanation').innerHTML = `
        <div class="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-1">
            <div class="font-bold text-purple-400 font-mono text-xs">คำสั่ง: git commit -m "Add Login"</div>
            <p>พัฒนาโค้ดและสร้าง Commit snapshot (f2) บน Branch <code class="text-purple-300">feature/auth</code> โดยไม่กระทบ Branch อื่นๆ</p>
        </div>
    `;

    document.getElementById('flow-btn-2').disabled = true;
    document.getElementById('flow-btn-2').classList.add('opacity-50', 'cursor-not-allowed');

    const btn3 = document.getElementById('flow-btn-3');
    btn3.disabled = false;
    btn3.className = "mt-3 w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono transition font-semibold shadow-lg shadow-blue-600/20";

    renderGitFlowGraph();
}

function flowStep3MergeToDev() {
    gitFlowStep = 3;
    flowNodes.find(n => n.id === 'c3').visible = true;

    document.getElementById('current-head-badge').innerText = 'HEAD อยู่ที่: dev';
    document.getElementById('current-head-badge').className = 'px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono rounded-full';

    document.getElementById('flow-explanation').innerHTML = `
        <div class="p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl space-y-1">
            <div class="font-bold text-blue-400 font-mono text-xs">คำสั่ง: git checkout dev && git merge feature/auth</div>
            <p>สลับกลับมาที่ <code class="text-blue-300">dev</code> แล้วดึงรวมโค้ดจาก <code class="text-purple-300">feature/auth</code> เข้ามารวมกันเกิดเป็น Merge Commit (c3)</p>
        </div>
    `;

    document.getElementById('flow-btn-3').disabled = true;
    document.getElementById('flow-btn-3').classList.add('opacity-50', 'cursor-not-allowed');

    const btn4 = document.getElementById('flow-btn-4');
    btn4.disabled = false;
    btn4.className = "mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono transition font-semibold shadow-lg shadow-emerald-600/20";

    renderGitFlowGraph();
}

function flowStep4MergeToMain() {
    gitFlowStep = 4;
    flowNodes.find(n => n.id === 'm1').visible = true;

    document.getElementById('current-head-badge').innerText = 'HEAD อยู่ที่: main';
    document.getElementById('current-head-badge').className = 'px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono rounded-full';

    document.getElementById('flow-explanation').innerHTML = `
        <div class="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-1">
            <div class="font-bold text-emerald-400 font-mono text-xs">คำสั่ง: git checkout main && git merge dev</div>
            <p>🎉 สลับไปที่ <code class="text-emerald-300">main</code> เพื่อปล่อย Release เวอร์ชันใหม่สำเร็จ! โค้ดทั้งหมดพร้อมใช้งานบนระบบจริงแล้ว</p>
        </div>
    `;

    document.getElementById('flow-btn-4').disabled = true;
    document.getElementById('flow-btn-4').classList.add('opacity-50', 'cursor-not-allowed');

    renderGitFlowGraph();
}

function resetGitFlow() {
    gitFlowStep = 0;
    flowNodes.forEach(n => {
        if (n.id !== 'c1' && n.id !== 'c2') {
            n.visible = false;
        }
    });

    document.getElementById('current-head-badge').innerText = 'HEAD อยู่ที่: dev';
    document.getElementById('current-head-badge').className = 'px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono rounded-full';

    document.getElementById('flow-explanation').innerHTML = `
        <p class="p-3 bg-gray-950 rounded-xl border border-gray-800 text-xs">
            📌 <strong class="text-white">เริ่มต้น:</strong> ปัจจุบันคุณมี Branch <span class="text-emerald-400">main</span> ไว้สำหรับโค้ดขึ้นระบบจริง และ <span class="text-blue-400">dev</span> ไว้สำหรับรวบรวมฟีเจอร์ในทีม
        </p>
    `;

    // Reset buttons
    const btn1 = document.getElementById('flow-btn-1');
    btn1.disabled = false;
    btn1.className = "mt-3 w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-mono transition font-semibold shadow-lg shadow-purple-600/20";

    ['btn-2', 'btn-3', 'btn-4'].forEach(id => {
        const btn = document.getElementById(`flow-${id}`);
        btn.disabled = true;
        btn.className = "mt-3 w-full py-2 bg-gray-800 text-gray-500 rounded-lg text-xs font-mono transition font-semibold cursor-not-allowed";
    });

    renderGitFlowGraph();
}
