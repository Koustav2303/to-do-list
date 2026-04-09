import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import InteractiveBackground from './InteractiveBackground.jsx';

const Layout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation(); // Hook to detect route changes

  const headerRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const menuLinksRef = useRef(null);

  // Auto-close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Initial header drop-in animation
  useEffect(() => {
    gsap.fromTo(headerRef.current,
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", delay: 0.2 }
    );
  }, []);

  // GSAP Mobile Menu Animation
  useEffect(() => {
    if (isMobileMenuOpen) {
      // Unroll the menu
      gsap.fromTo(mobileMenuRef.current,
        { clipPath: "inset(0% 0% 100% 0%)", display: "block" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.out" }
      );
      // Stagger the links inside
      gsap.fromTo(menuLinksRef.current.children,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, delay: 0.2, ease: "back.out(1.5)" }
      );
    } else {
      // Roll up the menu
      gsap.to(mobileMenuRef.current, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.4,
        ease: "expo.in",
        onComplete: () => {
          gsap.set(mobileMenuRef.current, { display: "none" });
        }
      });
    }
  }, [isMobileMenuOpen]);

  // Desktop Link Styling
  const navLinkStyle = ({ isActive }) =>
    `relative px-3 py-2 font-mono text-sm uppercase tracking-[0.15em] transition-all duration-300 ${
      isActive
        ? "text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] before:absolute before:-bottom-1 before:left-0 before:w-full before:h-[2px] before:bg-cyan-400 before:shadow-[0_0_10px_rgba(6,182,212,1)]"
        : "text-slate-500 hover:text-white"
    }`;

  // Mobile Link Styling
  const mobileLinkStyle = ({ isActive }) =>
    `block px-6 py-4 font-mono text-lg uppercase tracking-widest transition-all duration-300 border-l-4 ${
      isActive
        ? "border-cyan-400 bg-cyan-500/10 text-cyan-300 shadow-[inset_10px_0_20px_rgba(6,182,212,0.1)]"
        : "border-transparent text-slate-500 hover:bg-white/5 hover:text-white hover:border-slate-600"
    }`;

  return (
    <div className="relative min-h-screen bg-slate-950 font-sans selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* Background Layer */}
      <InteractiveBackground />

      <div className="relative z-50 flex flex-col min-h-screen">
        
        {/* Main Glassmorphic Header */}
        <header
          ref={headerRef}
          className="sticky top-0 w-full backdrop-blur-2xl bg-slate-950/60 border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)] z-50"
        >
          <nav className="max-w-6xl mx-auto flex items-center justify-between p-4 md:px-8">
            
            {/* Brand Logo */}
            <div className="flex items-center gap-2 group cursor-default">
              <div className="w-8 h-8 border-2 border-cyan-500 flex items-center justify-center transform group-hover:rotate-90 transition-transform duration-500">
                <div className="w-3 h-3 bg-cyan-500 animate-pulse"></div>
              </div>
              <div className="text-2xl font-black tracking-tighter text-white">
                SYS<span className="text-cyan-500">.</span>OP
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex gap-8 items-center">
              <NavLink to="/" className={navLinkStyle} end>Dashboard</NavLink>
              <NavLink to="/archive" className={navLinkStyle}>Archive</NavLink>
              <NavLink to="/settings" className={navLinkStyle}>Settings</NavLink>
            </div>

            {/* Mobile Hamburger Button */}
            <button 
              className="md:hidden relative w-10 h-10 flex flex-col justify-center items-center gap-1.5 z-50"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              <span className={`block w-8 h-[2px] bg-cyan-400 transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-[8px]' : ''}`}></span>
              <span className={`block w-8 h-[2px] bg-cyan-400 transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`}></span>
              <span className={`block w-8 h-[2px] bg-cyan-400 transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-[8px]' : ''}`}></span>
            </button>
          </nav>

          {/* Mobile Dropdown Menu */}
          <div 
            ref={mobileMenuRef}
            className="hidden md:hidden absolute top-full left-0 w-full bg-slate-950/95 backdrop-blur-3xl border-b border-cyan-500/30 shadow-[0_20px_40px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <div ref={menuLinksRef} className="flex flex-col py-4">
              <NavLink to="/" className={mobileLinkStyle} end>
                <span className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                  Dashboard
                </span>
              </NavLink>
              <NavLink to="/archive" className={mobileLinkStyle}>
                <span className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                  Archive
                </span>
              </NavLink>
              <NavLink to="/settings" className={mobileLinkStyle}>
                <span className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                  Settings
                </span>
              </NavLink>
            </div>
            {/* Decorative bottom element for mobile menu */}
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full relative z-10 pb-12">
          <Outlet /> 
        </main>
        
      </div>
    </div>
  );
};

export default Layout;