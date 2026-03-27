/** ControlCard.jsx — Anti-Gravity controls and reset button */
import React from 'react';

export default function ControlCard({ physicsActive, onToggleGravity, onReset }) {
  return (
    <div id="control-card" className="glass-card p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
        <span className="text-xl">⚡</span>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Physics Mode</h3>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        Unleash chaos and watch all UI elements fall with real physics!
        Drag &amp; throw elements to interact.
      </p>

      {/* Gravity toggle */}
      <button
        id="gravity-btn"
        onClick={onToggleGravity}
        className={`w-full ${physicsActive ? 'btn-danger' : 'btn-purple'} justify-center`}
      >
        {physicsActive ? '🌍 Gravity Mode Active!' : '🌌 Activate Anti-Gravity Mode'}
      </button>

      {/* Reset */}
      {physicsActive && (
        <button id="reset-btn" onClick={onReset} className="w-full btn-ghost justify-center">
          🔄 Reset Layout
        </button>
      )}

      {/* Hint */}
      {physicsActive && (
        <p className="text-xs text-purple-400 text-center italic animate-fade-in">
          Drag &amp; throw elements after activation!
        </p>
      )}

      {/* Keyboard shortcuts */}
      <div className="mt-1 text-[0.65rem] text-gray-600 flex flex-col gap-0.5 border-t border-white/5 pt-3">
        <span><kbd className="px-1 py-0.5 rounded text-gray-500 border border-gray-700">Space</kbd> Toggle camera</span>
        <span><kbd className="px-1 py-0.5 rounded text-gray-500 border border-gray-700">G</kbd> Anti-Gravity</span>
        <span><kbd className="px-1 py-0.5 rounded text-gray-500 border border-gray-700">Esc</kbd> Reset layout</span>
      </div>
    </div>
  );
}
