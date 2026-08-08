// ==========================================
// PAGE 1: BASIC GIT FLOW STATE & LOGIC
// ==========================================
let stateBasic = {
    workingFiles: [],
    stagingFiles: [],
    localCommits: [],
    remoteCommits: [],
    fileCounter: 1,
    commitCounter: 1
};

function logTerminal(cmd, desc) {
    const term = document.getElementById('terminal-output');
    const time = new Date().toLocaleTimeString('th-TH', { hour12: false });
    term.innerHTML += `<div class="mt-1"><span class="text-gray-500">[${time}]</span> <span class="text-amber-300">$ ${cmd}</span> <div class="text-gray-400 text-[11px] pl-3">${desc}</div></div>`;
    term.scrollTop = term.scrollHeight;
}

function updateBasicUI() {
    // Containers
    const containerWorking = document.getElementById('container-working');
    const containerStaging = document.getElementById('container-staging');
    const containerLocal = document.getElementById('container-local');
    const containerRemote = document.getElementById('container-remote');

    // Render Working
    containerWorking.innerHTML = stateBasic.workingFiles.length === 0 ? 
        '<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">ไม่มีการแก้ไขไฟล์ในขณะนี้</div>' : '';
    stateBasic.workingFiles.forEach((file, idx) => {
        containerWorking.innerHTML += `
            <div onclick="gitAddFile(${idx})" title="คลิกเพื่อ git add ${file.name}" class="file-card group bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/60 p-2.5 rounded-xl flex items-center justify-between text-xs text-amber-200 font-mono node-pop cursor-pointer transition">
                <div class="flex items-center gap-2">
                    <i class="fa-regular fa-file-code text-amber-400"></i>
                    <span>${file.name}</span>
                </div>
                <span class="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300 group-hover:hidden">${file.status}</span>
                <span class="text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-300 hidden group-hover:inline-flex items-center gap-1"><i class="fa-solid fa-plus"></i> add</span>
            </div>
        `;
    });

    // Render Staging
    containerStaging.innerHTML = stateBasic.stagingFiles.length === 0 ? 
        '<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">ไม่มีไฟล์ถูก Stage</div>' : '';
    stateBasic.stagingFiles.forEach(file => {
        containerStaging.innerHTML += `
            <div class="file-card bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl flex items-center justify-between text-xs text-emerald-200 font-mono node-pop">
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-file-circle-check text-emerald-400"></i>
                    <span>${file.name}</span>
                </div>
                <span class="text-[10px] bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-300">Staged</span>
            </div>
        `;
    });

    // Render Local
    containerLocal.innerHTML = stateBasic.localCommits.length === 0 ?
        '<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">ยังไม่มี Commit ใน Local</div>' : '';
    [...stateBasic.localCommits].reverse().forEach(c => { // newest on top
        containerLocal.innerHTML += `
            <div class="file-card bg-blue-500/10 border border-blue-500/30 p-2.5 rounded-xl flex flex-col gap-1 text-xs text-blue-200 font-mono node-pop">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-blue-400"><i class="fa-solid fa-hashtag"></i> ${c.hash}</span>
                    <span class="text-[10px] text-gray-400">${c.files.length} ไฟล์</span>
                </div>
                <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
                <div class="flex flex-wrap gap-1 mt-0.5">
                    ${c.files.map(f => `<span class="inline-flex items-center gap-1 text-[9px] bg-blue-500/15 text-blue-300 px-1.5 py-0.5 rounded"><i class="fa-regular fa-file-code"></i>${f.name}</span>`).join('')}
                </div>
            </div>
        `;
    });

    // Render Remote
    containerRemote.innerHTML = stateBasic.remoteCommits.length === 0 ?
        '<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">ยังไม่ได้ Push ขึ้น Remote</div>' : '';
    [...stateBasic.remoteCommits].reverse().forEach(c => { // newest on top
        containerRemote.innerHTML += `
            <div class="file-card bg-purple-500/10 border border-purple-500/30 p-2.5 rounded-xl flex flex-col gap-1 text-xs text-purple-200 font-mono node-pop">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-purple-400"><i class="fa-brands fa-github"></i> ${c.hash}</span>
                    <span class="text-[10px] text-purple-300">Synced</span>
                </div>
                <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
                <div class="flex flex-wrap gap-1 mt-0.5">
                    ${c.files.map(f => `<span class="inline-flex items-center gap-1 text-[9px] bg-purple-500/15 text-purple-300 px-1.5 py-0.5 rounded"><i class="fa-regular fa-file-code"></i>${f.name}</span>`).join('')}
                </div>
            </div>
        `;
    });

    // Badge Counts
    document.getElementById('count-working').innerText = stateBasic.workingFiles.length;
    document.getElementById('count-staging').innerText = stateBasic.stagingFiles.length;
    document.getElementById('count-local').innerText = stateBasic.localCommits.length;
    document.getElementById('count-remote').innerText = stateBasic.remoteCommits.length;

    // Enable/Disable Buttons
    const btnAdd = document.getElementById('btn-add');
    const btnCommit = document.getElementById('btn-commit');
    const btnPush = document.getElementById('btn-push');

    if (stateBasic.workingFiles.length > 0) {
        btnAdd.disabled = false;
        btnAdd.classList.remove('opacity-50', 'cursor-not-allowed');
    } else {
        btnAdd.disabled = true;
        btnAdd.classList.add('opacity-50', 'cursor-not-allowed');
    }

    if (stateBasic.stagingFiles.length > 0) {
        btnCommit.disabled = false;
        btnCommit.classList.remove('opacity-50', 'cursor-not-allowed');
    } else {
        btnCommit.disabled = true;
        btnCommit.classList.add('opacity-50', 'cursor-not-allowed');
    }

    const unpushedCount = stateBasic.localCommits.length - stateBasic.remoteCommits.length;
    if (unpushedCount > 0) {
        btnPush.disabled = false;
        btnPush.classList.remove('opacity-50', 'cursor-not-allowed');
    } else {
        btnPush.disabled = true;
        btnPush.classList.add('opacity-50', 'cursor-not-allowed');
    }

    renderGitLog();
}

// Render a live `git log --oneline --graph` of the Local repo, with
// HEAD -> main and origin/main pointers so learners see pushed vs local-only.
function renderGitLog() {
    const el = document.getElementById('git-log-graph');
    if (!el) return;

    const commits = stateBasic.localCommits;
    if (commits.length === 0) {
        el.innerHTML = '<div class="text-gray-600 text-center py-6">ยังไม่มี commit — กด commit เพื่อดู git log</div>';
        return;
    }

    const headHash = commits[commits.length - 1].hash;                       // latest local commit
    const pushed = new Set(stateBasic.remoteCommits.map(c => c.hash));        // commits on GitHub
    const originHash = stateBasic.remoteCommits.length
        ? stateBasic.remoteCommits[stateBasic.remoteCommits.length - 1].hash  // tip of origin/main
        : null;

    let html = '';
    [...commits].reverse().forEach(c => { // newest on top
        const refs = [];
        if (c.hash === headHash) refs.push('<span class="text-amber-400 font-bold">HEAD -&gt; main</span>');
        if (c.hash === originHash) refs.push('<span class="text-purple-400 font-bold">origin/main</span>');
        const refStr = refs.length
            ? ` <span class="text-gray-500">(</span>${refs.join('<span class="text-gray-500">, </span>')}<span class="text-gray-500">)</span>`
            : '';
        const star = pushed.has(c.hash) ? 'text-purple-400' : 'text-amber-400';
        html += `<div class="flex items-start gap-2">
            <span class="${star} font-bold">*</span>
            <div class="flex-1 truncate">
                <span class="text-yellow-500">${c.hash}</span>${refStr}
                <span class="text-gray-300">${c.msg}</span>
            </div>
        </div>`;
    });
    el.innerHTML = html;
}

// --- Flying card animation between stage columns ---
// Capture current on-screen positions of a container's cards (before state change)
function captureCardRects(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return [];
    return Array.from(el.children).map(c => c.getBoundingClientRect());
}

// Return the N card elements at the start (top) or end (bottom) of a container.
// Columns that render newest-first (reversed) put new cards at the start.
function cardEls(containerId, count, atStart) {
    const el = document.getElementById(containerId);
    if (!el || count <= 0) return [];
    const kids = Array.from(el.children);
    return atStart ? kids.slice(0, count) : kids.slice(-count);
}

// Fly ghost cards from source rects to the given destination card elements,
// so items look like they physically travel between columns.
function animateTransfer(fromRects, toCards) {
    if (!toCards || !toCards.length) return;

    toCards.forEach((destCard, i) => {
        const fromRect = fromRects[i] || fromRects[fromRects.length - 1];
        if (!fromRect || !destCard) return;
        const destRect = destCard.getBoundingClientRect();

        // Hide the real card until its ghost arrives
        destCard.style.opacity = '0';

        const ghost = destCard.cloneNode(true);
        ghost.classList.remove('node-pop');
        Object.assign(ghost.style, {
            opacity: '1', position: 'fixed', margin: '0',
            left: fromRect.left + 'px', top: fromRect.top + 'px',
            width: fromRect.width + 'px', height: fromRect.height + 'px',
            zIndex: '60', pointerEvents: 'none'
        });
        document.body.appendChild(ghost);

        const dx = destRect.left - fromRect.left;
        const dy = destRect.top - fromRect.top;
        const delay = i * 90; // stagger multiple cards

        setTimeout(() => {
            requestAnimationFrame(() => {
                ghost.style.transition = 'transform 0.55s cubic-bezier(0.45, 0, 0.18, 1), box-shadow 0.55s';
                ghost.style.transform = `translate(${dx}px, ${dy}px)`;
                ghost.style.boxShadow = '0 12px 32px rgba(0,0,0,0.55)';
            });
        }, delay);

        setTimeout(() => {
            destCard.style.opacity = '';
            ghost.remove();
        }, delay + 600);
    });
}

function createOrModifyFile() {
    const fileName = stateBasic.fileCounter === 1 ? 'index.html' : (stateBasic.fileCounter === 2 ? 'styles.css' : `app_${stateBasic.fileCounter}.js`);
    stateBasic.workingFiles.push({
        name: fileName,
        status: 'Modified'
    });
    stateBasic.fileCounter++;
    logTerminal(`touch ${fileName}`, `สร้างหรือแก้ไขไฟล์ ${fileName} ใน Working Directory เรียบร้อยแล้ว`);
    updateBasicUI();
}

function gitAdd() {
    if (stateBasic.workingFiles.length === 0) return;
    const srcRects = captureCardRects('container-working');
    const movedCount = stateBasic.workingFiles.length;
    stateBasic.stagingFiles = [...stateBasic.stagingFiles, ...stateBasic.workingFiles];
    stateBasic.workingFiles = [];
    logTerminal(`git add .`, `เตรียมย้ายไฟล์ทั้งหมดขึ้นสู่ Staging Area เพื่อรอ Commit`);
    updateBasicUI();
    animateTransfer(srcRects, cardEls('container-staging', movedCount, false));
}

// Stage a single working file (click on its card) -> git add <file>
function gitAddFile(index) {
    if (index < 0 || index >= stateBasic.workingFiles.length) return;
    const workingEl = document.getElementById('container-working');
    const clickedRect = workingEl.children[index] && workingEl.children[index].getBoundingClientRect();
    const file = stateBasic.workingFiles[index];
    stateBasic.stagingFiles.push(file);
    stateBasic.workingFiles.splice(index, 1);
    logTerminal(`git add ${file.name}`, `ย้ายเฉพาะไฟล์ ${file.name} ขึ้น Staging Area (stage แบบเลือกไฟล์)`);
    updateBasicUI();
    if (clickedRect) animateTransfer([clickedRect], cardEls('container-staging', 1, false));
}

function gitCommit() {
    if (stateBasic.stagingFiles.length === 0) return;
    const srcRects = captureCardRects('container-staging');
    const hash = Math.random().toString(36).substring(2, 7);
    const msg = `Commit #${stateBasic.commitCounter}: Update code files`;
    stateBasic.localCommits.push({
        hash: hash,
        msg: msg,
        files: [...stateBasic.stagingFiles]
    });
    stateBasic.stagingFiles = [];
    stateBasic.commitCounter++;
    logTerminal(`git commit -m "${msg}"`, `สร้าง Snapshot บันทึกข้อมูลรหัส [${hash}] ใน Local Repository สำเร็จ`);
    updateBasicUI();
    // staged files collapse into one commit; local renders newest-first (top)
    animateTransfer([srcRects[srcRects.length - 1]], cardEls('container-local', 1, true));
}

function gitPush() {
    if (stateBasic.localCommits.length === stateBasic.remoteCommits.length) return;
    const movedCount = stateBasic.localCommits.length - stateBasic.remoteCommits.length;
    stateBasic.remoteCommits = JSON.parse(JSON.stringify(stateBasic.localCommits));
    logTerminal(`git push origin main`, `อัปโหลด Commit ทั้งหมดขึ้นไปสร้างการเปลี่ยนแปลงบน Remote GitHub เรียบร้อยแล้ว!`);
    updateBasicUI();
    // both columns render newest-first: pushed commits sit at the top of each
    const fromRects = cardEls('container-local', movedCount, true).map(c => c.getBoundingClientRect());
    animateTransfer(fromRects, cardEls('container-remote', movedCount, true));
}

function resetBasicFlow() {
    stateBasic = {
        workingFiles: [],
        stagingFiles: [],
        localCommits: [],
        remoteCommits: [],
        fileCounter: 1,
        commitCounter: 1
    };
    const term = document.getElementById('terminal-output');
    term.innerHTML = '<div class="text-emerald-400">> รีเซ็ตระบบสำเร็จ พร้อมเริ่มต้นใหม่...</div>';
    updateBasicUI();
}
