import React, { useEffect, useRef, useState } from 'react';
import AnimatedPage from '../components/AnimatedPage.jsx';
import { useLocalStorage } from '../utils/useLocalStorage.js';
import gsap from 'gsap';

const Settings = () => {
  const [tasks, setTasks] = useLocalStorage('todo-tasks', []);
  const [isCleared, setIsCleared] = useState(false);
  const [formatCode, setFormatCode] = useState('');

  // --- Core Stats ---
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const activeTasks = totalTasks - completedTasks;

  // Fake memory calculation for telemetry visuals
  const memoryUsage = (totalTasks * 1.42).toFixed(2);
  const memoryPercentage = Math.min((totalTasks / 50) * 100, 100).toFixed(0);

  // --- Refs ---
  const headerRef = useRef(null);
  const identityRef = useRef(null);
  const telemetryRef = useRef(null);
  const diagnosticsRef = useRef(null);
  const dangerRef = useRef(null);
  
  const totalRef = useRef(null);
  const completedRef = useRef(null);
  const activeRef = useRef(null);
  const waveRef = useRef(null);

  // --- GSAP Master Orchestration ---
  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(headerRef.current, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, ease: "power3.out" })
      .fromTo([identityRef.current, telemetryRef.current], 
        { opacity: 0, y: 30 }, 
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" }, "-=0.3"
      )
      .fromTo(diagnosticsRef.current, 
        { opacity: 0, scale: 0.95 }, 
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.2)" }, "-=0.4"
      )
      .fromTo(dangerRef.current, 
        { opacity: 0, y: 20 }, 
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.2"
      );

    // Number Counters
    const animateValue = (ref, endValue) => {
      if (!ref.current) return;
      gsap.fromTo(ref.current, 
        { innerHTML: 0 }, 
        { innerHTML: endValue, duration: 2, ease: "expo.out", snap: { innerHTML: 1 }, stagger: 0.1 }
      );
    };

    animateValue(totalRef, totalTasks);
    animateValue(completedRef, completedTasks);
    animateValue(activeRef, activeTasks);

    // Continuous SVG Sine Wave Animation
    gsap.to(waveRef.current, {
      x: -50,
      duration: 2,
      ease: "linear",
      repeat: -1
    });

  }, [totalTasks, completedTasks, activeTasks]);

  // --- Handlers ---
  const handleClearData = (e) => {
    e.preventDefault();
    if (formatCode === 'FORMAT_DRIVE') {
      setTasks([]);
      setIsCleared(true);
      setFormatCode('');
      setTimeout(() => setIsCleared(false), 4000);
    }
  };

  return (
    <AnimatedPage>
      <div className="relative min-h-screen p-4 md:p-8 font-sans text-white selection:bg-cyan-500/30">
        
        {/* --- 1. Header --- */}
        <div ref={headerRef} className="max-w-6xl mx-auto mb-10 border-b border-white/10 pb-6 flex justify-between items-end">
          <div>
            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-500 to-indigo-600 drop-shadow-[0_0_15px_rgba(59,130,246,0.4)] tracking-tighter mb-2">
              SYSTEM_PREF
            </h1>
            <p className="text-cyan-500 font-mono text-sm tracking-widest uppercase flex items-center gap-2">
              <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
              Environment Diagnostics & Root Control
            </p>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* --- 2. Operator Identity Panel (Top Left) --- */}
          <div ref={identityRef} className="lg:col-span-1 bg-slate-900/60 backdrop-blur-2xl border border-cyan-900/50 rounded-3xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.1)] group">
            {/* Cyberpunk Decor */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/10 blur-2xl rounded-bl-full"></div>
            <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-500/50"></div>
            
            <h3 className="font-mono text-xs text-slate-500 mb-6 tracking-[0.2em] uppercase">Operator_ID</h3>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-slate-950 border border-cyan-500/30 rounded-xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(6,182,212,0.1)_50%)] bg-[size:100%_4px] pointer-events-none"></div>
                <span className="font-black text-2xl text-cyan-400">KP</span>
              </div>
              <div>
                <div className="text-xl font-bold tracking-wide text-slate-100">KOUSTAV PAN</div>
                <div className="text-cyan-500 font-mono text-xs tracking-widest">CALLSIGN: GHOST</div>
              </div>
            </div>
            
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-slate-500">ROLE</span>
                <span className="text-cyan-300">FRONTEND_CMD</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-slate-500">STACK_OP</span>
                <span className="text-cyan-300">REACT // GSAP // TW3</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">STATUS</span>
                <span className="text-emerald-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> ONLINE
                </span>
              </div>
            </div>
          </div>

          {/* --- 3. Telemetry & Server Status (Top Right) --- */}
          <div ref={telemetryRef} className="lg:col-span-2 bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
             <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.1),transparent_50%)]"></div>
             
             <h3 className="font-mono text-xs text-slate-500 mb-4 tracking-[0.2em] uppercase">Core_Telemetry</h3>
             
             <div className="flex items-end gap-8 flex-1">
               {/* Memory Usage Bar */}
               <div className="w-1/3 flex flex-col justify-end h-full">
                 <div className="flex justify-between font-mono text-xs mb-2">
                   <span className="text-slate-400">MEM_ALLOC</span>
                   <span className="text-blue-400">{memoryUsage} MB</span>
                 </div>
                 <div className="h-4 bg-slate-950 rounded-full border border-white/10 overflow-hidden relative">
                   <div 
                     className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)] transition-all duration-1000 ease-out"
                     style={{ width: `${memoryPercentage}%` }}
                   ></div>
                 </div>
               </div>

               {/* Animated SVG Waveform */}
               <div className="flex-1 h-20 bg-slate-950/50 border border-white/5 rounded-xl overflow-hidden relative">
                 <div className="absolute inset-0 flex items-center justify-center opacity-20 font-mono text-xs text-cyan-500">SIGNAL_STREAM</div>
                 <svg className="w-[200%] h-full stroke-cyan-500 opacity-60" fill="none" strokeWidth="2">
                   <g ref={waveRef}>
                     <path d="M0 40 Q 25 10 50 40 T 100 40 T 150 40 T 200 40 T 250 40 T 300 40 T 350 40 T 400 40" />
                   </g>
                 </svg>
               </div>
             </div>
          </div>

          {/* --- 4. Main Diagnostics Terminal (Middle) --- */}
          <div ref={diagnosticsRef} className="lg:col-span-3 bg-[#0a0f1a] backdrop-blur-3xl rounded-3xl border border-cyan-900/40 p-8 shadow-[0_0_40px_rgba(0,0,0,0.8)] relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
            
            <h2 className="text-sm font-mono text-cyan-400 mb-8 tracking-[0.3em] uppercase flex items-center gap-3">
              <svg className="w-5 h-5 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Live Data Matrix
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 font-mono">
              {/* Stat Block 1 */}
              <div className="relative p-8 bg-slate-900/50 rounded-2xl border border-white/5 overflow-hidden group hover:border-cyan-500/30 transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-bl-full"></div>
                <span className="text-xs text-slate-500 block mb-4 tracking-widest">TOTAL_ALLOCATED</span>
                <span ref={totalRef} className="text-6xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">0</span>
              </div>
              
              {/* Stat Block 2 */}
              <div className="relative p-8 bg-slate-900/50 rounded-2xl border border-white/5 overflow-hidden group hover:border-amber-500/30 transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-full"></div>
                <span className="text-xs text-amber-500/50 block mb-4 tracking-widest">ACTIVE_PROCESSES</span>
                <span ref={activeRef} className="text-6xl font-black text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]">0</span>
              </div>
              
              {/* Stat Block 3 */}
              <div className="relative p-8 bg-slate-900/50 rounded-2xl border border-white/5 overflow-hidden group hover:border-emerald-500/30 transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full"></div>
                <span className="text-xs text-emerald-500/50 block mb-4 tracking-widest">RESOLVED_LOGS</span>
                <span ref={completedRef} className="text-6xl font-black text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]">0</span>
              </div>
            </div>
          </div>

          {/* --- 5. Danger Zone (Bottom) --- */}
          <div ref={dangerRef} className="lg:col-span-3 bg-red-950/20 backdrop-blur-xl rounded-3xl border border-red-900/40 p-8 shadow-[0_0_30px_rgba(220,38,38,0.1)] flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="flex-1">
              <h2 className="text-sm font-mono text-red-500 mb-2 tracking-[0.2em] uppercase flex items-center gap-3">
                <span className="w-3 h-3 bg-red-500 animate-pulse rounded-sm"></span>
                Critical Danger Zone
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xl">
                Executing a hard format will permanently obliterate all local storage tables. This action bypasses the archive and cannot be reversed.
              </p>
            </div>
            
            <div className="w-full md:w-auto bg-slate-950/50 p-4 border border-red-900/30 rounded-2xl">
              <form onSubmit={handleClearData} className="flex flex-col gap-3">
                <label className="text-[0.65rem] font-mono text-slate-500 uppercase tracking-widest">
                  Type <span className="text-red-400 font-bold">FORMAT_DRIVE</span> to confirm
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={formatCode}
                    onChange={(e) => setFormatCode(e.target.value)}
                    placeholder="..."
                    className="w-full md:w-48 bg-black/50 border border-red-900/50 text-red-100 font-mono text-center focus:outline-none focus:border-red-500 focus:bg-red-950/30 rounded-lg py-2 transition-colors"
                  />
                  <button 
                    type="submit"
                    disabled={formatCode !== 'FORMAT_DRIVE'}
                    className={`px-6 py-2 font-bold font-mono text-sm tracking-widest uppercase rounded-lg transition-all ${
                      formatCode === 'FORMAT_DRIVE' 
                        ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.6)] cursor-pointer' 
                        : 'bg-red-950/50 text-red-900 cursor-not-allowed border border-red-900/30'
                    }`}
                  >
                    Format
                  </button>
                </div>
                {isCleared && (
                  <div className="text-xs font-mono text-red-400 text-center animate-pulse mt-1">
                    &gt; STORAGE DROPPED.
                  </div>
                )}
              </form>
            </div>
          </div>

        </div>
      </div>
    </AnimatedPage>
  );
};

export default Settings;