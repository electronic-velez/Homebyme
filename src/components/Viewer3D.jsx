// src/components/Viewer3D.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function Viewer3D({ planData }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth - 300, window.innerHeight - 100);
    currentMount.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    planData.forEach(item => {
      if (item.type === 'wall') {
        const points = item.points;
        for (let i = 0; i < points.length - 2; i += 2) {
          const startX = points[i];
          const startY = points[i+1];
          const endX = points[i+2];
          const endY = points[i+3];

          const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
          const angle = Math.atan2(endY - startY, endX - startX);

          const wallGeometry = new THREE.BoxGeometry(length, 20, 1);
          const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
          const wall = new THREE.Mesh(wallGeometry, wallMaterial);

          wall.position.x = (startX + endX) / 2;
          wall.position.z = (startY + endY) / 2;
          wall.position.y = 10;
          wall.rotation.y = angle;

          scene.add(wall);
        }
      }
    });

    camera.position.z = 500;
    camera.position.y = 200;
    camera.lookAt(0, 0, 0);

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, [planData]);

  return <div className="viewer-3d-container" ref={mountRef} />;
}

export default Viewer3D;
