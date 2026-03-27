/** CameraFeed.jsx — Webcam video, face bounding box, scan line, controls */
import React, { useEffect } from 'react';

export default function CameraFeed({ videoRef, cameraActive, result, onToggle }) {
  // Size face box on video
  const box    = result?.box;
  const wPx    = 520; // approx display width — we scale dynamically
  const hPx    = 390;
  let faceStyle = {};

  if (box && cameraActive) {
    // We need the actual rendered video size; use a percentage approach
    faceStyle = {
      left:   `${(1 - (box.x + box.width) / 640) * 100}%`,
      top:    `${(box.y / 480) * 100}%`,
      width:  `${(box.width  / 640) * 100}%`,
      height: `${(box.height / 480) * 100}%`,
    };
  }

  return (
    <section id="camera-card" className="flex flex-col items-center gap-4">
      {/* Camera wrapper */}
      <div className="relative w-full max-w-xl rounded-3xl overflow-hidden border-2 transition-all duration-500"
           style={{
             background: '#050810',
             aspectRatio: '4/3',
             borderColor: cameraActive && result
               ? (result.emotion === 'angry' ? '#ff4757' : result.emotion === 'happy' ? '#ffe259' : '#4f8ef7')
               : 'rgba(255,255,255,0.12)',
             boxShadow: cameraActive && result
               ? `0 0 60px ${result.emotion === 'angry' ? '#ff475755' : '#4f8ef755'}, 0 8px 32px rgba(0,0,0,0.5)`
               : '0 8px 32px rgba(0,0,0,0.5)',
           }}>

        {/* Video element */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transition-opacity duration-300 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Placeholder overlay */}
        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600"
               style={{ background: 'radial-gradient(ellipse at center, #0a0e1a, #050810)' }}>
            <div className="text-5xl mb-3 opacity-40">📷</div>
            <p className="text-sm font-medium">Camera Not Active</p>
            <p className="text-xs mt-1 opacity-60">Click "Start Camera" to begin</p>
          </div>
        )}

        {/* Scan line */}
        {cameraActive && (
          <div className="scan-line active" />
        )}

        {/* Face bounding box */}
        {cameraActive && box && (
          <div className={`face-box visible`}
               style={{ ...faceStyle, borderColor: '#4f8ef7' }} />
        )}

        {/* Corner decorations */}
        {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos, i) => (
          <div key={i} className={`absolute ${pos} w-5 h-5 border-2 rounded-sm pointer-events-none`}
               style={{ borderColor: cameraActive ? '#4f8ef7' : 'rgba(255,255,255,0.15)' }} />
        ))}
      </div>

      {/* Toggle button */}
      <button
        id="toggle-camera-btn"
        onClick={onToggle}
        className={cameraActive ? 'btn-danger px-8 py-3.5 text-base' : 'btn-primary px-8 py-3.5 text-base'}
      >
        {cameraActive ? '⏹ Stop Camera' : '▶ Start Camera'}
      </button>
    </section>
  );
}
