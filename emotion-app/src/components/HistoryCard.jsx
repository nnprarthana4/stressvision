/** HistoryCard.jsx — Recent emotion detections log */
import React from 'react';
import { EMOTIONS } from '../config/emotions';

export default function HistoryCard({ history }) {
  return (
    <div id="history-card" className="glass-card p-5 flex flex-col gap-3 flex-1">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
        <span className="text-xl">📈</span>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Recent Detections</h3>
      </div>

      {/* List */}
      <ul className="flex flex-col gap-1.5 max-h-52 overflow-y-auto custom-scroll">
        {history.length === 0 ? (
          <li className="text-gray-600 text-xs text-center py-5">No detections yet…</li>
        ) : (
          history.map((item, idx) => {
            const cfg = EMOTIONS[item.emotion];
            return (
              <li key={idx} className="history-item">
                <span className="text-base">{cfg.emoji}</span>
                <span className="flex-1 font-medium text-[0.78rem]" style={{ color: cfg.color }}>
                  {cfg.label}
                </span>
                <span className="text-gray-500 text-[0.7rem]">{Math.round(item.confidence * 100)}%</span>
                <span className="text-gray-600 text-[0.65rem]">{item.time}</span>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
