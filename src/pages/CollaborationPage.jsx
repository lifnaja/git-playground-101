import { useMemo, useReducer } from 'react';
import { collabReducer, collabStatus, createCollabState } from '../domain/collab';

const CARD_TONES = {
    sky: { bg: 'bg-sky-500/10', border: 'border-sky-500/30', text: 'text-sky-200', accent: 'text-sky-400' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-200', accent: 'text-purple-400' },
    pink: { bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-200', accent: 'text-pink-400' }
};

const COLUMN_TONES = {
    sky: { border: 'border-sky-500/30', icon: 'text-sky-400', badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
    purple: { border: 'border-purple-500/30', icon: 'text-purple-400', badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    pink: { border: 'border-pink-500/30', icon: 'text-pink-400', badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20' }
};

function CommitCard({ commit, tone }) {
    const colors = CARD_TONES[tone];
    return <div className={`file-card ${colors.bg} border ${colors.border} p-2.5 rounded-xl flex flex-col gap-1 text-xs ${colors.text} font-mono card-pop`}>
        <div className="flex items-center justify-between"><span className={`font-bold ${colors.accent}`}><i className="fa-solid fa-hashtag" /> {commit.hash}</span><span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800">by {commit.author}</span></div>
        <div className="text-gray-300 text-[11px] truncate">&quot;{commit.msg}&quot;</div>
    </div>;
}

function Empty({ children }) {
    return <div className="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">{children}</div>;
}

function RepoColumn({ title, icon, accent, count, children }) {
    const tone = COLUMN_TONES[accent];
    return <div className={`stage-panel repo-column bg-gray-900/80 border-2 ${tone.border} rounded-2xl p-4 flex flex-col relative overflow-hidden shadow-lg`}>
        <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-3"><div className="flex items-center gap-2"><i className={`fa-solid ${icon} ${tone.icon}`} /><h3 className="font-semibold text-gray-200">{title}</h3></div><span className={`${tone.badge} text-xs px-2.5 py-0.5 rounded-full font-mono`}>{count}</span></div>
        <div className="repo-list flex flex-col gap-2 overflow-y-auto">{children}</div>
    </div>;
}

function ActionButton({ tone, disabled, onClick, children }) {
    const active = {
        sky: 'bg-sky-600 hover:bg-sky-500',
        purple: 'bg-purple-600 hover:bg-purple-500',
        pink: 'bg-pink-600 hover:bg-pink-500',
        emerald: 'bg-emerald-600 hover:bg-emerald-500'
    }[tone];
    return <button type="button" disabled={disabled} onClick={onClick} className={`w-full py-2 px-3 rounded-lg text-xs font-mono transition font-semibold flex items-center justify-between gap-2 ${disabled ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : `${active} text-white shadow`}`}>{children}</button>;
}

function Status({ status }) {
    if (!status.active) return <span className="status-pill muted">ยังไม่ clone</span>;
    if (status.ahead === 0 && status.behind === 0) return <span className="status-pill success">sync ✓</span>;
    return <span className="status-pill warning">{status.ahead ? `↑${status.ahead}` : ''}{status.behind ? ` ↓${status.behind}` : ''}</span>;
}

function LogGraph({ state }) {
    const commits = [...new Map([...state.localA, ...state.remote, ...state.localB].map(commit => [commit.hash, commit])).values()].sort((a, b) => b.seq - a.seq);
    const has = (list, hash) => list.some(commit => commit.hash === hash);
    return <div className="bg-gray-950 rounded-xl border border-gray-800 p-3 font-mono text-xs overflow-y-auto flex-grow min-h-60">
        <div className="grid grid-cols-[20px_20px_20px_1fr] gap-2 text-[10px] text-gray-500 border-b border-gray-800 pb-1 mb-1"><span className="text-sky-400">A</span><span className="text-purple-400">o</span><span className="text-pink-400">B</span><span>commit</span></div>
        {commits.length ? commits.map(commit => <div key={commit.hash} className="grid grid-cols-[20px_20px_20px_1fr] gap-2 min-h-7 items-center"><span className={`dot ${has(state.localA, commit.hash) ? 'dot-sky' : 'dot-empty'}`} /><span className={`dot ${has(state.remote, commit.hash) ? 'dot-purple' : 'dot-empty'}`} /><span className={`dot ${has(state.localB, commit.hash) ? 'dot-pink' : 'dot-empty'}`} /><span className="truncate"><span className="text-yellow-500">{commit.hash}</span> <span className="text-gray-300">&quot;{commit.msg}&quot;</span></span></div>) : <div className="text-gray-600 text-center py-6">ยังไม่มี commit — ให้ User A กด commit เพื่อเริ่ม</div>}
    </div>;
}

export default function CollaborationPage() {
    const [state, dispatch] = useReducer(collabReducer, undefined, createCollabState);
    const statusA = useMemo(() => collabStatus(state, 'A'), [state]);
    const statusB = useMemo(() => collabStatus(state, 'B'), [state]);

    return <section className="flex flex-col gap-6">
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><i className="fa-solid fa-users text-emerald-400" />จำลองการทำงานร่วมกัน 2 คน ผ่าน GitHub</h1><p className="text-gray-400 text-sm mt-1"><span className="text-sky-400 font-semibold">User A</span> และ <span className="text-pink-400 font-semibold">User B</span> มี Local Repo ของตัวเอง โดย <span className="text-purple-400 font-semibold">GitHub</span> เป็นตัวกลาง</p></div>
            <button type="button" onClick={() => dispatch({ type: 'RESET' })} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg border border-gray-700 text-sm flex items-center gap-2 transition"><i className="fa-solid fa-rotate-right" /> รีเซ็ตจำลองใหม่</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <RepoColumn title="User A (Local)" icon="fa-laptop-code" accent="sky" count={state.localA.length}>{state.localA.length ? [...state.localA].reverse().map(commit => <CommitCard key={commit.hash} commit={commit} tone="sky" />) : <Empty>Repo ว่าง — กด commit เพื่อเริ่ม</Empty>}</RepoColumn>
            <RepoColumn title="GitHub (Remote)" icon="fa-github" accent="purple" count={state.remote.length}>{state.remote.length ? [...state.remote].reverse().map(commit => <CommitCard key={commit.hash} commit={commit} tone="purple" />) : <Empty>ยังไม่มี Repo บน GitHub</Empty>}</RepoColumn>
            <RepoColumn title="User B (Local)" icon="fa-laptop-code" accent="pink" count={state.localB.length}>{state.cloned ? state.localB.length ? [...state.localB].reverse().map(commit => <CommitCard key={commit.hash} commit={commit} tone="pink" />) : <Empty>Repo ว่าง</Empty> : <Empty>ยังไม่ได้ clone</Empty>}</RepoColumn>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div><h3 className="font-semibold text-sky-300 mb-3">User A <Status status={statusA} /></h3><div className="space-y-2"><ActionButton tone="sky" onClick={() => dispatch({ type: 'COMMIT', user: 'A' })}>แก้โค้ด + commit</ActionButton><ActionButton tone="purple" disabled={!statusA.ahead} onClick={() => dispatch({ type: 'PUSH', user: 'A' })}>git push <span>{statusA.ahead ? `↑${statusA.ahead}` : ''}</span></ActionButton><ActionButton tone="emerald" disabled={!statusA.behind} onClick={() => dispatch({ type: 'PULL', user: 'A' })}>git pull <span>{statusA.behind ? `↓${statusA.behind}` : ''}</span></ActionButton></div></div>
                    <div><h3 className="font-semibold text-pink-300 mb-3">User B <Status status={statusB} /></h3><div className="space-y-2"><ActionButton tone="pink" disabled={!state.remote.length || state.cloned} onClick={() => dispatch({ type: 'CLONE' })}>git clone</ActionButton><ActionButton tone="pink" disabled={!state.cloned} onClick={() => dispatch({ type: 'COMMIT', user: 'B' })}>แก้โค้ด + commit</ActionButton><ActionButton tone="purple" disabled={!statusB.ahead} onClick={() => dispatch({ type: 'PUSH', user: 'B' })}>git push <span>{statusB.ahead ? `↑${statusB.ahead}` : ''}</span></ActionButton><ActionButton tone="emerald" disabled={!statusB.behind} onClick={() => dispatch({ type: 'PULL', user: 'B' })}>git pull <span>{statusB.behind ? `↓${statusB.behind}` : ''}</span></ActionButton></div></div>
                </div>
                <div className="mt-6 bg-gray-950 p-4 rounded-xl border border-gray-800 font-mono text-xs min-h-28 overflow-y-auto">{state.terminal.map((entry, index) => <div key={`${entry.command}-${index}`} className="mb-1"><span className="text-amber-300">{entry.user && `[User ${entry.user}] `}{entry.command}</span><div className="text-gray-400">{entry.desc}</div></div>)}</div>
            </div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col"><h3 className="font-semibold text-gray-200 mb-3"><i className="fa-solid fa-code-commit text-yellow-400 mr-2" />git log --graph (ทั้งทีม)</h3><LogGraph state={state} /></div>
        </div>
    </section>;
}
