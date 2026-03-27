/** EmotionCard.jsx — Displays current emotion, emoji, confidence & probability bars */
import React from 'react';
import { EMOTIONS, EMOTION_KEYS } from '../config/emotions';

export default function EmotionCard({ result }) {
  const cfg = result ? EMOTIONS[result.emotion] : null;

  return (
    <div id="emotion-card" className="glass-card p-5 flex flex-col gap-4">
      {/* Card header */}
      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
        <span className="text-xl">😶</span>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Detected Emotion</h3>
      </div>

      {/* Main display */}
      <div className="text-center">
        <span className="block text-6xl mb-2 animate-float select-none">
          {cfg ? cfg.emoji : '❓'}
        </span>
        <div className="text-lg font-bold mb-2 transition-all duration-300"
             style={{ color: cfg ? cfg.color : '#9aa5c0' }}>
          {cfg ? cfg.label : 'Waiting…'}
        </div>
        <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold border transition-all"
             style={{
               background: cfg ? `${cfg.color}22` : 'rgba(255,255,255,0.05)',
               borderColor: cfg ? `${cfg.color}55` : 'rgba(255,255,255,0.1)',
               color: cfg ? cfg.color : '#5a6680',
             }}>
          {cfg ? `${cfg.label} — ${Math.round(result.confidence * 100)}%` : '-- %'}
        </div>
      </div>

      {/* Probability bars */}
      <div className="flex flex-col gap-2">
        {EMOTION_KEYS.map((key) => {
          const e   = EMOTIONS[key];
          const pct = result?.probs ? Math.round((result.probs[key] || 0) * 100) : 0;
          return (
            <div key={key} className="flex items-center gap-2 text-xs">
              <span className="w-16 text-gray-400 text-[0.7rem] truncate">{e.emoji} {e.label}</span>
              <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-full rounded-full transition-all duration-500"
                     style={{ width: `${pct}%`, background: e.color }} />
              </div>
              <span className="w-7 text-right text-gray-500 text-[0.68rem]">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
