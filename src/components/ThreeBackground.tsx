import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isSoftwareWebGL } from '../utils/webglUtils';

interface ThreeBackgroundProps {
  reducedMotion?: boolean;
  intensity?: 'ambient' | 'immersive';
  interactive?: boolean;
  paused?: boolean;
}

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({
  reducedMotion = false,
  intensity = 'ambient',
  interactive = true,
  paused = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(reducedMotion);
  const interactiveRef = useRef(interactive);
  const pausedRef = useRef(paused);
  const kickAnimateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      kickAnimateRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      54,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      1000
    );
    camera.position.z = 18;

    const isSoftwareGl = isSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'default',
      });
    } catch {
      return;
    }
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    container.replaceChildren(renderer.domElement);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Architectural Dark Palette: Vermilion #ff4d00, Warm Amber #ff8c42, Matte Charcoal, Off-white Wireframe
    const materials = [
      new THREE.MeshStandardMaterial({
        color: 0xff4d00,
        roughness: 0.35,
        metalness: 0.65,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x1c1c22,
        roughness: 0.4,
        metalness: 0.75,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xff8c42,
        roughness: 0.25,
        metalness: 0.8,
      }),
      new THREE.MeshBasicMaterial({
        color: 0xf8f8f6,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      }),
      new THREE.MeshBasicMaterial({
        color: 0xff4d00,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      }),
    ];

    interface FloatingItem {
      mesh: THREE.Object3D;
      rotSpeedX: number;
      rotSpeedY: number;
      rotSpeedZ: number;
      floatSpeed: number;
      floatOffset: number;
      initialY: number;
    }

    const floatingItems: FloatingItem[] = [];

    const geometries = [
      new THREE.IcosahedronGeometry(1.4, 0),
      new THREE.TorusGeometry(1.3, 0.25, 16, 40),
      new THREE.OctahedronGeometry(1.3, 0),
      new THREE.DodecahedronGeometry(1.2),
      new THREE.RingGeometry(1.1, 1.4, 32),
    ];

    const itemCount = intensity === 'immersive' ? 14 : 10;
    for (let i = 0; i < itemCount; i++) {
      const geom = geometries[i % geometries.length];
      const mat = materials[i % materials.length];
      const mesh = new THREE.Mesh(geom, mat);

      mesh.position.x = (Math.random() - 0.5) * 22;
      mesh.position.y = (Math.random() - 0.5) * 14;
      mesh.position.z = (Math.random() - 0.5) * 12 - 2;

      mesh.rotation.x = Math.random() * Math.PI;
      mesh.rotation.y = Math.random() * Math.PI;
      mesh.rotation.z = Math.random() * Math.PI;

      const scale = 0.5 + Math.random() * 0.6;
      mesh.scale.set(scale, scale, scale);

      worldGroup.add(mesh);
      floatingItems.push({
        mesh,
        rotSpeedX: (Math.random() - 0.5) * 0.01,
        rotSpeedY: (Math.random() - 0.5) * 0.012,
        rotSpeedZ: (Math.random() - 0.5) * 0.008,
        floatSpeed: 0.6 + Math.random() * 0.6,
        floatOffset: Math.random() * Math.PI * 2,
        initialY: mesh.position.y,
      });
    }

    const particleCount = 140;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const c1 = new THREE.Color(0xff4d00);
    const c2 = new THREE.Color(0xff8c42);
    const c3 = new THREE.Color(0xf8f8f6);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 32;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;

      const chosen = Math.random() > 0.65 ? c3 : Math.random() > 0.35 ? c2 : c1;
      particleColors[i * 3] = chosen.r;
      particleColors[i * 3 + 1] = chosen.g;
      particleColors[i * 3 + 2] = chosen.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(particles);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pLight1 = new THREE.PointLight(0xff4d00, 2.2, 30);
    pLight1.position.set(8, 8, 8);
    scene.add(pLight1);

    const pLight2 = new THREE.PointLight(0xff8c42, 1.5, 28);
    pLight2.position.set(-8, -6, 6);
    scene.add(pLight2);

    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!interactiveRef.current || reducedMotionRef.current) return;
      let clientX = 0;
      let clientY = 0;
      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      const normX = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const normY = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      targetTiltX = normX * 0.2;
      targetTiltY = normY * 0.15;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    let animationFrameId = 0;
    let disposed = false;
    let contextLost = false;
    const clock = new THREE.Clock();

    const scheduleNext = () => {
      if (disposed || contextLost || document.hidden || pausedRef.current) return;
      if (isSoftwareGl) {
        animationFrameId = window.setTimeout(animate, 80);
      } else {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const animate = () => {
      if (disposed || contextLost || document.hidden || pausedRef.current) return;
      const elapsedTime = clock.getElapsedTime();

      if (!reducedMotionRef.current) {
        currentTiltX += (targetTiltX - currentTiltX) * 0.035;
        currentTiltY += (targetTiltY - currentTiltY) * 0.035;
        worldGroup.rotation.y = currentTiltX;
        worldGroup.rotation.x = -currentTiltY;

        for (let i = 0; i < floatingItems.length; i++) {
          const item = floatingItems[i];
          item.mesh.rotation.x += item.rotSpeedX;
          item.mesh.rotation.y += item.rotSpeedY;
          item.mesh.rotation.z += item.rotSpeedZ;
          item.mesh.position.y =
            item.initialY + Math.sin(elapsedTime * item.floatSpeed + item.floatOffset) * 0.45;
        }

        particles.rotation.y = elapsedTime * 0.015;
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    kickAnimateRef.current = () => {
      if (!disposed && !contextLost && !document.hidden && !pausedRef.current) {
        cancelAnimationFrame(animationFrameId);
        clearTimeout(animationFrameId);
        animate();
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !disposed && !contextLost && !pausedRef.current) {
        cancelAnimationFrame(animationFrameId);
        clearTimeout(animationFrameId);
        animate();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(animationFrameId);
      clearTimeout(animationFrameId);
    };

    const handleContextRestored = () => {
      contextLost = false;
      animate();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    animate();

    return () => {
      disposed = true;
      kickAnimateRef.current = null;
      cancelAnimationFrame(animationFrameId);
      clearTimeout(animationFrameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      resizeObserver.disconnect();
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none -z-10"
      aria-hidden="true"
    />
  );
};
