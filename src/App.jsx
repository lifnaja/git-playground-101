import { useState } from 'react';
import BasicPage from './pages/BasicPage';
import CollaborationPage from './pages/CollaborationPage';
import GitFlowPage from './pages/GitFlowPage';

const TABS = [
    { id: 'basic', label: '1. Basic Flow (Push/Commit)', icon: 'fa-cubes', active: 'bg-orange-600 shadow-orange-600/30' },
    { id: 'collab', label: '2. Collaboration (Clone/Push/Pull)', icon: 'fa-users', active: 'bg-emerald-600 shadow-emerald-600/30' },
    { id: 'flow', label: '3. Git Flow (Branch & Merge)', icon: 'fa-code-branch', active: 'bg-blue-600 shadow-blue-600/30' }
];

export default function App() {
    const [activePage, setActivePage] = useState('basic');

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 font-sans flex flex-col">
            <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 py-3 xl:h-16">
                        <div className="flex items-center space-x-3 shrink-0">
                            <i className="fa-brands fa-git-alt text-3xl text-[#F05032]" />
                            <span className="font-bold text-xl tracking-wide bg-gradient-to-r from-orange-500 to-amber-300 bg-clip-text text-transparent">
                                Git Interactive Learning
                            </span>
                        </div>
                        <nav className="flex flex-wrap gap-1 bg-gray-800/80 p-1 rounded-xl border border-gray-700/50" aria-label="บทเรียน Git">
                            {TABS.map(tab => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActivePage(tab.id)}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${activePage === tab.id ? `${tab.active} text-white shadow-lg` : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'}`}
                                >
                                    <i className={`fa-solid ${tab.icon}`} />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            </header>

            <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
                <div className={activePage === 'basic' ? '' : 'hidden'}><BasicPage /></div>
                <div className={activePage === 'collab' ? '' : 'hidden'}><CollaborationPage /></div>
                <div className={activePage === 'flow' ? '' : 'hidden'}><GitFlowPage active={activePage === 'flow'} /></div>
            </main>

            <footer className="bg-gray-900 border-t border-gray-800 py-4 mt-auto">
                <div className="max-w-7xl mx-auto px-4 text-center text-xs text-gray-500">
                    Git Interactive Learning Companion &bull; ออกแบบเพื่อการเรียนรู้ Git & GitHub พื้นฐานอย่างเห็นภาพ
                </div>
            </footer>
        </div>
    );
}
