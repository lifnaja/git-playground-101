// ==========================================
// TAB SWITCHING LOGIC
// ==========================================
function switchTab(tab) {
    const inactiveClass = "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-gray-400 hover:text-gray-200 hover:bg-gray-700/50";

    // Config for each tab: page section, nav button, active button color
    const tabs = {
        basic:  { page: 'page-basic',  nav: 'nav-basic',  active: "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-orange-600 text-white shadow-lg shadow-orange-600/30" },
        collab: { page: 'page-collab', nav: 'nav-collab', active: "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-emerald-600 text-white shadow-lg shadow-emerald-600/30" },
        flow:   { page: 'page-flow',   nav: 'nav-flow',   active: "flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-blue-600 text-white shadow-lg shadow-blue-600/30" }
    };

    Object.keys(tabs).forEach(key => {
        const cfg = tabs[key];
        const isActive = key === tab;
        document.getElementById(cfg.page).classList.toggle('hidden', !isActive);
        document.getElementById(cfg.nav).className = isActive ? cfg.active : inactiveClass;
    });

    // Refresh dynamic canvases on switch
    if (tab === 'collab') renderCollab();
    if (tab === 'flow') renderGitFlowGraph();
}

// Initialize App on DOM Ready
window.onload = function() {
    updateBasicUI();
    renderCollab();
    renderGitFlowGraph();
};

// Re-render SVG lines on window resize
window.onresize = function() {
    renderGitFlowGraph();
};
