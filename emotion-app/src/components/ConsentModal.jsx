/** ConsentModal.jsx — Privacy consent popup */
import React from 'react';

export default function ConsentModal({ onAccept, onDecline }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-5 animate-fade-in"
         style={{ background: 'rgba(5,8,20,0.92)', backdropFilter: 'blur(12px)' }}>
      <div className="glass-card max-w-md w-full p-10 text-center animate-slide-up">

        {/* Icon */}
        <div className="text-5xl mb-4 animate-pulse-slow">🔒</div>

        {/* Title */}
        <h2 className="text-2xl font-bold grad-text mb-3">Privacy &amp; Camera Consent</h2>
        <p className="text-gray-400 text-sm mb-5 leading-relaxed">
          This application uses your <strong className="text-white">webcam</strong> to analyze
          facial expressions in real time.
        </p>

        {/* Consent list */}
        <ul className="flex flex-col gap-2 mb-5 text-left">
          {[
            '✅ All processing happens locally in your browser',
            '✅ No images or videos are uploaded or stored',
            '✅ No personal data is collected',
            '✅ Ethical AI System — privacy first',
          ].map((item) => (
            <li key={item} className="consent-item">{item}</li>
          ))}
        </ul>

        {/* Ethics badge */}
        <div className="inline-block px-5 py-2 rounded-full text-xs font-medium mb-6"
             style={{ background: 'rgba(57,255,126,0.1)', border: '1px solid rgba(57,255,126,0.3)', color: '#39ff7e' }}>
          🛡️ No data is stored – Ethical AI System
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-center">
          <button id="consent-accept-btn" className="btn-primary" onClick={onAccept}>
            I Agree – Start Camera
          </button>
          <button id="consent-decline-btn" className="btn-ghost" onClick={onDecline}>
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
