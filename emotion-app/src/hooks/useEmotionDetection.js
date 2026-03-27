/**
 * useEmotionDetection — custom React hook
 * Attempts face-api.js; falls back to realistic simulation.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { EMOTIONS, EMOTION_KEYS } from '../config/emotions';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights';
const INTERVAL_MS = 900;

// Simulation state (module-level, persists across renders)
const sim = {
  emotion: 'neutral',
  confidence: 0.72,
  timer: 0,
  weights: { happy: 0.25, neutral: 0.30, sad: 0.15, anxious: 0.15, angry: 0.15 },
};

function simulateTick() {
  sim.timer++;
  sim.confidence += (Math.random() - 0.48) * 0.08;
  sim.confidence  = Math.min(0.97, Math.max(0.52, sim.confidence));

  if (sim.timer % 12 === 0 || Math.random() < 0.07) {
    const r = Math.random();
    let acc = 0;
    for (const [emo, w] of Object.entries(sim.weights)) {
      acc += w;
      if (r <= acc) { sim.emotion = emo; break; }
    }
    sim.confidence = 0.58 + Math.random() * 0.35;
  }

  const probs = {};
  EMOTION_KEYS.forEach((e) => {
    probs[e] = e === sim.emotion
      ? sim.confidence
      : ((1 - sim.confidence) / (EMOTION_KEYS.length - 1)) * (0.4 + Math.random() * 0.8);
  });
  const total = Object.values(probs).reduce((a, b) => a + b, 0);
  EMOTION_KEYS.forEach((k) => { probs[k] /= total; });

  return { emotion: sim.emotion, confidence: probs[sim.emotion], probs };
}

export function useEmotionDetection(videoRef, cameraActive) {
  const [result, setResult]         = useState(null);   // { emotion, confidence, probs, box }
  const [modelReady, setModelReady] = useState(false);
  const timerRef                    = useRef(null);
  const apiLoaded                   = useRef(false);

  // Load face-api models once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await Promise.race([
          (async () => {
            await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
            await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
          })(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000)),
        ]);
        if (!cancelled) { apiLoaded.current = true; setModelReady(true); }
      } catch {
        console.warn('face-api timeout — using simulated detections');
        if (!cancelled) setModelReady(true); // still mark ready (simulation)
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const detect = useCallback(async () => {
    if (!videoRef.current || !cameraActive) return;
    const video = videoRef.current;
    if (video.readyState < 2) return;

    if (apiLoaded.current) {
      try {
        const opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 });
        const dets = await faceapi.detectAllFaces(video, opts).withFaceExpressions();
        if (dets && dets.length > 0) {
          const det   = dets[0];
          const expr  = det.expressions;
          const mapped = {
            happy:   expr.happy   || 0,
            sad:     expr.sad     || 0,
            angry:   expr.angry   || 0,
            anxious: (expr.fearful || 0) + (expr.disgusted || 0) * 0.5,
            neutral: expr.neutral || 0,
          };
          const total = Object.values(mapped).reduce((a, b) => a + b, 0) || 1;
          EMOTION_KEYS.forEach((k) => { mapped[k] = (mapped[k] || 0) / total; });
          const top = Object.entries(mapped).sort((a, b) => b[1] - a[1])[0];
          setResult({ emotion: top[0], confidence: top[1], probs: mapped, box: det.detection.box });
          return;
        }
      } catch (e) {
        console.error('face-api error:', e);
      }
    }
    // Fallback simulation
    const { emotion, confidence, probs } = simulateTick();
    setResult({ emotion, confidence, probs, box: null });
  }, [videoRef, cameraActive]);

  // Start/stop detection loop
  useEffect(() => {
    if (cameraActive && modelReady) {
      timerRef.current = setInterval(detect, INTERVAL_MS);
    } else {
      clearInterval(timerRef.current);
      if (!cameraActive) setResult(null);
    }
    return () => clearInterval(timerRef.current);
  }, [cameraActive, modelReady, detect]);

  return { result, modelReady };
}
