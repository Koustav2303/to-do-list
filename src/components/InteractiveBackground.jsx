import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const InteractiveBackground = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    // 1. Basic Three.js Setup
    const currentRef = mountRef.current;
    const { clientWidth: width, clientHeight: height } = currentRef;

    const scene = new THREE.Scene();
    
    // Add a subtle dark fog so objects fade out in the distance
    scene.fog = new THREE.FogExp2(0x020617, 0.08); 

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Optimize for high-res displays
    currentRef.appendChild(renderer.domElement);

    // 2. Create the Particle Data Stream (Using wireframes for a tactical look)
    const geometry = new THREE.IcosahedronGeometry(0.2, 0); // Cool multifaceted gem shape
    
    // Wireframe material to match the cyberpunk/terminal vibe
    const material = new THREE.MeshBasicMaterial({ 
      color: 0x06b6d4, // Tailwind cyan-500
      wireframe: true,
      transparent: true,
      opacity: 0.15 
    }); 

    const particles = [];
    
    // Generate 150 particles scattered randomly
    for (let i = 0; i < 150; i++) {
      const mesh = new THREE.Mesh(geometry, material);
      
      // Random XYZ positioning
      mesh.position.x = (Math.random() - 0.5) * 15;
      mesh.position.y = (Math.random() - 0.5) * 15;
      mesh.position.z = (Math.random() - 0.5) * 10;
      
      // Random initial rotation
      mesh.rotation.x = Math.random() * Math.PI;
      mesh.rotation.y = Math.random() * Math.PI;
      
      // Assign random drifting speeds to each particle
      mesh.userData = {
        rotationSpeedX: (Math.random() - 0.5) * 0.01,
        rotationSpeedY: (Math.random() - 0.5) * 0.01,
        floatSpeed: Math.random() * 0.01 + 0.005 // Moving upwards
      };

      scene.add(mesh);
      particles.push(mesh);
    }

    // 3. Handle Window Resizing smoothly
    const onResize = () => {
      if (!currentRef) return;
      const { clientWidth: newWidth, clientHeight: newHeight } = currentRef;
      renderer.setSize(newWidth, newHeight);
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // 4. The Autonomous Animation Loop
    let animationFrameId;
    
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Slowly rotate the entire scene for a cinematic drift
      scene.rotation.y += 0.001;
      scene.rotation.x += 0.0005;

      // Animate each individual particle
      particles.forEach(particle => {
        // Spin
        particle.rotation.x += particle.userData.rotationSpeedX;
        particle.rotation.y += particle.userData.rotationSpeedY;

        // Float upwards
        particle.position.y += particle.userData.floatSpeed;

        // If a particle floats too high, reset it to the bottom
        if (particle.position.y > 8) {
          particle.position.y = -8;
          particle.position.x = (Math.random() - 0.5) * 15; // Randomize X again
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // 5. Cleanup function to prevent memory leaks
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animationFrameId);
      if (currentRef && renderer.domElement) {
        currentRef.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
    />
  );
};

export default InteractiveBackground;