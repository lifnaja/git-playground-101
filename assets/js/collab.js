// ==========================================
// PAGE 2: COLLABORATION SANDBOX (USER A <-> USER B)
// Free-form: each user has their own commit/push/pull (B also clone).
// Buttons enable based on real ahead/behind state vs the GitHub remote.
// ==========================================
let stateCollab = {
    localA: [],   // commits on User A's machine
    localB: [],   // commits on User B's machine
    remote: [],   // commits on GitHub
    cloned: false,
    commitCounter: 0
};

// Pool of realistic commit messages (cycled)
const COLLAB_MSGS = [
    'setup project', 'add login page', 'add profile page', 'fix navbar bug',
    'update styles', 'add unit tests', 'refactor api', 'improve README'
];

function makeCommit(user) {
    const hash = Math.random().toString(36).substring(2, 7);
    const msg = COLLAB_MSGS[stateCollab.commitCounter % COLLAB_MSGS.length];
    const seq = stateCollab.commitCounter; // global order across A & B
    stateCollab.commitCounter++;
    return { hash, msg, author: user, seq };
}

// Commits present in `src` but not in `dst` (compared by hash)
function commitsNotIn(src, dst) {
    return src.filter(c => !dst.some(d => d.hash === c.hash));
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
    const authorColor = c.author === 'A' ? 'text-sky-300 bg-sky-500/15' : 'text-pink-300 bg-pink-500/15';
    return `
        <div class="file-card ${colorSet.bg} border ${colorSet.border} p-2.5 rounded-xl flex flex-col gap-1 text-xs ${colorSet.text} font-mono node-pop">
            <div class="flex items-center justify-between">
                <span class="font-bold ${colorSet.accent}"><i class="fa-solid fa-hashtag"></i> ${c.hash}</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded ${authorColor}">by ${c.author}</span>
            </div>
            <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
        </div>
    `;
}

// --- Button styling helpers ---
const COLLAB_BTN_BASE = 'w-full py-2 px-3 rounded-lg text-xs font-mono transition font-semibold flex items-center justify-between gap-2';
const COLLAB_BTN_DISABLED = COLLAB_BTN_BASE + ' bg-gray-800 text-gray-500 cursor-not-allowed';
function collabBtnActive(color) {
    return COLLAB_BTN_BASE + ` bg-${color}-600 hover:bg-${color}-500 text-white shadow`;
}

function setCollabBtn(id, enabled, activeClass, badgeId, badgeText) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = !enabled;
    btn.className = enabled ? activeClass : COLLAB_BTN_DISABLED;
    if (badgeId) {
        const b = document.getElementById(badgeId);
        if (b) b.textContent = badgeText || '';
    }
}

function setCollabStatus(id, active, ahead, behind) {
    const el = document.getElementById(id);
    if (!el) return;
    const base = 'text-[10px] font-mono px-2 py-0.5 rounded-full border ';
    if (!active) {
        el.className = base + 'bg-gray-800 text-gray-500 border-gray-700';
        el.textContent = 'ยังไม่ clone';
        return;
    }
    if (ahead === 0 && behind === 0) {
        el.className = base + 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
        el.textContent = 'sync ✓';
        return;
    }
    const parts = [];
    if (ahead) parts.push(`↑${ahead}`);
    if (behind) parts.push(`↓${behind}`);
    el.className = base + 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    el.textContent = parts.join(' ');
}

function renderCollab() {
    const elA = document.getElementById('collab-local-a');
    const elB = document.getElementById('collab-local-b');
    const elR = document.getElementById('collab-remote');
    if (!elA || !elB || !elR) return;

    const emptyMsg = (txt) => `<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">${txt}</div>`;

    // User A (always has a repo — git init already done)
    elA.innerHTML = stateCollab.localA.length === 0 ? emptyMsg('Repo ว่าง — กด commit เพื่อเริ่ม') : '';
    [...stateCollab.localA].reverse().forEach(c => elA.innerHTML += commitCardHTML(c, {
        bg: 'bg-sky-500/10', border: 'border-sky-500/30', text: 'text-sky-200', accent: 'text-sky-400'
    }));

    // Remote
    if (stateCollab.remote.length === 0) {
        elR.innerHTML = emptyMsg('ยังไม่มี Repo บน GitHub');
    } else {
        elR.innerHTML = '';
        [...stateCollab.remote].reverse().forEach(c => elR.innerHTML += commitCardHTML(c, {
            bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-200', accent: 'text-purple-400'
        }));
    }

    // User B
    if (!stateCollab.cloned) {
        elB.innerHTML = emptyMsg('ยังไม่ได้ clone');
    } else {
        elB.innerHTML = stateCollab.localB.length === 0 ? emptyMsg('Repo ว่าง') : '';
        [...stateCollab.localB].reverse().forEach(c => elB.innerHTML += commitCardHTML(c, {
            bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-200', accent: 'text-pink-400'
        }));
    }

    // Remote status line
    const remoteStatus = document.getElementById('collab-remote-status');
    if (stateCollab.remote.length === 0) {
        remoteStatus.className = 'text-xs text-amber-400/80 mb-3';
        remoteStatus.innerHTML = '⚠️ ยังไม่มี Repo บน GitHub — รอ User A push ครั้งแรก';
    } else {
        remoteStatus.className = 'text-xs text-emerald-400/80 mb-3';
        remoteStatus.innerHTML = '✅ Repo กลางพร้อมใช้งาน — เป็นแหล่งความจริงกลาง (Single Source of Truth)';
    }

    // Counts
    document.getElementById('collab-count-a').innerText = stateCollab.localA.length;
    document.getElementById('collab-count-b').innerText = stateCollab.localB.length;
    document.getElementById('collab-count-remote').innerText = stateCollab.remote.length;

    // --- Compute ahead/behind and drive buttons ---
    const aheadA = commitsNotIn(stateCollab.localA, stateCollab.remote).length;
    const behindA = commitsNotIn(stateCollab.remote, stateCollab.localA).length;
    const aheadB = stateCollab.cloned ? commitsNotIn(stateCollab.localB, stateCollab.remote).length : 0;
    const behindB = stateCollab.cloned ? commitsNotIn(stateCollab.remote, stateCollab.localB).length : 0;

    setCollabStatus('collab-status-a', true, aheadA, behindA);
    setCollabStatus('collab-status-b', stateCollab.cloned, aheadB, behindB);

    // User A buttons
    setCollabBtn('collab-a-commit', true, collabBtnActive('sky'));
    setCollabBtn('collab-a-push', aheadA > 0, collabBtnActive('purple'), 'collab-a-push-badge', aheadA > 0 ? `↑${aheadA}` : '');
    setCollabBtn('collab-a-pull', behindA > 0, collabBtnActive('emerald'), 'collab-a-pull-badge', behindA > 0 ? `↓${behindA}` : '');

    // User B buttons (clone gate)
    const cloneBtn = document.getElementById('collab-b-clone');
    if (stateCollab.cloned) {
        cloneBtn.classList.add('hidden');
    } else {
        cloneBtn.classList.remove('hidden');
        setCollabBtn('collab-b-clone', stateCollab.remote.length > 0, collabBtnActive('pink'));
    }
    setCollabBtn('collab-b-commit', stateCollab.cloned, collabBtnActive('pink'));
    setCollabBtn('collab-b-push', stateCollab.cloned && aheadB > 0, collabBtnActive('purple'), 'collab-b-push-badge', aheadB > 0 ? `↑${aheadB}` : '');
    setCollabBtn('collab-b-pull', stateCollab.cloned && behindB > 0, collabBtnActive('emerald'), 'collab-b-pull-badge', behindB > 0 ? `↓${behindB}` : '');

    renderCollabGraph();
}

function setCollabExplanation(html) {
    const el = document.getElementById('collab-explanation');
    if (!el) return; // panel replaced by the git log graph — no-op
    el.innerHTML = html;
}

// Live `git log --graph` with 3 lanes: User A / GitHub (origin) / User B.
// Each row is one commit (newest on top); a filled dot means that repo has it.
function renderCollabGraph() {
    const el = document.getElementById('collab-git-log');
    if (!el) return;

    // Union of every commit across the three repos, deduped by hash
    const byHash = new Map();
    [...stateCollab.localA, ...stateCollab.remote, ...stateCollab.localB]
        .forEach(c => { if (!byHash.has(c.hash)) byHash.set(c.hash, c); });
    const commits = [...byHash.values()].sort((a, b) => b.seq - a.seq); // newest first

    const has = (list, hash) => list.some(c => c.hash === hash);

    // lane: colored full-height guideline + dot (filled if present, hollow if not)
    const lane = (present, color) => `
        <div class="relative w-5 self-stretch flex items-center justify-center shrink-0">
            <div class="absolute inset-y-0 w-px bg-${color}-500/25"></div>
            <div class="relative w-2.5 h-2.5 rounded-full ${present ? `bg-${color}-500 ring-2 ring-${color}-500/30` : 'bg-gray-800 ring-1 ring-gray-700'}"></div>
        </div>`;

    // Lane header
    let html = `
        <div class="flex items-center gap-2 text-[10px] font-mono text-gray-500 border-b border-gray-800 pb-1 mb-1 sticky top-0 bg-gray-950">
            <div class="w-5 text-center text-sky-400 shrink-0">A</div>
            <div class="w-5 text-center text-purple-400 shrink-0">o</div>
            <div class="w-5 text-center text-pink-400 shrink-0">B</div>
            <div class="flex-1">commit</div>
        </div>`;

    if (commits.length === 0) {
        html += '<div class="text-gray-600 text-center py-6">ยังไม่มี commit — ให้ User A กด commit เพื่อเริ่ม</div>';
        el.innerHTML = html;
        return;
    }

    commits.forEach(c => {
        const authorColor = c.author === 'A' ? 'text-sky-300' : 'text-pink-300';
        html += `
            <div class="flex items-stretch gap-2 min-h-[26px]">
                ${lane(has(stateCollab.localA, c.hash), 'sky')}
                ${lane(has(stateCollab.remote, c.hash), 'purple')}
                ${lane(has(stateCollab.localB, c.hash), 'pink')}
                <div class="flex-1 flex items-center gap-1.5 truncate">
                    <span class="text-yellow-500">${c.hash}</span>
                    <span class="text-gray-300 truncate">"${c.msg}"</span>
                    <span class="text-[9px] ${authorColor} shrink-0">by ${c.author}</span>
                </div>
            </div>`;
    });
    el.innerHTML = html;
}

// Reuse the flying-card animation from basic.js.
// Call AFTER renderCollab(). All commit columns render newest-first, so the
// moved cards sit at the TOP (start) of both source and destination.
function collabFly(sourceId, destId, count) {
    const fromRects = cardEls(sourceId, count, true).map(c => c.getBoundingClientRect());
    animateTransfer(fromRects, cardEls(destId, count, true));
}

const collabLocalId = (user) => user === 'A' ? 'collab-local-a' : 'collab-local-b';
const collabLocalKey = (user) => user === 'A' ? 'localA' : 'localB';

// --- Actions ---
function collabCommit(user) {
    if (user === 'B' && !stateCollab.cloned) return;
    const c = makeCommit(user);
    stateCollab[collabLocalKey(user)].push(c);
    logCollab(user, `git commit -m "${c.msg}"`, `${user} แก้โค้ดและสร้าง commit ใหม่ [${c.hash}] (อยู่แค่ในเครื่อง)`);
    setCollabExplanation(`
        <div class="p-3 bg-${user === 'A' ? 'sky' : 'pink'}-500/10 border border-${user === 'A' ? 'sky' : 'pink'}-500/30 rounded-xl space-y-1">
            <div class="font-bold text-${user === 'A' ? 'sky' : 'pink'}-400 font-mono text-xs">commit</div>
            <p>commit ถูกบันทึกใน Local ของ ${user} เท่านั้น — คนอื่นยังไม่เห็น จนกว่าจะ <code class="text-purple-300">push</code> ขึ้น GitHub</p>
        </div>
    `);
    renderCollab();
}

function collabPush(user) {
    const local = stateCollab[collabLocalKey(user)];
    const ahead = commitsNotIn(local, stateCollab.remote);
    if (ahead.length === 0) return;
    ahead.forEach(c => stateCollab.remote.push({ ...c }));
    logCollab(user, 'git push', `ส่ง ${ahead.length} commit จากเครื่อง ${user} ขึ้น GitHub`);
    setCollabExplanation(`
        <div class="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-1">
            <div class="font-bold text-purple-400 font-mono text-xs">push</div>
            <p>${user} ส่ง commit ที่มีแต่ในเครื่องขึ้น GitHub ตอนนี้เพื่อนคนอื่นจะเห็นได้เมื่อ <code class="text-purple-300">pull</code></p>
        </div>
    `);
    renderCollab();
    collabFly(collabLocalId(user), 'collab-remote', ahead.length);
}

function collabPull(user) {
    const key = collabLocalKey(user);
    const behind = commitsNotIn(stateCollab.remote, stateCollab[key]);
    if (behind.length === 0) return;
    behind.forEach(c => stateCollab[key].push({ ...c }));
    logCollab(user, 'git pull', `ดึง ${behind.length} commit ใหม่จาก GitHub ลงเครื่อง ${user}`);
    setCollabExplanation(`
        <div class="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-1">
            <div class="font-bold text-emerald-400 font-mono text-xs">pull</div>
            <p>${user} ดึงงานล่าสุดจาก GitHub ลงมา sync ให้ตรงกับส่วนกลาง — เห็นงานของเพื่อนแล้ว</p>
        </div>
    `);
    renderCollab();
    collabFly('collab-remote', collabLocalId(user), behind.length);
}

function collabClone() {
    if (stateCollab.cloned || stateCollab.remote.length === 0) return;
    stateCollab.cloned = true;
    stateCollab.localB = stateCollab.remote.map(c => ({ ...c }));
    logCollab('B', 'git clone <url>', `B ก๊อป repo ทั้งหมดจาก GitHub ลงเครื่อง (${stateCollab.localB.length} commit)`);
    setCollabExplanation(`
        <div class="p-3 bg-pink-500/10 border border-pink-500/30 rounded-xl space-y-1">
            <div class="font-bold text-pink-400 font-mono text-xs">clone</div>
            <p>B เข้าร่วมทีม — <code class="text-purple-300">git clone</code> ก๊อป repo จาก GitHub ครั้งแรก จากนี้ B commit/push/pull ได้เหมือน A</p>
        </div>
    `);
    renderCollab();
    collabFly('collab-remote', 'collab-local-b', stateCollab.localB.length);
}

function resetCollab() {
    stateCollab = {
        localA: [], localB: [], remote: [],
        cloned: false, commitCounter: 0
    };
    const term = document.getElementById('collab-terminal');
    term.innerHTML = '> รีเซ็ตสำเร็จ — ลองกด commit ที่ฝั่ง User A แล้ว push ดูก่อน...';
    setCollabExplanation(`
        <p class="p-3 bg-gray-950 rounded-xl border border-gray-800">
            📌 <strong class="text-white">แนวคิดหลัก:</strong> ทุกคนมี Repo ของตัวเองในเครื่อง (Local) ส่วน <span class="text-purple-400">GitHub</span> เป็นตัวกลาง
            <br>• <code class="text-purple-300">push</code> = ส่ง commit ในเครื่องขึ้นกลาง (เปิดเมื่อ ↑ ahead)
            <br>• <code class="text-purple-300">pull</code> = ดึง commit ใหม่จากกลางลงมา (เปิดเมื่อ ↓ behind)
            <br>• <code class="text-purple-300">clone</code> = ก๊อป Repo ครั้งแรก (ฝั่ง B)
        </p>
    `);
    renderCollab();
}
