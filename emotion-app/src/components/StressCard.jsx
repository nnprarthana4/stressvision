/** StressCard.jsx — Stress level meter and indicator */
import React from 'react';
import { EMOTIONS, STRESS_COLORS } from '../config/emotions';

export default function StressCard({ result }) {
  const cfg = result ? EMOTIONS[result.emotion] : null;
  const sv  = cfg ? cfg.stressVal : 0;
  const stressColor = cfg ? (STRESS_COLORS[cfg.stress] || '#fff') : '#5a6680';

  return (
    <div id="stress-card" className="glass-card p-5 flex flex-col gap-4">
      {/* Card header */}
      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
        <span className="text-xl">📊</span>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Stress Level</h3>
      </div>

      {/* Stress label */}
      <div className="text-center">
        <div className="text-lg font-bold transition-all duration-300 mb-4"
             style={{ color: stressColor }}>
          {cfg ? cfg.stress : 'Undetected'}
        </div>

        {/* Meter track */}
        <div className="relative mb-1">
          <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
            <div className="stress-fill-bar transition-all duration-600" style={{ width: `${sv}%` }} />
          </div>
          {/* Labels */}
          <div className="flex justify-between text-[0.62rem] text-gray-600 mt-1.5">
            <span>Low</span><span>Mid</span><span>High</span><span>Very High</span>
          </div>
        </div>

        {/* Percentage */}
        <div className="text-4xl font-extrabold mt-3 transition-all duration-300"
             style={{
               background: 'linear-gradient(90deg,#39ff7e,#ffe259,#ff9f43,#ff4757)',
               WebkitBackgroundClip: 'text',
               WebkitTextFillColor: 'transparent',
             }}>
          {sv}%
        </div>
      </div>
    </div>
  );
}
