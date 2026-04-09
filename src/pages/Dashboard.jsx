import React, { useState, useRef, useEffect, useMemo } from 'react';
import gsap from 'gsap';
import { useLocalStorage } from '../utils/useLocalStorage.js';
import AnimatedPage from '../components/AnimatedPage.jsx';

const Dashboard = () => {
  // --- Core State ---
  const [tasks, setTasks] = useLocalStorage('todo-tasks', []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskText, setTaskText] = useState('');
  const [filter, setFilter] = useState('all');
  
  // --- Live HUD State ---
  const [currentTime, setCurrentTime] = useState(new Date());

  // --- Animation Refs ---
  const headerRef = useRef(null);
  const hudRef = useRef(null);
  const statsRef = useRef(null);
  const taskListRef = useRef(null);
  const progressCircleRef = useRef(null);
  const orbitCircleRef = useRef(null);
  const modalRef = useRef(null);
  const overlayRef = useRef(null);

  // --- Live Clock Hook ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Derived Data & Telemetry ---
  const filteredTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter(t => !t.completed);
    if (filter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }, [tasks, filter]);

  const total = tasks.length;
  const completedCount = tasks.filter(t => t.completed).length;
  const completionPercentage = total === 0 ? 0 : Math.round((completedCount / total) * 100);
  
  // SVG Math for the Core Ring
  const circleCircumference = 2 * Math.PI * 38; // r=38
  const strokeDashoffset = circleCircumference - (completionPercentage / 100) * circleCircumference;

  // --- GSAP Master Orchestration ---
  useEffect(() => {
    const tl = gsap.timeline();
    
    // 1. Drop down the HUD
    tl.fromTo(hudRef.current, 
      { opacity: 0, y: -30 }, 
      { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }
    )
    // 2. Fade in Main Title
    .fromTo(headerRef.current, 
      { opacity: 0, x: -30, filter: "blur(10px)" }, 
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }, 
      "-=0.6"
    )
    // 3. Scale up the Telemetry Panel
    .fromTo(statsRef.current, 
      { opacity: 0, scale: 0.9, rotationX: 15 }, 
      { opacity: 1, scale: 1, rotationX: 0, duration: 0.7, ease: "back.out(1.5)" }, 
      "-=0.5"
    );

    // Orbital Ring Infinite Spin
    gsap.to(orbitCircleRef.current, {
      rotation: 360,
      transformOrigin: "center",
      duration: 20,
      repeat: -1,
      ease: "linear"
    });
  }, []);

  // --- SVG Progress Ring Animation ---
  useEffect(() => {
    gsap.to(progressCircleRef.current, {
      strokeDashoffset: strokeDashoffset,
      duration: 2,
      ease: "power4.out"
    });
  }, [strokeDashoffset]);

  // --- Task List Stagger Animation ---
  useEffect(() => {
    if (filteredTasks.length > 0 && taskListRef.current) {
      gsap.fromTo(taskListRef.current.children, 
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(1.2)", clearProps: "all" }
      );
    }
  }, [filter, tasks.length]);

  // --- Terminal Modal Animation ---
  useEffect(() => {
    if (isModalOpen) {
      gsap.to(overlayRef.current, { autoAlpha: 1, duration: 0.4, ease: "power2.out" });
      gsap.fromTo(modalRef.current,
        { scaleY: 0, opacity: 0, transformOrigin: "center" },
        { scaleY: 1, opacity: 1, duration: 0.5, ease: "expo.out", display: 'block' }
      );
      // Glitch effect on modal text
      gsap.fromTo(".modal-glitch", 
        { opacity: 0, x: -20 }, 
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.1, delay: 0.2 }
      );
    } else {
      gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.3 });
      gsap.to(modalRef.current, { scaleY: 0, opacity: 0, duration: 0.3, ease: "expo.in", display: 'none' });
    }
  }, [isModalOpen]);

  // --- Action Handlers ---
  const addTask = (e) => {
    e.preventDefault();
    if (!taskText.trim()) return;
    
    // Create highly detailed task object
    const newTask = { 
      id: Date.now(), 
      text: taskText, 
      completed: false,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }) 
    };
    
    setTasks([newTask, ...tasks]);
    setTaskText(''); 
    setIsModalOpen(false); 
  };

  const toggleComplete = (idToToggle) => {
    setTasks(tasks.map(task => task.id === idToToggle ? { ...task, completed: !task.completed } : task));
  };

  const deleteTask = (idToRemove) => {
    setTasks(tasks.filter(task => task.id !== idToRemove));
  };

  return (
    <AnimatedPage>
      {/* Container assumes transparency to let Three.js background show through */}
      <div className="relative min-h-screen p-4 md:p-8 font-sans selection:bg-cyan-500/30 text-white">
        
        {/* --- 1. Top Live HUD --- */}
        <div ref={hudRef} className="max-w-6xl mx-auto flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
            <span className="font-mono text-xs text-red-400 tracking-[0.2em] uppercase">Sys.Live</span>
          </div>
          <div className="font-mono text-sm text-cyan-400 tracking-widest drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">
            {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            <span className="text-slate-500 ml-2 text-xs opacity-50">IST</span>
          </div>
        </div>

        {/* --- 2. Master Command Header --- */}
        <div ref={headerRef} className="max-w-6xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 gap-6">
          <div className="relative">
            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-cyan-200 to-cyan-600 drop-shadow-[0_0_20px_rgba(6,182,212,0.3)] tracking-tighter mb-2">
              ORBITAL_CMD
            </h1>
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-cyan-500/70">
              <span>// Root Access Granted</span>
              <span className="w-10 h-[1px] bg-cyan-500/50"></span>
              <span>Task Protocol Alpha</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="group relative px-8 py-4 bg-cyan-500/10 backdrop-blur-md rounded-none border border-cyan-500/50 overflow-hidden transition-all hover:bg-cyan-500/20 hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] active:scale-95"
          >
            {/* Button Hover Scanning Line Effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent skew-x-12"></div>
            <span className="relative font-mono font-bold text-cyan-300 tracking-[0.1em] uppercase drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
              Execute Add_Task
            </span>
            {/* Tactical Corners */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400"></div>
          </button>
        </div>

        {/* --- 3. Complex Telemetry Grid --- */}
        <div ref={statsRef} className="max-w-6xl mx-auto mb-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Visualizer Panel */}
          <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-2xl p-8 border border-white/10 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col md:flex-row items-center gap-10">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none opacity-50"></div>
            
            {/* SVG Complex Ring */}
            <div className="relative w-40 h-40 flex shrink-0 justify-center items-center">
              <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Track */}
                <circle cx="50" cy="50" r="38" className="stroke-slate-800" strokeWidth="6" fill="none" />
                {/* Progress Track */}
                <circle 
                  ref={progressCircleRef}
                  cx="50" cy="50" r="38" 
                  className="stroke-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all" 
                  strokeWidth="6" fill="none" 
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={circleCircumference} 
                />
              </svg>
              {/* Outer Orbital Ring */}
              <svg ref={orbitCircleRef} className="absolute w-[110%] h-[110%] opacity-30" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" stroke="#06b6d4" strokeWidth="1" strokeDasharray="4 8" fill="none" />
              </svg>
              
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">{completionPercentage}%</span>
                <span className="text-[0.6rem] font-mono text-cyan-500 uppercase tracking-widest mt-1">Efficiency</span>
              </div>
            </div>

            {/* Data Readouts */}
            <div className="flex-1 w-full relative z-10 grid grid-cols-2 gap-4">
               <div className="bg-black/40 p-4 border border-white/5 relative">
                 <span className="block text-xs font-mono text-slate-500 mb-1">DATA.TOTAL</span>
                 <span className="text-3xl font-bold text-white">{total}</span>
               </div>
               <div className="bg-black/40 p-4 border border-emerald-500/20 relative">
                 <span className="block text-xs font-mono text-emerald-500/70 mb-1">DATA.RESOLVED</span>
                 <span className="text-3xl font-bold text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">{completedCount}</span>
               </div>
               <div className="col-span-2 bg-black/40 p-4 border border-white/5 flex items-center justify-between">
                 <span className="text-xs font-mono text-slate-500">SYS_INTEGRITY</span>
                 <div className="w-1/2 h-1 bg-slate-800 overflow-hidden">
                   <div className="h-full bg-cyan-500 w-full animate-pulse shadow-[0_0_10px_rgba(6,182,212,1)]"></div>
                 </div>
               </div>
            </div>
          </div>

          {/* Filter / Routing Panel */}
          <div className="bg-slate-900/40 backdrop-blur-2xl p-6 border border-white/10 flex flex-col justify-between">
            <h3 className="font-mono text-sm text-cyan-500 tracking-widest mb-4 border-b border-white/10 pb-2 flex items-center justify-between">
              <span>View_Matrix</span>
              <span className="w-2 h-2 bg-cyan-500 rounded-sm"></span>
            </h3>
            <div className="flex flex-col gap-3">
              {['all', 'active', 'completed'].map(f => (
                <button
                  key={f} onClick={() => setFilter(f)}
                  className={`w-full py-3 px-4 flex justify-between items-center font-mono text-sm uppercase transition-all duration-300 ${
                    filter === f 
                      ? 'bg-cyan-500/10 text-cyan-300 border-l-4 border-cyan-400 shadow-[inset_10px_0_20px_rgba(6,182,212,0.1)]' 
                      : 'bg-black/20 text-slate-500 border-l-4 border-transparent hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{f}</span>
                  <span className="text-xs opacity-50">[{f === 'all' ? total : f === 'active' ? total - completedCount : completedCount}]</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* --- 4. Holographic Task List --- */}
        <div ref={taskListRef} className="max-w-6xl mx-auto flex flex-col gap-5 relative z-10">
          {filteredTasks.length === 0 ? (
            <div className="w-full text-center p-20 bg-black/40 backdrop-blur-xl border border-dashed border-white/10 flex flex-col items-center justify-center">
              <svg className="w-16 h-16 text-slate-700 mb-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <span className="font-mono text-slate-500 tracking-widest text-lg uppercase">Query Returned 0 Results</span>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div 
                key={task.id} 
                className={`group relative p-6 backdrop-blur-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-5 transition-all duration-500 overflow-hidden ${
                  task.completed 
                    ? 'bg-emerald-950/20 border border-emerald-900/30' 
                    : 'bg-slate-900/40 border border-white/10 hover:border-cyan-500/40 hover:bg-slate-800/60 shadow-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]'
                }`}
              >
                {/* Decorative Sci-Fi Brackets inside the card */}
                <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-white/20 group-hover:border-cyan-500 transition-colors"></div>
                <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-white/20 group-hover:border-cyan-500 transition-colors"></div>

                {/* Left Side: Checkbox & Text */}
                <div className="flex items-center gap-5 w-full md:w-auto flex-1">
                  
                  {/* Custom Cyber Checkbox */}
                  <div className="relative flex items-center justify-center shrink-0">
                    <input 
                      type="checkbox" 
                      checked={task.completed} onChange={() => toggleComplete(task.id)}
                      className="peer appearance-none w-7 h-7 bg-black/50 border border-slate-600 checked:bg-emerald-500/20 checked:border-emerald-500 cursor-pointer transition-all"
                    />
                    <svg className="absolute w-5 h-5 text-emerald-400 pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  
                  <div className="flex flex-col">
                    <span className={`text-xl font-medium tracking-wide transition-all duration-300 ${
                      task.completed ? 'text-emerald-500/50 line-through decoration-emerald-900' : 'text-slate-100 group-hover:text-cyan-50'
                    }`}>
                      {task.text}
                    </span>
                    {/* Timestamp metadata */}
                    <span className="font-mono text-[0.65rem] text-slate-500 mt-1 uppercase tracking-widest">
                      ID:{task.id.toString().slice(-5)} // INJECTED: {task.timestamp || "UNKNOWN"}
                    </span>
                  </div>
                </div>
                
                {/* Right Side: Actions */}
                <div className="flex gap-3 w-full md:w-auto shrink-0 border-t border-white/5 md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0">
                  <button 
                    onClick={() => deleteTask(task.id)} 
                    className="w-full md:w-auto px-6 py-2 bg-red-950/30 border border-red-900/50 text-red-400 font-mono text-sm uppercase tracking-widest hover:bg-red-600 hover:text-white hover:border-red-500 hover:shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-all"
                  >
                    Purge
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* --- 5. Terminal Override Modal --- */}
        <div ref={overlayRef} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 invisible flex justify-center items-center" onClick={() => setIsModalOpen(false)}>
           <div ref={modalRef} onClick={(e) => e.stopPropagation()} className="relative w-[90%] max-w-2xl bg-[#0a0f1a] border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)] p-1 hidden overflow-hidden">
              
              {/* Modal Decorative Header */}
              <div className="bg-cyan-950/50 p-4 border-b border-cyan-500/30 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-4 bg-cyan-500 animate-pulse"></div>
                  <span className="font-mono text-cyan-400 text-sm tracking-widest uppercase">Input_Terminal.exe</span>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-cyan-500 hover:text-white font-mono text-xl leading-none">&times;</button>
              </div>

              {/* Modal Body */}
              <div className="p-8">
                <p className="modal-glitch font-mono text-xs text-slate-500 mb-6 uppercase tracking-widest">
                  &gt; Establishing secure connection... OK.<br/>
                  &gt; Awaiting operator input payload...
                </p>
                
                <form onSubmit={addTask}>
                  <div className="relative mb-8 modal-glitch">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 text-cyan-500 font-mono text-xl pl-4 pointer-events-none">&gt;</span>
                    <input 
                      type="text" 
                      className="w-full bg-black/50 border-b-2 border-cyan-500/50 text-cyan-100 text-xl font-mono focus:bg-cyan-950/20 focus:border-cyan-400 focus:outline-none py-4 pl-10 pr-4 transition-all" 
                      placeholder="Enter directive..."
                      value={taskText} onChange={(e) => setTaskText(e.target.value)} autoFocus
                    />
                  </div>
                  
                  <div className="flex justify-end gap-4 modal-glitch">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-mono text-slate-500 uppercase tracking-widest hover:text-white transition-colors">
                      Abort
                    </button>
                    <button type="submit" className="relative group px-8 py-3 bg-cyan-500 text-black font-bold font-mono uppercase tracking-widest overflow-hidden transition-all hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.8)]">
                      <span className="relative z-10">Commit</span>
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                    </button>
                  </div>
                </form>
              </div>
           </div>
        </div>

      </div>
    </AnimatedPage>
  );
};

export default Dashboard;