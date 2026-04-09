import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const AnimatedPage = ({ children }) => {
  const pageRef = useRef(null);

  useEffect(() => {
    // GSAP animation triggers every time this wrapper mounts
    gsap.fromTo(pageRef.current,
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }
    );
  }, []);

  return (
    <div ref={pageRef} className="w-full">
      {children}
    </div>
  );
};

export default AnimatedPage;