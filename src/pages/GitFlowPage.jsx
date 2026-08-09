import { useEffect, useMemo, useReducer, useRef } from 'react';
import { FLOW_STORY, createFlowState, flowCurrentStep, flowReducer, layoutFlowGraph } from '../domain/gitflow';

function FlowEdge({ edge, animate }) {
    const isMerge = edge.type === 'merge';
    const markerId = `flow-arrow-${edge.color.replace('#', '')}`;
    const strokeDasharray = isMerge ? '6 5' : 'none';
    const trackDasharray = isMerge ? '6 5' : 'none';
    return <g className="flow-edge-group">
        <path className={`flow-edge-track flow-edge-track-${edge.type}`} d={edge.d} style={{ stroke: edge.color, strokeDasharray: trackDasharray }} />
        <path
            className={`flow-edge flow-edge-${edge.type}${animate ? ' flow-edge-new' : ''}`}
            d={edge.d}
            style={{ stroke: edge.color, strokeDasharray }}
            markerEnd={`url(#${markerId})`}
        />
    </g>;
}

function GitFlowGraph({ state, layout }) {
    const scrollRef = useRef(null);
    const seenRef = useRef({ nodes: new Set(), edges: new Set() });
    const isInitial = state.storyIndex === 0;

    useEffect(() => {
        if (isInitial) seenRef.current = { nodes: new Set(), edges: new Set() };
        layout.nodes.forEach(node => seenRef.current.nodes.add(node.id));
        layout.edges.forEach(edge => seenRef.current.edges.add(edge.id));
    }, [isInitial, layout]);

    useEffect(() => {
        if (state.storyIndex > 0) scrollRef.current?.scrollTo({ left: scrollRef.current.scrollWidth, behavior: 'smooth' });
    }, [state.storyIndex]);

    return <div className="flow-graph-layout">
        <div ref={scrollRef} className="flow-graph-scroll" aria-label="Git Flow graph">
            <div className="flow-graph-canvas" style={{ width: layout.width, height: layout.height }}>
                <svg className="flow-graph-svg" width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`} preserveAspectRatio="none" aria-label="Git branch graph">
                    <defs>{[...new Set(layout.edges.map(edge => edge.color))].map(color => <marker key={color} id={`flow-arrow-${color.replace('#', '')}`} viewBox="0 -4 8 8" markerWidth="8" markerHeight="8" refX="7" refY="0" orient="auto" markerUnits="strokeWidth"><path d="M0,-4 L8,0 L0,4" fill="none" stroke={color} strokeWidth="1.5" /></marker>)}</defs>
                    <g className="flow-lanes">{layout.lanes.map(lane => <line key={lane.name} x1="0" y1={lane.y} x2={layout.width} y2={lane.y} stroke={lane.color} className="flow-lane" />)}</g>
                    <g className="flow-edges">{layout.edges.map(edge => <FlowEdge key={edge.id} edge={edge} animate={!isInitial && !seenRef.current.edges.has(edge.id)} />)}</g>
                    <g className="flow-nodes" aria-label="Commits">{layout.nodes.map(node => {
                        const isNew = !isInitial && !seenRef.current.nodes.has(node.id);
                        const labelWidth = Math.max(34, node.label.length * 8 + 14);
                        return <g key={node.id} className={`flow-node${isNew ? ' flow-node-new' : ''}`} transform={`translate(${node.x} ${node.y})`} role="img" aria-label={`Commit ${node.label}`}>
                            <circle className="flow-node-dot" r="16" fill={node.color} stroke={node.isTip ? '#fff' : '#111827'} strokeWidth="2" />
                            <line x1="-7" y1="0" x2="7" y2="0" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                            <circle cx="0" cy="0" r="4" fill={node.color} stroke="#fff" strokeWidth="1.5" />
                            <rect x={-labelWidth / 2} y="24" width={labelWidth} height="27" rx="5" fill="#111827" stroke="#1f2937" strokeWidth="1" />
                            <text x="0" y="42" textAnchor="middle" fill="#e5e7eb" fontFamily="'JetBrains Mono', monospace" fontSize="12" fontWeight="600">{node.label}</text>
                        </g>;
                    })}</g>
                </svg>
            </div>
        </div>
        <aside className="flow-branch-rail" aria-label="Branch labels">
            {layout.lanes.map(lane => <div key={lane.name} className="flow-branch-label" style={{ borderColor: lane.color, color: lane.color }}><span className="flow-branch-swatch" style={{ backgroundColor: lane.color }} />{lane.name}</div>)}
        </aside>
    </div>;
}

export default function GitFlowPage({ active }) {
    const [state, dispatch] = useReducer(flowReducer, undefined, createFlowState);
    const layout = useMemo(() => layoutFlowGraph(state), [state]);
    const step = flowCurrentStep(state);
    const completedStep = state.storyIndex > 0 ? FLOW_STORY[state.storyIndex - 1] : null;

    useEffect(() => {
        if (!active) return undefined;
        const onKeyDown = event => {
            if (event.code !== 'Space' || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
            event.preventDefault();
            dispatch({ type: 'ADVANCE' });
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [active]);

    return <section className="flex flex-col gap-6">
        <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><i className="fa-solid fa-code-branch text-blue-400" />จำลองกระบวนการ Git Flow</h1><p className="text-gray-400 text-sm mt-1">แตก <span className="text-purple-400 font-semibold">Feature</span> จาก <span className="text-blue-400 font-semibold">Develop</span> แล้ว merge กลับเพื่อ release เข้า <span className="text-emerald-400 font-semibold">Main</span></p></div>
            <button type="button" onClick={() => dispatch({ type: 'RESET' })} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg border border-gray-700 text-sm flex items-center gap-2 transition"><i className="fa-solid fa-rotate-right" /> รีเซ็ตแผนผัง</button>
        </div>

        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex items-center justify-between mb-4 gap-4 flex-wrap"><div className="flex items-center gap-4 text-xs font-semibold flex-wrap"><span className="legend-dot emerald">main</span><span className="legend-dot blue">develop</span><span className="legend-dot purple">feature/login</span><span className="legend-dot pink">feature/profile</span></div><span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono rounded-full">HEAD: {state.current}</span></div>
            <GitFlowGraph state={state} layout={layout} />
            <div className="mt-4 text-xs text-gray-400 flex justify-between items-center gap-3"><span><i className="fa-solid fa-circle-info text-blue-400 mr-1" />วงกลมแทน Commit เรียงตามเวลาจากซ้ายไปขวา</span><span className="font-mono text-gray-500">Git Flow Standard Model</span></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col gap-4"><div><h3 className="text-md font-semibold text-gray-200 flex items-center gap-2"><i className="fa-solid fa-clapperboard text-blue-400" />โหมด Story — เล่า Git Flow ทีละขั้น</h3><p className="text-xs text-gray-400 mt-1">กด <kbd className="kbd">Space</kbd> หรือปุ่มถัดไปเพื่อเดินเรื่องทีละก้าว</p></div><div className="flex items-center gap-3"><button type="button" disabled={!step} onClick={() => dispatch({ type: 'ADVANCE' })} className={`flex-1 py-3 rounded-lg text-sm font-semibold transition ${step ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg' : 'bg-gray-800 text-gray-600 cursor-not-allowed'}`}>{step ? <>ถัดไป <kbd className="kbd bg-black/30">Space</kbd></> : '✅ จบเรื่องแล้ว — กด "เริ่มใหม่"'}</button><button type="button" onClick={() => dispatch({ type: 'RESET' })} className="px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg border border-gray-700 text-sm"><i className="fa-solid fa-rotate-right" /> เริ่มใหม่</button><span className="text-xs text-gray-400 font-mono">ขั้น {state.storyIndex}/{FLOW_STORY_LENGTH}</span></div><div className="text-[11px] text-gray-500 border-t border-gray-800 pt-3">เส้นทึบ = commit ปกติ · เส้นประ = merge · วงกลมขอบขาว = tip ล่าสุดของ branch</div></div>
            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl"><h3 className="text-md font-semibold text-gray-200 mb-2 flex items-center gap-2"><i className="fa-solid fa-circle-question text-blue-400" />คำอธิบายสถาปัตยกรรม Git Flow</h3><div className="text-xs text-gray-300 leading-relaxed"><div className="p-3 bg-gray-950 rounded-xl border border-gray-800"><div className="font-bold text-amber-300 font-mono text-xs mb-2">{state.lastStep ? `$ ${state.lastStep}` : 'เริ่มต้น'}</div><p>{completedStep?.text || 'มี main (โปรดักชัน) และ develop (รวมงานทีม) กด Space เพื่อเริ่มเล่าเรื่อง'}</p></div></div></div>
        </div>
    </section>;
}

const FLOW_STORY_LENGTH = 13;
