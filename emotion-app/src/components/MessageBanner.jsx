/** MessageBanner.jsx — Dynamic emotion-based message strip */
import React from 'react';

const levelStyles = {
  low:    { bg: 'rgba(57,255,126,0.1)',  border: 'rgba(57,255,126,0.3)',  color: '#39ff7e' },
  medium: { bg: 'rgba(255,226,89,0.1)',  border: 'rgba(255,226,89,0.3)',  color: '#ffe259' },
  high:   { bg: 'rgba(255,71,87,0.12)',  border: 'rgba(255,71,87,0.35)', color: '#ff4757' },
  neutral:{ bg: 'rgba(79,142,247,0.1)',  border: 'rgba(79,142,247,0.25)',color: '#4f8ef7' },
};

export default function MessageBanner({ message, level = 'neutral' }) {
  const s = levelStyles[level] || levelStyles.neutral;
  return (
    <div id="msg-banner"
         className="rounded-xl px-6 py-3.5 flex items-center justify-center text-sm font-medium min-h-[50px] transition-all duration-300"
         style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
      <span>{message}</span>
    </div>
  );
}
