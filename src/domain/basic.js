export function createBasicState() {
    return {
        workingFiles: [],
        stagingFiles: [],
        localCommits: [],
        remoteCommits: [],
        fileCounter: 1,
        commitCounter: 1,
        terminal: [{ command: '', desc: 'ระบบพร้อมทำงาน กรุณากดปุ่ม "1. สร้าง/แก้ไฟล์" เพื่อเริ่มต้น...' }]
    };
}

function randomHash() {
    return Math.random().toString(36).substring(2, 7);
}

function withMessage(state, command, desc) {
    return {
        ...state,
        terminal: [...state.terminal, { command, desc }]
    };
}

export function basicReducer(state, action) {
    switch (action.type) {
        case 'CREATE_FILE': {
            const name = state.fileCounter === 1
                ? 'index.html'
                : state.fileCounter === 2
                    ? 'styles.css'
                    : `app_${state.fileCounter}.js`;
            return withMessage({
                ...state,
                workingFiles: [...state.workingFiles, { name, status: 'Modified' }],
                fileCounter: state.fileCounter + 1
            }, `touch ${name}`, `สร้างหรือแก้ไขไฟล์ ${name} ใน Working Directory เรียบร้อยแล้ว`);
        }
        case 'ADD_ALL': {
            if (state.workingFiles.length === 0) return state;
            return withMessage({
                ...state,
                stagingFiles: [...state.stagingFiles, ...state.workingFiles],
                workingFiles: []
            }, 'git add .', 'เตรียมย้ายไฟล์ทั้งหมดขึ้นสู่ Staging Area เพื่อรอ Commit');
        }
        case 'ADD_FILE': {
            const file = state.workingFiles[action.index];
            if (!file) return state;
            return withMessage({
                ...state,
                workingFiles: state.workingFiles.filter((_, index) => index !== action.index),
                stagingFiles: [...state.stagingFiles, file]
            }, `git add ${file.name}`, `ย้ายเฉพาะไฟล์ ${file.name} ขึ้น Staging Area`);
        }
        case 'COMMIT': {
            if (state.stagingFiles.length === 0) return state;
            const hash = action.hash || randomHash();
            const msg = `Commit #${state.commitCounter}: Update code files`;
            return withMessage({
                ...state,
                stagingFiles: [],
                localCommits: [...state.localCommits, { hash, msg, files: [...state.stagingFiles] }],
                commitCounter: state.commitCounter + 1
            }, `git commit -m "${msg}"`, `สร้าง Snapshot บันทึกข้อมูลรหัส [${hash}] ใน Local Repository สำเร็จ`);
        }
        case 'PUSH': {
            if (state.localCommits.length === state.remoteCommits.length) return state;
            return withMessage({
                ...state,
                remoteCommits: state.localCommits.map(commit => ({ ...commit, files: [...commit.files] }))
            }, 'git push origin main', 'อัปโหลด Commit ทั้งหมดขึ้นไปสร้างการเปลี่ยนแปลงบน Remote GitHub เรียบร้อยแล้ว');
        }
        case 'RESET':
            return withMessage(createBasicState(), '', 'รีเซ็ตระบบสำเร็จ พร้อมเริ่มต้นใหม่...');
        default:
            return state;
    }
}

export function basicButtonState(state) {
    return {
        canAdd: state.workingFiles.length > 0,
        canCommit: state.stagingFiles.length > 0,
        canPush: state.localCommits.length > state.remoteCommits.length
    };
}
