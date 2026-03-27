/** Footer.jsx — App footer */
import React from 'react';

export default function Footer() {
  return (
    <footer id="app-footer"
            className="glass-card px-6 py-4 flex flex-wrap items-center justify-center gap-3 text-xs text-gray-600">
      <span>🛡️ No data is stored – Ethical AI System</span>
      <span className="opacity-40">·</span>
      <span>Powered by face-api.js &amp; Matter.js</span>
      <span className="opacity-40">·</span>
      <span>© 2025 AI Emotion Lab</span>
    </footer>
  );
}
