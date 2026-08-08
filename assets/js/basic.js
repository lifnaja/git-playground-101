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
    stateBasic.workingFiles.forEach(file => {
        containerWorking.innerHTML += `
            <div class="file-card bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-xl flex items-center justify-between text-xs text-amber-200 font-mono node-pop">
                <div class="flex items-center gap-2">
                    <i class="fa-regular fa-file-code text-amber-400"></i>
                    <span>${file.name}</span>
                </div>
                <span class="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300">${file.status}</span>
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
    stateBasic.localCommits.forEach(c => {
        containerLocal.innerHTML += `
            <div class="file-card bg-blue-500/10 border border-blue-500/30 p-2.5 rounded-xl flex flex-col gap-1 text-xs text-blue-200 font-mono node-pop">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-blue-400"><i class="fa-solid fa-hashtag"></i> ${c.hash}</span>
                    <span class="text-[10px] text-gray-400">${c.files.length} ไฟล์</span>
                </div>
                <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
            </div>
        `;
    });

    // Render Remote
    containerRemote.innerHTML = stateBasic.remoteCommits.length === 0 ? 
        '<div class="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">ยังไม่ได้ Push ขึ้น Remote</div>' : '';
    stateBasic.remoteCommits.forEach(c => {
        containerRemote.innerHTML += `
            <div class="file-card bg-purple-500/10 border border-purple-500/30 p-2.5 rounded-xl flex flex-col gap-1 text-xs text-purple-200 font-mono node-pop">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-purple-400"><i class="fa-brands fa-github"></i> ${c.hash}</span>
                    <span class="text-[10px] text-purple-300">Synced</span>
                </div>
                <div class="text-gray-300 text-[11px] truncate">"${c.msg}"</div>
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
    stateBasic.stagingFiles = [...stateBasic.stagingFiles, ...stateBasic.workingFiles];
    stateBasic.workingFiles = [];
    logTerminal(`git add .`, `เตรียมย้ายไฟล์ทั้งหมดขึ้นสู่ Staging Area เพื่อรอ Commit`);
    updateBasicUI();
}

function gitCommit() {
    if (stateBasic.stagingFiles.length === 0) return;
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
}

function gitPush() {
    if (stateBasic.localCommits.length === stateBasic.remoteCommits.length) return;
    stateBasic.remoteCommits = JSON.parse(JSON.stringify(stateBasic.localCommits));
    logTerminal(`git push origin main`, `อัปโหลด Commit ทั้งหมดขึ้นไปสร้างการเปลี่ยนแปลงบน Remote GitHub เรียบร้อยแล้ว!`);
    updateBasicUI();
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
