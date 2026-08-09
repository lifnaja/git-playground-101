export const COLLAB_MESSAGES = [
    'setup project', 'add login page', 'add profile page', 'fix navbar bug',
    'update styles', 'add unit tests', 'refactor api', 'improve README'
];

export function createCollabState() {
    return {
        localA: [],
        localB: [],
        remote: [],
        cloned: false,
        commitCounter: 0,
        terminal: [{ command: '', desc: 'รีเซ็ตสำเร็จ — ลองกด commit ที่ฝั่ง User A แล้ว push ดูก่อน...' }],
        explanation: 'ทุกคนมี Repo ของตัวเองในเครื่อง (Local) ส่วน GitHub เป็นตัวกลาง'
    };
}

function randomHash() {
    return Math.random().toString(36).substring(2, 7);
}

function commitsNotIn(source, destination) {
    return source.filter(commit => !destination.some(item => item.hash === commit.hash));
}

function addLog(state, user, command, desc) {
    return {
        ...state,
        terminal: [...state.terminal, { user, command, desc }],
        explanation: desc
    };
}

export function collabReducer(state, action) {
    switch (action.type) {
        case 'COMMIT': {
            const user = action.user;
            if (user === 'B' && !state.cloned) return state;
            const key = user === 'A' ? 'localA' : 'localB';
            const commit = {
                hash: action.hash || randomHash(),
                msg: action.message || COLLAB_MESSAGES[state.commitCounter % COLLAB_MESSAGES.length],
                author: user,
                seq: state.commitCounter
            };
            return addLog({
                ...state,
                [key]: [...state[key], commit],
                commitCounter: state.commitCounter + 1
            }, user, `git commit -m "${commit.msg}"`, `commit ถูกบันทึกใน Local ของ ${user} เท่านั้น`);
        }
        case 'PUSH': {
            const key = action.user === 'A' ? 'localA' : 'localB';
            const ahead = commitsNotIn(state[key], state.remote);
            if (ahead.length === 0) return state;
            return addLog({
                ...state,
                remote: [...state.remote, ...ahead.map(commit => ({ ...commit }))]
            }, action.user, 'git push', `${action.user} ส่ง ${ahead.length} commit จากเครื่องขึ้น GitHub`);
        }
        case 'PULL': {
            const key = action.user === 'A' ? 'localA' : 'localB';
            const behind = commitsNotIn(state.remote, state[key]);
            if (behind.length === 0) return state;
            return addLog({
                ...state,
                [key]: [...state[key], ...behind.map(commit => ({ ...commit }))]
            }, action.user, 'git pull', `${action.user} ดึง ${behind.length} commit ใหม่จาก GitHub ลงเครื่อง`);
        }
        case 'CLONE': {
            if (state.cloned || state.remote.length === 0) return state;
            return addLog({
                ...state,
                cloned: true,
                localB: state.remote.map(commit => ({ ...commit }))
            }, 'B', 'git clone <url>', `B ก๊อป repo ทั้งหมดจาก GitHub ลงเครื่อง (${state.remote.length} commit)`);
        }
        case 'RESET':
            return createCollabState();
        default:
            return state;
    }
}

export function collabStatus(state, user) {
    const local = user === 'A' ? state.localA : state.localB;
    const active = user === 'A' || state.cloned;
    return {
        active,
        ahead: active ? commitsNotIn(local, state.remote).length : 0,
        behind: active ? commitsNotIn(state.remote, local).length : 0
    };
}

export { commitsNotIn };
