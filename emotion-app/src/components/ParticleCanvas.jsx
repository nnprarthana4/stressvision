/** ParticleCanvas.jsx — Animated background particle canvas */
import React, { useRef } from 'react';
import { useParticles } from '../hooks/useParticles';

export default function ParticleCanvas() {
  const canvasRef = useRef(null);
  useParticles(canvasRef);
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
