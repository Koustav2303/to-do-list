import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useLocalStorage } from '../utils/useLocalStorage.js';
import AnimatedPage from '../components/AnimatedPage.jsx';
import gsap from 'gsap';

const Archive = () => {
  // --- Core State ---
  const [tasks, setTasks] = useLocalStorage('todo-tasks', []);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'
  
  // --- Live Terminal State ---
  const [terminalLogs, setTerminalLogs] = useState([
    { id: 1, text: "INITIATING SECURE PROTOCOL..." },
    { id: 2, text: "MOUNTING ARCHIVE VOLUME [OK]" }
  ]);

  // --- Refs ---
  const headerRef = useRef(null);
  const controlPanelRef = useRef(null);
  const gridRef = useRef(null);
  const terminalRef = useRef(null);

  // --- Derived Data Processing ---
  const processedTasks = useMemo(() => {
    let result = tasks.filter(task => task.completed);
    
    // Apply Search Filter
    if (searchQuery.trim()) {
      result = result.filter(task => 
        task.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply Sort
    result.sort((a, b) => {
      return sortOrder === 'newest' ? b.id - a.id : a.id - b.id;
    });
    
    return result;
  }, [tasks, searchQuery, sortOrder]);

  // --- Helper: Add to Terminal ---
  const addLog = (message) => {
    setTerminalLogs(prev => [...prev.slice(-4), { id: Date.now(), text: message }]);
  };

  // --- Master GSAP Timeline ---
  useEffect(() => {
    const tl = gsap.timeline();
    
    tl.fromTo(headerRef.current,
      { opacity: 0, y: -20, filter: "blur(10px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }
    )
    .fromTo(controlPanelRef.current,
      { opacity: 0, x: -30 },
      { opacity: 1, x: 0, duration: 0.6, ease: "back.out(1.2)" },
      "-=0.5"
    );
  }, []);

  // --- Grid Stagger Animation (Triggers on search/sort changes) ---
  useEffect(() => {
    if (processedTasks.length > 0 && gridRef.current) {
      gsap.fromTo(gridRef.current.children,
        { opacity: 0, y: 50, scale: 0.9, rotationX: 15 },
        { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 0.7, stagger: 0.08, ease: "expo.out", clearProps: "all" }
      );
    }
  }, [processedTasks.length, sortOrder]); // Re-run if length or sort changes

  // --- Auto-scroll Terminal ---
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  // --- Action Handlers ---
  const undoComplete = (idToToggle) => {
    addLog(`> DECRYPTING FRAGMENT: ${idToToggle.toString(16).toUpperCase()}... RESTORED`);
    setTasks(tasks.map(task => task.id === idToToggle ? { ...task, completed: false } : task));
  };

  const permanentlyDelete = (idToRemove) => {
    addLog(`> OVERWRITING SECTOR: ${idToRemove.toString(16).toUpperCase()}... PURGED`);
    setTasks(tasks.filter(task => task.id !== idToRemove));
  };

  const purgeAllArchives = () => {
    const archiveIds = tasks.filter(t => t.completed).map(t => t.id);
    if (archiveIds.length === 0) return;
    
    if (window.confirm("CRITICAL WARNING: Obliterate all archived data?")) {
      addLog(`> EXECUTING MASS FORMAT... [ALL_CLEARED]`);
      setTasks(tasks.filter(task => !task.completed));
    }
  };

  return (
    <AnimatedPage>
      <div className="relative min-h-screen p-4 md:p-8 font-sans text-white selection:bg-emerald-500/30">
        
        {/* --- 1. Master Header --- */}
        <div ref={headerRef} className="max-w-7xl mx-auto mb-8 border-b border-white/10 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-emerald-500 to-teal-700 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] tracking-tighter mb-2">
              DEEP_STORAGE
            </h1>
            <div className="flex items-center gap-3 font-mono text-sm uppercase tracking-widest text-emerald-500/70">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,1)]"></span>
              <span>Vault Access Granted</span>
            </div>
          </div>
          
          {/* Live Terminal Window */}
          <div className="w-full md:w-96 h-24 bg-black/60 border border-emerald-900/50 rounded-xl p-3 font-mono text-xs overflow-hidden flex flex-col justify-end shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] relative">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
            <div ref={terminalRef} className="flex flex-col gap-1 overflow-y-auto scrollbar-hide">
              {terminalLogs.map(log => (
                <div key={log.id} className="text-emerald-500/80 animate-[fadeIn_0.3s_ease-out]">
                  {log.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- 2. Holographic Control Panel --- */}
        <div ref={controlPanelRef} className="max-w-7xl mx-auto mb-10 flex flex-col lg:flex-row gap-6">
          
          {/* Search Input */}
          <div className="flex-1 relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-emerald-500/50 group-focus-within:text-emerald-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="text" 
              placeholder="Query archived strings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/60 backdrop-blur-xl border border-white/10 text-emerald-100 font-mono text-lg rounded-2xl focus:bg-slate-900 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 py-4 pl-12 pr-6 transition-all shadow-[0_0_20px_rgba(0,0,0,0.3)]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 shrink-0">
            <button 
              onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
              className="px-6 py-4 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl font-mono text-sm uppercase tracking-widest text-emerald-400 hover:bg-emerald-900/30 hover:border-emerald-500/50 transition-all flex items-center gap-2"
            >
              <span>Sort: {sortOrder}</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
            
            <button 
              onClick={purgeAllArchives}
              className="px-6 py-4 bg-red-950/30 backdrop-blur-xl border border-red-900/50 rounded-2xl font-mono text-sm uppercase tracking-widest text-red-400 hover:bg-red-600 hover:text-white hover:border-red-500 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Format Array</span>
            </button>
          </div>
        </div>

        {/* --- 3. The Secure Grid --- */}
        <div ref={gridRef} className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {processedTasks.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center p-20 bg-slate-900/20 backdrop-blur-sm border border-dashed border-white/10 rounded-3xl">
               <div className="w-24 h-24 mb-6 relative">
                 <div className="absolute inset-0 border-4 border-dashed border-slate-700 rounded-full animate-[spin_10s_linear_infinite]"></div>
                 <div className="absolute inset-4 border-4 border-slate-800 rounded-full animate-[spin_5s_linear_infinite_reverse]"></div>
                 <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                 </div>
               </div>
               <span className="font-mono text-slate-500 tracking-[0.3em] uppercase text-xl">Vault Empty</span>
               <span className="font-mono text-slate-600 text-sm mt-2 uppercase tracking-widest">{searchQuery ? "No matching queries found." : "0 Bytes Allocated"}</span>
            </div>
          ) : (
            processedTasks.map((task) => (
              <div 
                key={task.id} 
                className="group relative h-64 p-6 bg-slate-900/60 backdrop-blur-2xl border border-emerald-900/30 hover:border-emerald-500/50 shadow-lg hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] transition-all duration-500 overflow-hidden flex flex-col justify-between"
              >
                {/* Cyberpunk Bracket Overlays */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/10 group-hover:border-emerald-400 transition-colors duration-300"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/10 group-hover:border-emerald-400 transition-colors duration-300"></div>
                
                {/* Animated Scanning Line */}
                <div className="absolute inset-0 w-full h-[2px] bg-emerald-500/30 blur-sm -translate-y-full group-hover:animate-[scan_2s_linear_infinite] z-0 pointer-events-none"></div>
                
                {/* Decorative Background Hex/Tech Element */}
                <svg className="absolute -bottom-10 -right-10 w-40 h-40 text-emerald-900/20 transform rotate-12 pointer-events-none" viewBox="0 0 100 100">
                  <polygon points="50 1 95 25 95 75 50 99 5 75 5 25" fill="currentColor" stroke="none" />
                </svg>

                {/* Card Header (Metadata) */}
                <div className="relative z-10 flex justify-between items-start border-b border-white/5 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                      <span className="text-[0.65rem] font-mono text-emerald-400 tracking-[0.2em] uppercase">Status: Resolved</span>
                    </div>
                    {/* Convert task ID to fake hex for cool factor */}
                    <div className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                      MEM_BLOCK: 0x{task.id.toString(16).toUpperCase()}
                    </div>
                  </div>
                </div>

                {/* Card Body (Task Text) */}
                <div className="relative z-10 flex-1 py-4 flex items-center">
                  <p className="text-lg md:text-xl font-medium text-slate-300 line-through decoration-emerald-900/70 group-hover:text-emerald-100 transition-colors line-clamp-3">
                    {task.text}
                  </p>
                </div>

                {/* Card Footer (Actions) */}
                <div className="relative z-10 flex gap-3 pt-4 border-t border-white/5 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => undoComplete(task.id)} 
                    className="flex-1 bg-emerald-950/40 border border-emerald-900/50 py-2.5 font-mono text-xs uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-400 transition-all shadow-inner"
                  >
                    Restore
                  </button>
                  <button 
                    onClick={() => permanentlyDelete(task.id)} 
                    className="flex-1 bg-red-950/20 border border-red-900/30 py-2.5 font-mono text-xs uppercase tracking-widest text-red-500 hover:bg-red-600 hover:text-white hover:border-red-500 transition-all shadow-inner"
                  >
                    Obliterate
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add necessary custom keyframe for scanning line inside a global style block or your tailwind config */}
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(16rem); } /* match roughly height of card */
        }
      `}</style>
    </AnimatedPage>
  );
};

export default Archive;