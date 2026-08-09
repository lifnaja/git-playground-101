import { useMemo, useReducer } from 'react';
import { basicButtonState, basicReducer, createBasicState } from '../domain/basic';

const TONES = {
    amber: { border: 'border-amber-500/30', icon: 'text-amber-400', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20', card: 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 hover:border-amber-400/60', text: 'text-amber-200', small: 'bg-amber-500/20 text-amber-300' },
    emerald: { border: 'border-emerald-500/30', icon: 'text-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', card: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 hover:border-emerald-400/60', text: 'text-emerald-200', small: 'bg-emerald-500/20 text-emerald-300' },
    blue: { border: 'border-blue-500/30', icon: 'text-blue-400', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20', card: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-200', small: 'bg-blue-500/15 text-blue-300' },
    purple: { border: 'border-purple-500/30', icon: 'text-purple-400', badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20', card: 'bg-purple-500/10 border-purple-500/30', text: 'text-purple-200', small: 'bg-purple-500/15 text-purple-300' }
};

function Intro({ title, description, onReset, icon = 'fa-layer-group' }) {
    return (
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2"><i className={`fa-solid ${icon} text-orange-400`} />{title}</h1>
                <p className="text-gray-400 text-sm mt-1">{description}</p>
            </div>
            <button type="button" onClick={onReset} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg border border-gray-700 text-sm flex items-center gap-2 transition">
                <i className="fa-solid fa-rotate-right" /> รีเซ็ตจำลองใหม่
            </button>
        </div>
    );
}

function Stage({ title, icon, accent, count, description, children }) {
    const tone = TONES[accent];
    return (
        <div className={`stage-panel bg-gray-900/80 border-2 ${tone.border} rounded-2xl p-4 flex flex-col relative overflow-hidden shadow-lg backdrop-blur-sm`}>
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-3">
                <div className="flex items-center gap-2"><i className={`fa-solid ${icon} ${tone.icon}`} /><h3 className="font-semibold text-gray-200">{title}</h3></div>
                <span className={`${tone.badge} text-xs px-2.5 py-0.5 rounded-full font-mono`}>{count}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">{description}</p>
            <div className="stage-list flex flex-col gap-2 overflow-y-auto pr-1">{children}</div>
        </div>
    );
}

function Empty({ children }) {
    return <div className="text-xs text-gray-600 text-center py-8 border border-dashed border-gray-800 rounded-xl">{children}</div>;
}

function FileCard({ file, tone, onClick }) {
    const colors = TONES[tone];
    return (
        <button type="button" onClick={onClick} className={`file-card group ${colors.card} border p-2.5 rounded-xl flex items-center justify-between text-xs ${colors.text} font-mono card-pop cursor-pointer transition text-left`}>
            <span className="flex items-center gap-2"><i className="fa-regular fa-file-code text-amber-400" />{file.name}</span>
            <span className={`text-[10px] ${colors.small} px-1.5 py-0.5 rounded`}>{file.status || 'Staged'}</span>
        </button>
    );
}

function CommitCard({ commit, tone, icon }) {
    const colors = TONES[tone];
    return (
        <div className={`file-card ${colors.card.split(' hover:')[0]} border p-2.5 rounded-xl flex flex-col gap-1 text-xs ${colors.text} font-mono card-pop`}>
            <div className="flex items-center justify-between"><span className={`font-bold ${colors.icon}`}><i className={`fa-solid ${icon}`} /> {commit.hash}</span><span className="text-[10px] text-gray-400">{commit.files.length} ไฟล์</span></div>
            <div className="text-gray-300 text-[11px] truncate">&quot;{commit.msg}&quot;</div>
            <div className="flex flex-wrap gap-1 mt-0.5">{commit.files.map(file => <span key={file.name} className={`text-[9px] ${colors.small} px-1.5 py-0.5 rounded`}><i className="fa-regular fa-file-code" /> {file.name}</span>)}</div>
        </div>
    );
}

export default function BasicPage() {
    const [state, dispatch] = useReducer(basicReducer, undefined, createBasicState);
    const buttons = useMemo(() => basicButtonState(state), [state]);
    const commits = [...state.localCommits].reverse();
    const pushed = new Set(state.remoteCommits.map(commit => commit.hash));
    const headHash = state.localCommits.at(-1)?.hash;
    const originHash = state.remoteCommits.at(-1)?.hash;

    return (
        <section className="flex flex-col gap-6">
            <Intro title="กระบวนการทำงานพื้นฐานของ Git (Lifecycle & Remote)" description={<><span className="text-amber-400 font-semibold">Working Space</span> → <span className="text-emerald-400 font-semibold">Staging Area</span> → <span className="text-blue-400 font-semibold">Local Repo</span> → <span className="text-purple-400 font-semibold">GitHub</span></>} onReset={() => dispatch({ type: 'RESET' })} />

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Stage title="1. Working Directory" icon="fa-laptop-code" accent="amber" count={state.workingFiles.length} description="ไฟล์ที่กำลังแก้ไข — คลิกไฟล์เพื่อ add ทีละไฟล์">
                    {state.workingFiles.length ? state.workingFiles.map((file, index) => <FileCard key={file.name} file={file} tone="amber" onClick={() => dispatch({ type: 'ADD_FILE', index })} />) : <Empty>ไม่มีการแก้ไขไฟล์ในขณะนี้</Empty>}
                </Stage>
                <Stage title="2. Staging Area" icon="fa-list-check" accent="emerald" count={state.stagingFiles.length} description="พื้นที่พักไฟล์ก่อนสร้าง Commit Snapshot">
                    {state.stagingFiles.length ? state.stagingFiles.map(file => <FileCard key={file.name} file={file} tone="emerald" />) : <Empty>ไม่มีไฟล์ถูก Stage</Empty>}
                </Stage>
                <Stage title="3. Local Repository" icon="fa-box-archive" accent="blue" count={state.localCommits.length} description="ประวัติการเปลี่ยนแปลงหลักในเครื่อง">
                    {commits.length ? commits.map(commit => <CommitCard key={commit.hash} commit={commit} tone="blue" icon="fa-hashtag" />) : <Empty>ยังไม่มี Commit ใน Local</Empty>}
                </Stage>
                <Stage title="4. GitHub (Remote)" icon="fa-github" accent="purple" count={state.remoteCommits.length} description="เซิร์ฟเวอร์กลางสำหรับแบ่งปันโค้ด">
                    {state.remoteCommits.length ? [...state.remoteCommits].reverse().map(commit => <CommitCard key={commit.hash} commit={commit} tone="purple" icon="fa-brands fa-github" />) : <Empty>ยังไม่ได้ Push ขึ้น Remote</Empty>}
                </Stage>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gray-900 p-6 rounded-2xl border border-gray-800 flex flex-col gap-4 shadow-xl">
                    <h2 className="text-lg font-semibold text-gray-200 flex items-center gap-2"><i className="fa-solid fa-gamepad text-orange-400" />แผงควบคุมทดลองคำสั่ง</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        <button type="button" onClick={() => dispatch({ type: 'CREATE_FILE' })} className="control-card amber"><span>1. สร้าง/แก้ไฟล์</span><small>จำลองการแก้ไขโค้ด</small></button>
                        <button type="button" disabled={!buttons.canAdd} onClick={() => dispatch({ type: 'ADD_ALL' })} className={`control-card emerald ${!buttons.canAdd ? 'disabled' : ''}`}><span>2. git add .</span><small>ย้ายไฟล์ทั้งหมดขึ้น staging</small></button>
                        <button type="button" disabled={!buttons.canCommit} onClick={() => dispatch({ type: 'COMMIT' })} className={`control-card blue ${!buttons.canCommit ? 'disabled' : ''}`}><span>3. git commit</span><small>บันทึกเป็น snapshot</small></button>
                        <button type="button" disabled={!buttons.canPush} onClick={() => dispatch({ type: 'PUSH' })} className={`control-card purple ${!buttons.canPush ? 'disabled' : ''}`}><span>4. git push</span><small>อัปโหลดขึ้น GitHub</small></button>
                    </div>
                    <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 font-mono text-xs text-gray-300 min-h-32 flex flex-col">
                        <div className="flex items-center justify-between border-b border-gray-800 pb-2 text-gray-500"><span><i className="fa-solid fa-terminal" /> Terminal Command Output</span><span className="text-[10px]">bash / zsh</span></div>
                        <div className="flex-grow overflow-y-auto mt-2 text-emerald-400 space-y-1">{state.terminal.map((entry, index) => <div key={`${entry.command}-${index}`}><span className="text-amber-300">{entry.command && `$ ${entry.command}`}</span><div className="text-gray-400">{entry.desc}</div></div>)}</div>
                    </div>
                </div>
                <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 flex flex-col shadow-xl">
                    <h3 className="text-md font-semibold text-gray-200 flex items-center gap-2 mb-3"><i className="fa-solid fa-code-commit text-yellow-400" />git log --oneline --graph</h3>
                    <div className="bg-gray-950 rounded-xl border border-gray-800 p-3 font-mono text-xs overflow-y-auto flex-grow min-h-48 space-y-1">
                        {commits.length ? commits.map(commit => <div key={commit.hash} className="flex items-start gap-2"><span className={pushed.has(commit.hash) ? 'text-purple-400' : 'text-amber-400'}>*</span><div className="truncate"><span className="text-yellow-500">{commit.hash}</span>{commit.hash === headHash && <span className="text-amber-400"> (HEAD -&gt; main)</span>}{commit.hash === originHash && <span className="text-purple-400"> (origin/main)</span>} <span className="text-gray-300">{commit.msg}</span></div></div>) : <div className="text-gray-600 text-center py-6">ยังไม่มี commit — กด commit เพื่อดู git log</div>}
                    </div>
                    <div className="mt-3 text-[11px] text-gray-500 border-t border-gray-800 pt-3">HEAD = commit ล่าสุดในเครื่อง · origin/main = จุดที่ push แล้ว</div>
                </div>
            </div>
        </section>
    );
}
