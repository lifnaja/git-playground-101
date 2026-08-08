// ==========================================
// PAGE 2: COLLABORATION (USER A <-> USER B)
// ==========================================
let stateCollab = {
    localA: [],   // commits on User A's machine
    localB: [],   // commits on User B's machine
    remote: [],   // commits on GitHub
    step: 0,
    cloned: false,
    commitCounter: 1
};

function makeCommit(msg) {
    const hash = Math.random().toString(36).substring(2, 7);
    const c = { hash, msg };
    stateCollab.commitCounter++;
    return c;
}

function logCollab(user, cmd, desc) {
    const term = document.getElementById('collab-terminal');
    const time = new Date().toLocaleTimeString('th-TH', { hour12: false });
    const userColor = user === 'A' ? 'text-sky-400' : 'text-pink-400';
    term.innerHTML += `<div class="mt-1">
        <span class="text-gray-500">[${time}]</span>
        <span class="${userColor} font-bold">[User ${user}]</span>
        <span class="text-amber-300">$ ${cmd}</span>
        <div class="text-gray-400 text-[11px] pl-3">${desc}</div>
    </div>`;
    term.scrollTop = term.scrollHeight;
}

function commitCardHTML(c, colorSet) {
    return `
        <div class="file-card ${colorSet.bg} border ${colorSet.border} p-2.5 rounded-xl flex flex-col gap-1 text-xs ${colorSet.text} font-mono node-pop">
            <div class="flex items-center justify-between">
                <span class="font-bold ${colorSet.accent}"><i class="fa-solid fa-hashtag"></i> ${c.hash}</span>
            </div>
            <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
        </div>
    `;
}

function renderCollab() {
    const elA = document.getElementById('collab-local-a');
    const elB = document.getElementById('collab-local-b');
    const elR = document.getElementById('collab-remote');
    if (!elA || !elB || !elR) return;

    const emptyMsg = (txt) => `<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">${txt}</div>`;

    // User A
    elA.innerHTML = stateCollab.localA.length === 0 ? emptyMsg('ยังไม่มีโปรเจกต์') : '';
    stateCollab.localA.forEach(c => elA.innerHTML += commitCardHTML(c, {
        bg: 'bg-sky-500/10', border: 'border-sky-500/30', text: 'text-sky-200', accent: 'text-sky-400'
    }));

    // Remote
    if (!stateCollab.remote.length && stateCollab.step === 0) {
        elR.innerHTML = emptyMsg('ยังไม่มี Repo บน GitHub');
    } else {
        elR.innerHTML = stateCollab.remote.length === 0 ? emptyMsg('Repo ว่าง') : '';
        stateCollab.remote.forEach(c => elR.innerHTML += commitCardHTML(c, {
            bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-200', accent: 'text-purple-400'
        }));
    }

    // User B
    if (!stateCollab.cloned) {
        elB.innerHTML = emptyMsg('ยังไม่ได้ clone');
    } else {
        elB.innerHTML = stateCollab.localB.length === 0 ? emptyMsg('Repo ว่าง') : '';
        stateCollab.localB.forEach(c => elB.innerHTML += commitCardHTML(c, {
            bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-200', accent: 'text-pink-400'
        }));
    }

    // Remote status line
    const remoteStatus = document.getElementById('collab-remote-status');
    if (stateCollab.remote.length === 0) {
        remoteStatus.className = 'text-xs text-amber-400/80 mb-3';
        remoteStatus.innerHTML = '⚠️ ยังไม่มี Repo บน GitHub — รอ User A สร้างและ push';
    } else {
        remoteStatus.className = 'text-xs text-emerald-400/80 mb-3';
        remoteStatus.innerHTML = '✅ Repo กลางพร้อมใช้งาน — เป็นแหล่งความจริงกลาง (Single Source of Truth)';
    }

    // Counts
    document.getElementById('collab-count-a').innerText = stateCollab.localA.length;
    document.getElementById('collab-count-b').innerText = stateCollab.localB.length;
    document.getElementById('collab-count-remote').innerText = stateCollab.remote.length;
}

// Which user owns each step (A = sky, B = pink)
const collabStepOwner = { 1: 'sky', 2: 'pink', 3: 'sky', 4: 'pink', 5: 'pink', 6: 'sky' };
const collabBtnBase = 'flex flex-col items-start p-3 rounded-xl text-left transition group';
const collabActiveClass = {
    sky:  `${collabBtnBase} bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30`,
    pink: `${collabBtnBase} bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30`
};
const collabDisabledClass = `${collabBtnBase} bg-gray-800 border border-gray-700 opacity-50 cursor-not-allowed`;

// Enable only the next step button; disable all others
function collabAdvance(nextStepNum) {
    for (let i = 1; i <= 6; i++) {
        const btn = document.getElementById(`collab-btn-${i}`);
        if (!btn) continue;
        if (i === nextStepNum) {
            btn.disabled = false;
            btn.className = collabActiveClass[collabStepOwner[i]];
        } else {
            btn.disabled = true;
            btn.className = collabDisabledClass;
        }
    }
}

function setCollabExplanation(html) {
    document.getElementById('collab-explanation').innerHTML = html;
}

// Reuse the flying-card animation from basic.js.
// Call AFTER renderCollab() so both source & destination cards are in the DOM.
function collabFly(sourceId, destId, count) {
    animateTransfer(captureCardRects(sourceId), destId, count);
}

function collabStep1_initPushA() {
    const c1 = makeCommit('Initial commit: setup project');
    stateCollab.localA = [c1];
    stateCollab.remote = [ { ...c1 } ];
    stateCollab.step = 1;
    logCollab('A', 'git init', 'สร้าง Local Repository บนเครื่องของ A');
    logCollab('A', 'git commit -m "Initial commit"', `บันทึก commit แรก [${c1.hash}]`);
    logCollab('A', 'git remote add origin <url> && git push -u origin main', 'สร้าง Repo บน GitHub แล้วอัปโหลด commit ขึ้นไป');
    setCollabExplanation(`
        <div class="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl space-y-1">
            <div class="font-bold text-sky-400 font-mono text-xs">User A: init + push</div>
            <p>A เริ่มโปรเจกต์ในเครื่องตัวเอง สร้าง commit แรก แล้ว <code class="text-purple-300">push</code> ขึ้น GitHub เพื่อให้มี "แหล่งกลาง" ที่ทีมแชร์กันได้</p>
        </div>
    `);
    collabAdvance(2);
    renderCollab();
    collabFly('collab-local-a', 'collab-remote', 1); // push c1 up to GitHub
}

function collabStep2_cloneB() {
    stateCollab.cloned = true;
    stateCollab.localB = stateCollab.remote.map(c => ({ ...c }));
    const gained = stateCollab.localB.length;
    stateCollab.step = 2;
    logCollab('B', 'git clone <url>', `ก๊อป Repo ทั้งหมดจาก GitHub ลงเครื่อง B (ได้ ${stateCollab.localB.length} commit)`);
    setCollabExplanation(`
        <div class="p-3 bg-pink-500/10 border border-pink-500/30 rounded-xl space-y-1">
            <div class="font-bold text-pink-400 font-mono text-xs">User B: clone</div>
            <p>B เข้าร่วมทีม ใช้ <code class="text-purple-300">git clone</code> ดึงทั้ง Repo จาก GitHub มาลงเครื่องครั้งแรก ตอนนี้ A และ B มีโค้ดชุดเดียวกันแล้ว</p>
        </div>
    `);
    collabAdvance(3);
    renderCollab();
    collabFly('collab-remote', 'collab-local-b', gained); // clone repo down to B
}

function collabStep3_commitPushA() {
    const c2 = makeCommit('Add login feature');
    stateCollab.localA.push(c2);
    stateCollab.remote.push({ ...c2 });
    stateCollab.step = 3;
    logCollab('A', 'git commit -m "Add login feature"', `A แก้โค้ดและสร้าง commit ใหม่ [${c2.hash}]`);
    logCollab('A', 'git push', 'อัปโหลด commit ใหม่ขึ้น GitHub');
    setCollabExplanation(`
        <div class="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl space-y-1">
            <div class="font-bold text-sky-400 font-mono text-xs">User A: commit + push</div>
            <p>A ทำงานต่อ แล้ว push ขึ้นกลาง สังเกตว่า <span class="text-pink-400">B ยังไม่เห็นงานนี้</span> จนกว่าจะ pull</p>
        </div>
    `);
    collabAdvance(4);
    renderCollab();
    collabFly('collab-local-a', 'collab-remote', 1); // push c2 up to GitHub
}

function collabStep4_pullB() {
    const beforeB = stateCollab.localB.length;
    stateCollab.localB = stateCollab.remote.map(c => ({ ...c }));
    const gained = stateCollab.localB.length - beforeB;
    stateCollab.step = 4;
    logCollab('B', 'git pull', 'ดึงงานล่าสุดจาก GitHub — B ได้ commit ของ A ครบแล้ว');
    setCollabExplanation(`
        <div class="p-3 bg-pink-500/10 border border-pink-500/30 rounded-xl space-y-1">
            <div class="font-bold text-pink-400 font-mono text-xs">User B: pull</div>
            <p>B ใช้ <code class="text-purple-300">git pull</code> ดึงงานของ A ลงมา ตอนนี้ B sync ตรงกับ GitHub แล้ว</p>
        </div>
    `);
    collabAdvance(5);
    renderCollab();
    collabFly('collab-remote', 'collab-local-b', gained); // pull A's work down to B
}

function collabStep5_commitPushB() {
    const c3 = makeCommit('Add profile page');
    stateCollab.localB.push(c3);
    stateCollab.remote.push({ ...c3 });
    stateCollab.step = 5;
    logCollab('B', 'git commit -m "Add profile page"', `B แก้โค้ดและสร้าง commit ใหม่ [${c3.hash}]`);
    logCollab('B', 'git push', 'อัปโหลดงานของ B ขึ้น GitHub');
    setCollabExplanation(`
        <div class="p-3 bg-pink-500/10 border border-pink-500/30 rounded-xl space-y-1">
            <div class="font-bold text-pink-400 font-mono text-xs">User B: commit + push</div>
            <p>ถึงตา B ทำงานบ้าง แล้ว push ขึ้นกลาง ตอนนี้ <span class="text-sky-400">A ยังไม่เห็นงานของ B</span> จนกว่าจะ pull</p>
        </div>
    `);
    collabAdvance(6);
    renderCollab();
    collabFly('collab-local-b', 'collab-remote', 1); // push c3 up to GitHub
}

function collabStep6_pullA() {
    const beforeA = stateCollab.localA.length;
    stateCollab.localA = stateCollab.remote.map(c => ({ ...c }));
    const gained = stateCollab.localA.length - beforeA;
    stateCollab.step = 6;
    logCollab('A', 'git pull', 'A ดึงงานของ B ลงมา — ทั้งทีม sync ตรงกันครบทุกเครื่องแล้ว 🎉');
    setCollabExplanation(`
        <div class="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-1">
            <div class="font-bold text-emerald-400 font-mono text-xs">🎉 ทั้งทีม sync ตรงกัน!</div>
            <p>ตอนนี้ A, B และ GitHub มี commit ครบชุดเดียวกัน นี่คือวงจรการทำงานร่วมกันพื้นฐาน: <strong>pull ก่อนเริ่ม → commit → push → เพื่อน pull</strong> วนไปเรื่อยๆ</p>
        </div>
    `);
    collabAdvance(-1); // no next step
    renderCollab();
    collabFly('collab-remote', 'collab-local-a', gained); // pull B's work down to A
}

function resetCollab() {
    stateCollab = {
        localA: [], localB: [], remote: [],
        step: 0, cloned: false, commitCounter: 1
    };
    const term = document.getElementById('collab-terminal');
    term.innerHTML = '> รีเซ็ตสำเร็จ กดปุ่ม "1. [A] git init + push" เพื่อเริ่มใหม่...';
    setCollabExplanation(`
        <p class="p-3 bg-gray-950 rounded-xl border border-gray-800">
            📌 <strong class="text-white">แนวคิดหลัก:</strong> ทุกคนมี Repo ของตัวเองในเครื่อง (Local) ส่วน <span class="text-purple-400">GitHub</span> เป็นตัวกลาง
            <br>• <code class="text-purple-300">push</code> = ส่งงานขึ้นกลาง
            <br>• <code class="text-purple-300">pull</code> = ดึงงานล่าสุดจากกลางลงมา
            <br>• <code class="text-purple-300">clone</code> = ก๊อป Repo ครั้งแรก
        </p>
    `);
    collabAdvance(1);
    renderCollab();
}
