/** Header.jsx — App header with title, subtitle, status */
import React from 'react';

export default function Header({ cameraActive }) {
  return (
    <header id="app-header" className="glass-card px-8 py-6 flex flex-col items-center text-center gap-2">
      {/* Badge */}
      <div className="inline-block px-4 py-1 rounded-full text-xs font-semibold tracking-widest uppercase text-white"
           style={{ background: 'linear-gradient(135deg,#4f8ef7,#9b59f5)' }}>
        🧠 AI Powered
      </div>

      {/* Title */}
      <h1 className="text-2xl md:text-4xl font-extrabold grad-text-white leading-tight">
        AI-Based Emotion &amp; Stress Detection System
      </h1>

      {/* Subtitle */}
      <p className="text-gray-400 text-sm font-light">Real-Time Facial Expression Analysis</p>

      {/* Status pill */}
      <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs text-gray-500 mt-1"
           style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <span className={`status-dot ${cameraActive ? 'active' : ''}`} />
        <span>{cameraActive ? 'Camera Active' : 'Camera Off'}</span>
      </div>
    </header>
  );
}
