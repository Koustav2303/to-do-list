import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// IMPORTANT: Added .jsx extensions to fix Vite's strict module resolution
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Archive from './pages/Archive.jsx';
import Settings from './pages/Settings.jsx';
import AnimatedPage from './components/AnimatedPage.jsx';

// A quick inline 404 component for invalid URLs
const NotFound = () => (
  <AnimatedPage>
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-7xl font-black text-slate-700 mb-4">404</h1>
      <p className="text-xl text-slate-400">Oops! The page you're looking for doesn't exist.</p>
    </div>
  </AnimatedPage>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* The Layout component wraps everything to keep the Navbar persistent */}
        <Route path="/" element={<Layout />}>
          
          {/* Default Route (loads the Dashboard) */}
          <Route index element={<Dashboard />} />
          
          {/* Sub-pages */}
          <Route path="archive" element={<Archive />} />
          <Route path="settings" element={<Settings />} />
          
          {/* Catch-all route for 404 errors */}
          <Route path="*" element={<NotFound />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;