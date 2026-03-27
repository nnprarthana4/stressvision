/**
 * App.jsx — Root component
 * Orchestrates all modules: camera, emotion detection,
 * physics mode, history, and smart interactions.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';

// Components
import ConsentModal  from './components/ConsentModal';
import Header        from './components/Header';
import MessageBanner from './components/MessageBanner';
import EmotionCard   from './components/EmotionCard';
import StressCard    from './components/StressCard';
import CameraFeed    from './components/CameraFeed';
import ControlCard   from './components/ControlCard';
import HistoryCard   from './components/HistoryCard';
import Footer        from './components/Footer';
import ParticleCanvas from './components/ParticleCanvas';

// Hooks & services
import { useCamera }            from './hooks/useCamera';
import { useEmotionDetection }  from './hooks/useEmotionDetection';
import { physicsService }       from './services/physicsService';
import { EMOTIONS }             from './config/emotions';

const MAX_HISTORY = 8;

export default function App() {
  // ── Consent ─────────────────────────────────────────────
  const [consentGiven, setConsentGiven] = useState(false);
  const [showConsent,  setShowConsent]  = useState(true);

  // ── Camera ──────────────────────────────────────────────
  const { videoRef, cameraActive, toggleCamera, stopCamera, error: camError } = useCamera();

  // ── Emotion detection ────────────────────────────────────
  const { result } = useEmotionDetection(videoRef, cameraActive);

  // ── History log ─────────────────────────────────────────
  const [history, setHistory] = useState([]);
  const lastEmotionRef = useRef(null);

  // ── Physics ──────────────────────────────────────────────
  const [physicsActive, setPhysicsActive] = useState(false);

  // ── Message banner ───────────────────────────────────────
  const [message, setMessage]   = useState({ text: '👋 Welcome! Start the camera to begin detection.', level: 'neutral' });

  // ======================================================
  //  Consent handlers
  // ======================================================
  const handleAccept = () => {
    setConsentGiven(true);
    setShowConsent(false);
  };
  const handleDecline = () => {
    setShowConsent(false);
    setMessage({ text: 'Camera access declined. Some features are unavailable.', level: 'neutral' });
  };

  // ======================================================
  //  Camera toggle (requires consent)
  // ======================================================
  const handleToggleCamera = useCallback(async () => {
    if (!consentGiven) { setShowConsent(true); return; }
    await toggleCamera();
    if (!cameraActive) {
      setMessage({ text: '📷 Camera active — analyzing facial expressions in real time!', level: 'low' });
    } else {
      setMessage({ text: '👋 Camera stopped.', level: 'neutral' });
    }
  }, [consentGiven, cameraActive, toggleCamera]);

  // ======================================================
  //  React to emotion results
  // ======================================================
  useEffect(() => {
    if (!result) return;
    const cfg = EMOTIONS[result.emotion];

    // Update banner
    setMessage({ text: cfg.msg, level: cfg.msgLevel });

    // Update history (debounce: only log if emotion changed)
    if (result.emotion !== lastEmotionRef.current) {
      lastEmotionRef.current = result.emotion;
      const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setHistory((prev) => [{ emotion: result.emotion, confidence: result.confidence, time }, ...prev].slice(0, MAX_HISTORY));
    }

    // Update physics gravity if active
    if (physicsActive) {
      physicsService.updateGravity(result.emotion);
    }
  }, [result, physicsActive]);

  // ======================================================
  //  Camera error feedback
  // ======================================================
  useEffect(() => {
    if (camError) {
      setMessage({ text: `❌ Camera error: ${camError}`, level: 'high' });
    }
  }, [camError]);

  // ======================================================
  //  Anti-Gravity toggle
  // ======================================================
  const handleToggleGravity = useCallback(() => {
    if (physicsService.isActive()) {
      handleReset();
    } else {
      physicsService.activate(result?.emotion || 'neutral');
      setPhysicsActive(true);
      setMessage({ text: '🌌 Anti-Gravity mode activated! Drag & throw elements!', level: 'low' });
    }
  }, [result]);

  const handleReset = useCallback(() => {
    physicsService.deactivate();
    setPhysicsActive(false);
    setMessage({ text: '🔄 Layout restored to normal.', level: 'neutral' });
  }, []);

  // ======================================================
  //  Keyboard shortcuts
  // ======================================================
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'BUTTON') return;
      if (e.code === 'Space') { e.preventDefault(); handleToggleCamera(); }
      if (e.code === 'KeyG')  handleToggleGravity();
      if (e.code === 'Escape' && physicsService.isActive()) handleReset();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleToggleCamera, handleToggleGravity, handleReset]);

  // ======================================================
  //  Render
  // ======================================================
  return (
    <>
      {/* Animated particle background */}
      <ParticleCanvas />

      {/* Privacy consent modal */}
      {showConsent && <ConsentModal onAccept={handleAccept} onDecline={handleDecline} />}

      {/* Main app container */}
      <div className="relative z-[1] min-h-screen flex flex-col gap-4 p-4 max-w-[1580px] mx-auto">

        {/* Header */}
        <Header cameraActive={cameraActive} />

        {/* Dynamic message banner */}
        <MessageBanner message={message.text} level={message.level} />

        {/* 3-column grid */}
        <main className="grid gap-4 flex-1"
              style={{ gridTemplateColumns: 'minmax(0,280px) 1fr minmax(0,280px)' }}>

          {/* LEFT — Emotion + Stress */}
          <aside className="flex flex-col gap-4">
            <EmotionCard result={result} />
            <StressCard  result={result} />
          </aside>

          {/* CENTER — Camera */}
          <CameraFeed
            videoRef={videoRef}
            cameraActive={cameraActive}
            result={result}
            onToggle={handleToggleCamera}
          />

          {/* RIGHT — Controls + History */}
          <aside className="flex flex-col gap-4">
            <ControlCard
              physicsActive={physicsActive}
              onToggleGravity={handleToggleGravity}
              onReset={handleReset}
            />
            <HistoryCard history={history} />
          </aside>

        </main>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}
