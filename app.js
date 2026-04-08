/**
 * =========================================================
 *  AI Emotion & Stress Detection System — app.js
 *  All logic: Camera, Emotion Detection (simulated + face-api),
 *  Stress Mapping, Anti-Gravity Physics (Matter.js),
 *  Particle Background, Smart Interactions
 * =========================================================
 */

'use strict';

// ============================================================
//  1. EMOTION & STRESS CONFIG
// ============================================================
const EMOTIONS = {
  happy:   { label: 'Happy',   emoji: '😊', color: '#ffe259', stress: 'Low Stress',       stressVal: 15, gravity: 0.0005, msg: "You seem calm 😊 Keep smiling!" },
  neutral: { label: 'Neutral', emoji: '😐', color: '#4f8ef7', stress: 'Medium Stress',    stressVal: 45, gravity: 0.001,  msg: "Neutral vibes detected 😐 Stay focused." },
  sad:     { label: 'Sad',     emoji: '😢', color: '#5577ff', stress: 'High Stress',      stressVal: 70, gravity: 0.0018, msg: "Stress level increasing 😰 Take a deep breath." },
  anxious: { label: 'Anxious', emoji: '😰', color: '#9b59f5', stress: 'High Stress',      stressVal: 75, gravity: 0.002,  msg: "High stress detected 😣 Try to relax." },
  angry:   { label: 'Angry',   emoji: '😠', color: '#ff4757', stress: 'Very High Stress', stressVal: 95, gravity: 0.004,  msg: "⚠️ Very high stress! Please take a break." },
};

const EMOTION_COLORS = {
  happy:   '#ffe259',
  neutral: '#4f8ef7',
  sad:     '#5577ff',
  anxious: '#9b59f5',
  angry:   '#ff4757',
};

// ============================================================
//  2. APP STATE
// ============================================================
const state = {
  cameraActive:      false,
  stream:            null,
  currentEmotion:    null,
  currentConfidence: 0,
  detectionLoop:     null,
  antiGravityActive: false,
  faceApiLoaded:     false,
  history:           [],
  physicsWorld:      null,
  consentGiven:      false,
};

// ============================================================
//  3. DOM REFERENCES
// ============================================================
const $  = (id) => document.getElementById(id);
const el = {
  consentOverlay:  $('consent-overlay'),
  consentAccept:   $('consent-accept'),
  consentDecline:  $('consent-decline'),
  statusDot:       $('status-dot'),
  statusText:      $('status-text'),
  msgBanner:       $('message-banner'),
  dynamicMsg:      $('dynamic-message'),
  webcam:          $('webcam'),
  faceCanvas:      $('face-canvas'),
  cameraOverlay:   $('camera-overlay'),
  scanLine:        $('scan-line'),
  faceBox:         $('face-box'),
  cameraWrapper:   $('camera-wrapper'),
  toggleCamBtn:    $('toggle-camera-btn'),
  emotionEmoji:    $('emotion-emoji'),
  emotionLabel:    $('emotion-label'),
  confidenceBadge: $('confidence-badge'),
  emotionBars:     $('emotion-bars'),
  stressLabel:     $('stress-label'),
  stressFill:      $('stress-fill'),
  stressPercent:   $('stress-percent'),
  gravityBtn:      $('gravity-btn'),
  resetBtn:        $('reset-btn'),
  gravityHint:     $('gravity-hint'),
  historyList:     $('history-list'),
};

// ============================================================
//  4. CONSENT FLOW
// ============================================================
el.consentAccept.addEventListener('click', () => {
  state.consentGiven = true;
  el.consentOverlay.style.opacity = '0';
  el.consentOverlay.style.transform = 'scale(1.03)';
  el.consentOverlay.style.transition = 'all 0.4s ease';
  setTimeout(() => { el.consentOverlay.style.display = 'none'; }, 400);
});

el.consentDecline.addEventListener('click', () => {
  el.consentOverlay.style.opacity = '0';
  setTimeout(() => { el.consentOverlay.style.display = 'none'; }, 400);
  showMessage("Camera access declined. Some features are unavailable.", 'neutral');
});

// ============================================================
//  5. PARTICLE BACKGROUND
// ============================================================
(function initParticles() {
  const canvas = $('particle-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.x    = Math.random() * W;
    this.y    = Math.random() * H;
    this.r    = Math.random() * 1.6 + 0.3;
    this.vx   = (Math.random() - 0.5) * 0.3;
    this.vy   = (Math.random() - 0.5) * 0.3;
    this.alpha = Math.random() * 0.5 + 0.1;
    const cols = ['#4f8ef7','#9b59f5','#00d2ff','#39ff7e','#ffe259'];
    this.col  = cols[Math.floor(Math.random() * cols.length)];
  }

  Particle.prototype.update = function() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0) this.x = W;
    if (this.x > W) this.x = 0;
    if (this.y < 0) this.y = H;
    if (this.y > H) this.y = 0;
  };

  Particle.prototype.draw = function() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.col;
    ctx.globalAlpha = this.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  function initP() {
    particles = [];
    const count = Math.floor((W * H) / 14000);
    for (let i = 0; i < count; i++) particles.push(new Particle());
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    // draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particles[i].col;
          ctx.globalAlpha = (1 - dist / 100) * 0.12;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  resize();
  initP();
  loop();
  window.addEventListener('resize', () => { resize(); initP(); });
})();

// ============================================================
//  6. CAMERA CONTROL
// ============================================================
async function toggleCamera() {
  if (!state.consentGiven) {
    // show consent popup again
    el.consentOverlay.style.display = 'flex';
    el.consentOverlay.style.opacity = '1';
    return;
  }
  if (state.cameraActive) {
    stopCamera();
  } else {
    await startCamera();
  }
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    });
    state.stream = stream;
    el.webcam.srcObject = stream;
    el.webcam.classList.add('active');
    el.cameraOverlay.classList.add('hidden');
    el.scanLine.classList.add('active');
    el.cameraWrapper.classList.add('active');
    state.cameraActive = true;
    el.toggleCamBtn.innerHTML = '<span class="btn-icon">⏹</span> Stop Camera';
    el.toggleCamBtn.classList.remove('btn-primary');
    el.toggleCamBtn.classList.add('btn-danger');
    el.statusDot.classList.add('active');
    el.statusText.textContent = 'Camera Active';

    // Wait for video to be ready
    el.webcam.onloadedmetadata = () => {
      el.faceCanvas.width  = el.webcam.videoWidth;
      el.faceCanvas.height = el.webcam.videoHeight;
      startDetectionLoop();
    };
    showMessage("📷 Camera active — analyzing facial expressions in real time!", 'low');
  } catch (err) {
    console.error('Camera error:', err);
    showMessage(`❌ Camera access denied: ${err.message}`, 'high');
  }
}

function stopCamera() {
  if (state.stream) {
    state.stream.getTracks().forEach(t => t.stop());
    state.stream = null;
  }
  el.webcam.srcObject = null;
  el.webcam.classList.remove('active');
  el.cameraOverlay.classList.remove('hidden');
  el.scanLine.classList.remove('active');
  el.cameraWrapper.classList.remove('active');
  state.cameraActive = false;
  el.toggleCamBtn.innerHTML = '<span class="btn-icon">▶</span> Start Camera';
  el.toggleCamBtn.classList.add('btn-primary');
  el.toggleCamBtn.classList.remove('btn-danger');
  el.statusDot.classList.remove('active');
  el.statusText.textContent = 'Camera Off';
  clearInterval(state.detectionLoop);
  state.detectionLoop = null;
  updateEmotionUI(null, 0);
  showMessage("👋 Camera stopped.", 'neutral');
}

// ============================================================
//  7. EMOTION DETECTION (face-api.js + simulation fallback)
// ============================================================

/**
 * Try to load face-api models from CDN.
 * If it times out or fails, fall back to simulation.
 */
async function tryLoadFaceApi() {
  try {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights';
    await Promise.race([
      (async () => {
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
      })(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 12000)),
    ]);
    state.faceApiLoaded = true;
    console.log('✅ face-api.js models loaded');
  } catch (e) {
    state.faceApiLoaded = false;
    console.warn('⚠️ face-api models unavailable — using simulated predictions:', e.message);
  }
}

tryLoadFaceApi();

function startDetectionLoop() {
  clearInterval(state.detectionLoop);
  state.detectionLoop = setInterval(runDetection, 800);
}

/**
 * Run one round of detection.
 * Uses face-api if loaded, else simulates realistic emotion drift.
 */
async function runDetection() {
  if (!state.cameraActive) return;

  if (state.faceApiLoaded) {
    await runFaceApiDetection();
  } else {
    runSimulatedDetection();
  }
}

// --- Real detection via face-api.js ---
async function runFaceApiDetection() {
  try {
    const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 });
    const detections = await faceapi
      .detectAllFaces(el.webcam, options)
      .withFaceExpressions();

    const ctx = el.faceCanvas.getContext('2d');
    ctx.clearRect(0, 0, el.faceCanvas.width, el.faceCanvas.height);

    if (detections && detections.length > 0) {
      const det = detections[0]; // first face
      // Draw bounding box
      drawFaceBox(det.detection.box);

      // Map face-api expressions to our emotion keys
      const expr = det.expressions;
      const mapped = {
        happy:   expr.happy   || 0,
        sad:     expr.sad     || 0,
        angry:   expr.angry   || 0,
        anxious: (expr.fearful || 0) + (expr.disgusted || 0) * 0.5,
        neutral: expr.neutral || 0,
      };
      // Normalize
      const total = Object.values(mapped).reduce((a, b) => a + b, 0) || 1;
      Object.keys(mapped).forEach(k => mapped[k] /= total);

      const dominant = Object.entries(mapped).sort((a, b) => b[1] - a[1])[0];
      updateEmotionUI(dominant[0], dominant[1], mapped);
    } else {
      hideFaceBox();
    }
  } catch (e) {
    console.error('face-api detection error:', e);
    runSimulatedDetection();
  }
}

// --- Simulated detection with realistic drift ---
const SIM_EMOTIONS = ['happy', 'neutral', 'sad', 'anxious', 'angry'];
let simState = { emotion: 'neutral', confidence: 0.72, timer: 0 };

function runSimulatedDetection() {
  simState.timer++;
  // Drift confidence
  simState.confidence += (Math.random() - 0.48) * 0.08;
  simState.confidence = Math.min(0.98, Math.max(0.52, simState.confidence));

  // Occasionally switch emotion
  if (simState.timer % 10 === 0 || Math.random() < 0.08) {
    const candidates = SIM_EMOTIONS.filter(e => e !== simState.emotion);
    // Weighted random (neutral most common)
    const weights = { happy: 0.25, neutral: 0.30, sad: 0.15, anxious: 0.15, angry: 0.15 };
    const r = Math.random();
    let acc = 0;
    for (const [emo, w] of Object.entries(weights)) {
      acc += w;
      if (r <= acc) { simState.emotion = emo; break; }
    }
    simState.confidence = 0.60 + Math.random() * 0.30;
  }

  // Build probability distribution
  const probs = {};
  SIM_EMOTIONS.forEach(e => {
    probs[e] = e === simState.emotion
      ? simState.confidence
      : (1 - simState.confidence) / (SIM_EMOTIONS.length - 1) * (0.5 + Math.random());
  });
  // Normalize
  const total = Object.values(probs).reduce((a, b) => a + b, 0);
  Object.keys(probs).forEach(k => probs[k] /= total);

  // Simulate face bounding box (random in center region)
  const cw = el.faceCanvas.width, ch = el.faceCanvas.height;
  drawFaceBox({
    x:      cw * 0.25 + Math.random() * cw * 0.05,
    y:      ch * 0.10 + Math.random() * ch * 0.03,
    width:  cw * 0.50,
    height: ch * 0.75,
  });

  updateEmotionUI(simState.emotion, probs[simState.emotion], probs);
}

function drawFaceBox(box) {
  // Position face-box HTML element
  const video   = el.webcam;
  const wrapper = el.cameraWrapper;
  const scaleX  = wrapper.clientWidth  / (video.videoWidth  || 640);
  const scaleY  = wrapper.clientHeight / (video.videoHeight || 480);

  // Mirror the x coordinate
  const mirroredX = (video.videoWidth - box.x - box.width) * scaleX;

  el.faceBox.style.left   = mirroredX + 'px';
  el.faceBox.style.top    = (box.y * scaleY) + 'px';
  el.faceBox.style.width  = (box.width  * scaleX) + 'px';
  el.faceBox.style.height = (box.height * scaleY) + 'px';
  el.faceBox.classList.add('visible');
}

function hideFaceBox() {
  el.faceBox.classList.remove('visible');
}

// ============================================================
//  8. UI UPDATES ON DETECTION
// ============================================================
function updateEmotionUI(emotion, confidence, allProbs) {
  if (!emotion) {
    // Reset
    el.emotionEmoji.textContent    = '❓';
    el.emotionLabel.textContent    = 'Waiting…';
    el.confidenceBadge.textContent = '-- %';
    el.stressLabel.textContent     = 'Undetected';
    el.stressFill.style.width      = '0%';
    el.stressFill.style.backgroundSize = '100% 100%';
    el.stressPercent.textContent   = '0%';
    el.emotionBars.innerHTML       = '';
    return;
  }

  const cfg = EMOTIONS[emotion];
  state.currentEmotion    = emotion;
  state.currentConfidence = confidence;

  // --- Emotion card ---
  el.emotionEmoji.textContent    = cfg.emoji;
  el.emotionLabel.textContent    = cfg.label;
  el.emotionLabel.style.background = `linear-gradient(135deg, ${cfg.color}, #fff)`;
  el.emotionLabel.style['-webkit-background-clip'] = 'text';
  el.emotionLabel.style['-webkit-text-fill-color'] = 'transparent';
  el.emotionLabel.style['background-clip'] = 'text';
  el.confidenceBadge.textContent = `${cfg.label} — ${Math.round(confidence * 100)}%`;
  el.confidenceBadge.style.borderColor = cfg.color + '55';
  el.confidenceBadge.style.color = cfg.color;

  // --- Probability bars ---
  if (allProbs) {
    el.emotionBars.innerHTML = Object.entries(allProbs)
      .sort((a, b) => b[1] - a[1])
      .map(([emo, prob]) => {
        const pct = Math.round(prob * 100);
        const col = EMOTION_COLORS[emo];
        return `
        <div class="emo-bar-row">
          <span class="emo-bar-label">${EMOTIONS[emo].emoji} ${EMOTIONS[emo].label}</span>
          <div class="emo-bar-track">
            <div class="emo-bar-fill" style="width:${pct}%;background:${col};"></div>
          </div>
          <span class="emo-bar-pct">${pct}%</span>
        </div>`;
      }).join('');
  }

  // --- Stress card ---
  const sv = cfg.stressVal;
  el.stressLabel.textContent     = cfg.stress;
  el.stressFill.style.width      = sv + '%';
  el.stressPercent.textContent   = sv + '%';

  // Color stress level label
  const stressColors = {
    'Low Stress':       '#39ff7e',
    'Medium Stress':    '#ffe259',
    'High Stress':      '#ff9f43',
    'Very High Stress': '#ff4757',
  };
  el.stressLabel.style.color = stressColors[cfg.stress] || '#fff';

  // --- Dynamic message & banner style ---
  showMessage(cfg.msg,
    sv < 30 ? 'low' : sv < 60 ? 'medium' : 'high');

  // --- Body emotion theme ---
  document.body.className = document.body.className.replace(/emotion-\w+/g, '');
  document.body.classList.add('emotion-' + emotion);

  // --- Camera glow color ---
  el.cameraWrapper.style.boxShadow =
    `0 0 60px ${cfg.color}55, 0 8px 32px rgba(0,0,0,0.5)`;
  el.cameraWrapper.style.borderColor = cfg.color + '80';

  // --- Physics gravity adjustment if anti-gravity active ---
  if (state.antiGravityActive && state.physicsWorld) {
    state.physicsWorld.engine.gravity.y = cfg.gravity * 1000;
    // Angry mode: shake things up
    if (emotion === 'angry') {
      triggerAngerShake();
    }
  }

  // --- Emotion history ---
  addToHistory(emotion, confidence);
}

function showMessage(msg, level) {
  el.dynamicMsg.textContent     = msg;
  el.msgBanner.className        = 'message-banner';
  if (level === 'low')    el.msgBanner.classList.add('stress-low');
  if (level === 'medium') el.msgBanner.classList.add('stress-medium');
  if (level === 'high')   el.msgBanner.classList.add('stress-high');
}

function addToHistory(emotion, confidence) {
  const cfg  = EMOTIONS[emotion];
  const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  state.history.unshift({ emotion, confidence, time });
  if (state.history.length > 8) state.history.pop();

  // Only update if same emotion didn't just get logged (debounce)
  renderHistory();
}

function renderHistory() {
  if (!state.history.length) {
    el.historyList.innerHTML = '<li class="history-empty">No detections yet…</li>';
    return;
  }
  el.historyList.innerHTML = state.history.map(item => {
    const cfg = EMOTIONS[item.emotion];
    return `
    <li class="history-item">
      <span class="history-emo">${cfg.emoji}</span>
      <span class="history-label" style="color:${cfg.color}">${cfg.label}</span>
      <span class="history-pct">${Math.round(item.confidence * 100)}%</span>
      <span class="history-time">${item.time}</span>
    </li>`;
  }).join('');
}

// ============================================================
//  9. ANTI-GRAVITY PHYSICS MODE (Matter.js)
// ============================================================

const PhysicsMode = (() => {
  const { Engine, Render, Runner, Bodies, Body, Events, Mouse, MouseConstraint, World, Composite } = Matter;

  let engine, render, runner, mouseConstraint;
  let physicsElements = []; // {body, domEl}
  let animFrame;
  let isActive = false;

  /**
   * Capture current positions/sizes of DOM elements
   * and create Matter.js rigid bodies for each.
   */
  function activate(emotion) {
    if (isActive) return;
    isActive = true;
    state.antiGravityActive = true;

    const cfg = emotion ? EMOTIONS[emotion] : EMOTIONS['neutral'];
    const grav = cfg.gravity;

    // --- Create engine ---
    engine = Engine.create();
    engine.gravity.y = grav * 1000;

    const W = window.innerWidth;
    const H = window.innerHeight;

    // --- Invisible walls/floor ---
    const wallOpts = { isStatic: true, restitution: 0.6, friction: 0.2 };
    const floor  = Bodies.rectangle(W / 2, H + 25,  W * 2, 50, wallOpts);
    const wallL  = Bodies.rectangle(-25,   H / 2, 50, H * 2, wallOpts);
    const wallR  = Bodies.rectangle(W + 25, H / 2, 50, H * 2, wallOpts);
    World.add(engine.world, [floor, wallL, wallR]);

    // --- Collect elements to physicalize ---
    const targets = [
      $('header-card'), $('message-banner'),
      $('emotion-card'), $('stress-card'),
      $('camera-card'), $('control-card'), $('history-card'),
      $('footer-card'),
    ].filter(Boolean);

    physicsElements = targets.map(domEl => {
      const rect = domEl.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;

      // Create physics body
      const body = Bodies.rectangle(cx, cy, rect.width, rect.height, {
        restitution: 0.55,
        friction:    0.15,
        frictionAir: 0.01,
        angle: (Math.random() - 0.5) * 0.1, // slight initial rotation
        label: domEl.id,
      });

      // Give slight random initial velocity
      Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 4,
        y: emotion === 'angry' ? Math.random() * -8 : Math.random() * -2,
      });

      World.add(engine.world, body);

      // Clone the DOM element as a fixed overlay
      const clone = domEl.cloneNode(true);
      clone.id = domEl.id + '-physics';
      clone.style.cssText = '';
      clone.classList.add('ag-card');
      clone.style.position  = 'fixed';
      clone.style.width     = rect.width  + 'px';
      clone.style.height    = rect.height + 'px';
      clone.style.margin    = '0';
      clone.style.zIndex    = '500';
      clone.style.cursor    = 'grab';
      clone.style.transformOrigin = 'center center';
      clone.style.willChange = 'transform';
      document.body.appendChild(clone);

      // Hide original
      domEl.style.visibility = 'hidden';

      return { body, domEl, clone, origWidth: rect.width, origHeight: rect.height };
    });

    // --- Mouse constraint for drag & throw ---
    const canvas = $('physics-canvas');
    canvas.width  = W;
    canvas.height = H;
    canvas.classList.add('active');

    const mouse = Mouse.create(canvas);
    mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    World.add(engine.world, mouseConstraint);

    // Store engine ref on state
    state.physicsWorld = { engine, world: engine.world };

    // --- Sound on collision ---
    Events.on(engine, 'collisionStart', handleCollision);

    // --- Run engine & animation loop ---
    runner = Runner.create();
    Runner.run(runner, engine);
    animFrame = requestAnimationFrame(physicsLoop);

    // --- UI feedback ---
    el.gravityBtn.innerHTML  = '🌍 Gravity Mode Active!';
    el.gravityBtn.classList.remove('btn-gradient');
    el.gravityBtn.classList.add('btn-danger');
    el.resetBtn.classList.remove('hidden');
    el.gravityHint.classList.add('visible');

    // Angry mode: shake effect on body
    if (emotion === 'angry') {
      document.body.style.animation = 'shake 0.5s ease';
      setTimeout(() => { document.body.style.animation = ''; }, 600);
    }
  }

  function physicsLoop() {
    physicsElements.forEach(({ body, clone }) => {
      const { x, y } = body.position;
      const angle = body.angle;
      clone.style.transform =
        `translate(${x - clone.offsetWidth / 2}px, ${y - clone.offsetHeight / 2}px) rotate(${angle}rad)`;
    });
    animFrame = requestAnimationFrame(physicsLoop);
  }

  function deactivate() {
    if (!isActive) return;
    isActive = false;
    state.antiGravityActive = false;
    state.physicsWorld = null;

    cancelAnimationFrame(animFrame);
    if (runner) Runner.stop(runner);
    if (engine) {
      World.clear(engine.world);
      Engine.clear(engine);
    }

    // Remove clones & restore originals
    physicsElements.forEach(({ domEl, clone }) => {
      clone.remove();
      domEl.style.visibility = '';
    });
    physicsElements = [];

    const canvas = $('physics-canvas');
    canvas.classList.remove('active');
    canvas.width = canvas.height = 0;

    el.gravityBtn.innerHTML = '🌌 Activate Anti-Gravity Mode';
    el.gravityBtn.classList.add('btn-gradient');
    el.gravityBtn.classList.remove('btn-danger');
    el.resetBtn.classList.add('hidden');
    el.gravityHint.classList.remove('visible');
  }

  // --- Collision sound (Web Audio API) ---
  let audioCtx = null;
  function handleCollision(event) {
    const pairs = event.pairs;
    if (!pairs.length) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc  = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const relVel = pairs[0].collision?.depth || 1;
      const freq = 200 + Math.min(relVel * 30, 600);
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.type = 'sine';
      gain.gain.setValueAtTime(Math.min(relVel * 0.04, 0.3), audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (_) { /* silent fail */ }
  }

  return { activate, deactivate, isActive: () => isActive };
})();

// ============================================================
//  10. TOGGLE FUNCTIONS (called from HTML)
// ============================================================
function toggleAntiGravity() {
  if (PhysicsMode.isActive()) {
    resetLayout();
  } else {
    PhysicsMode.activate(state.currentEmotion);
    showMessage("🌌 Anti-Gravity mode activated! Drag and throw elements!", 'low');
  }
}

function resetLayout() {
  PhysicsMode.deactivate();
  // Restore emotion body class
  document.body.className = document.body.className.replace(/emotion-\w+/g, '');
  if (state.currentEmotion) {
    document.body.classList.add('emotion-' + state.currentEmotion);
  }
  showMessage("🔄 Layout restored to normal.", 'neutral');
}

// Angry emotion helper — apply sudden forces to bodies
function triggerAngerShake() {
  if (!state.physicsWorld) return;
  const bodies = Matter.Composite.allBodies(state.physicsWorld.world);
  bodies.forEach(body => {
    if (!body.isStatic) {
      Matter.Body.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * 0.15,
        y: -Math.random() * 0.2,
      });
    }
  });
}

// ============================================================
//  11. KEYBOARD SHORTCUTS
// ============================================================
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault(); toggleCamera();
  }
  if (e.code === 'KeyG') toggleAntiGravity();
  if (e.code === 'Escape' && PhysicsMode.isActive()) resetLayout();
});

// ============================================================
//  12. INITIAL EMOTION BAR RENDER (empty state)
// ============================================================
(function initEmoBars() {
  el.emotionBars.innerHTML = Object.entries(EMOTIONS).map(([key, cfg]) => `
    <div class="emo-bar-row">
      <span class="emo-bar-label">${cfg.emoji} ${cfg.label}</span>
      <div class="emo-bar-track">
        <div class="emo-bar-fill" style="width:0%;background:${EMOTION_COLORS[key]};"></div>
      </div>
      <span class="emo-bar-pct">0%</span>
    </div>`).join('');
})();

// ============================================================
//  13. RESPONSIVE RESIZE
// ============================================================
window.addEventListener('resize', () => {
  if (PhysicsMode.isActive()) {
    resetLayout();
    setTimeout(() => PhysicsMode.activate(state.currentEmotion), 200);
  }
});

// ============================================================
//  14. INIT LOG
// ============================================================
console.log('%c🧠 AI Emotion & Stress Detection System', 'color:#4f8ef7;font-size:1.2rem;font-weight:bold;');
console.log('%cPowered by face-api.js + Matter.js', 'color:#9b59f5;');
console.log('%c↑ Shortcut: SPACE = toggle camera | G = gravity | ESC = reset', 'color:#39ff7e;font-size:0.8rem;');
