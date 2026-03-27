/**
 * physicsService.js
 * Manages the Matter.js physics world for Anti-Gravity Mode.
 * Exported as a singleton object so React components can invoke it.
 */
import Matter from 'matter-js';

const { Engine, Runner, Bodies, Body, Events, Mouse, MouseConstraint, World, Composite } = Matter;

let engine, runner, mouseConstraint, animFrame;
let physicsElements = []; // { body, domEl, clone }
let _isActive = false;
let _audioCtx  = null;

// Sound on collision
function playCollisionSound(depth = 1) {
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();
    osc.connect(gain);
    gain.connect(_audioCtx.destination);
    const freq = 180 + Math.min(depth * 28, 560);
    osc.frequency.setValueAtTime(freq, _audioCtx.currentTime);
    osc.type = 'sine';
    gain.gain.setValueAtTime(Math.min(depth * 0.035, 0.28), _audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, _audioCtx.currentTime + 0.18);
    osc.start();
    osc.stop(_audioCtx.currentTime + 0.18);
  } catch { /* silent */ }
}

function animate() {
  physicsElements.forEach(({ body, clone }) => {
    const { x, y } = body.position;
    const angle = body.angle;
    const w = clone.offsetWidth  || 200;
    const h = clone.offsetHeight || 80;
    clone.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${angle}rad)`;
  });
  animFrame = requestAnimationFrame(animate);
}

export const physicsService = {
  isActive() { return _isActive; },

  activate(emotion, gravityScale = 1) {
    if (_isActive) return;
    _isActive = true;

    const gravMap = { happy: 0.0005, neutral: 0.001, sad: 0.0018, anxious: 0.002, angry: 0.004 };
    const grav = (gravMap[emotion] || 0.001) * 1000 * gravityScale;

    const W = window.innerWidth;
    const H = window.innerHeight;

    engine = Engine.create();
    engine.gravity.y = grav;

    // Walls
    const wo = { isStatic: true, restitution: 0.55, friction: 0.2 };
    World.add(engine.world, [
      Bodies.rectangle(W / 2, H + 30,   W * 2, 60,   wo),
      Bodies.rectangle(-30,   H / 2, 60, H * 2, wo),
      Bodies.rectangle(W + 30, H / 2, 60, H * 2, wo),
    ]);

    // Physicalize target DOM elements
    const ids = ['app-header', 'msg-banner', 'emotion-card', 'stress-card', 'camera-card', 'control-card', 'history-card', 'app-footer'];
    physicsElements = ids.map((id) => {
      const domEl = document.getElementById(id);
      if (!domEl) return null;
      const rect = domEl.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;

      const body = Bodies.rectangle(cx, cy, rect.width, rect.height, {
        restitution: 0.5,
        friction:    0.12,
        frictionAir: 0.01,
        angle: (Math.random() - 0.5) * 0.12,
      });
      Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 5,
        y: emotion === 'angry' ? Math.random() * -10 : Math.random() * -3,
      });
      World.add(engine.world, body);

      const clone = domEl.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.add('ag-physics-clone');
      clone.style.width  = rect.width  + 'px';
      clone.style.height = 'auto';
      document.body.appendChild(clone);
      domEl.style.visibility = 'hidden';

      return { body, domEl, clone };
    }).filter(Boolean);

    // Mouse drag
    const canvas = document.createElement('canvas');
    canvas.id     = 'matter-mouse-canvas';
    canvas.style.cssText = 'position:fixed;inset:0;z-index:998;pointer-events:auto;';
    canvas.width  = W;
    canvas.height = H;
    document.body.appendChild(canvas);

    const mouse = Mouse.create(canvas);
    mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.18, render: { visible: false } },
    });
    World.add(engine.world, mouseConstraint);

    // Collision sounds
    Events.on(engine, 'collisionStart', (e) => {
      const depth = e.pairs[0]?.collision?.depth || 1;
      playCollisionSound(depth);
    });

    runner = Runner.create();
    Runner.run(runner, engine);
    animate();
  },

  deactivate() {
    if (!_isActive) return;
    _isActive = false;

    cancelAnimationFrame(animFrame);
    if (runner) Runner.stop(runner);
    if (engine) { World.clear(engine.world); Engine.clear(engine); }

    physicsElements.forEach(({ domEl, clone }) => {
      clone.remove();
      if (domEl) domEl.style.visibility = '';
    });
    physicsElements = [];

    document.getElementById('matter-mouse-canvas')?.remove();
  },

  updateGravity(emotion) {
    if (!_isActive || !engine) return;
    const gravMap = { happy: 0.0005, neutral: 0.001, sad: 0.0018, anxious: 0.002, angry: 0.004 };
    engine.gravity.y = (gravMap[emotion] || 0.001) * 1000;

    if (emotion === 'angry') {
      Composite.allBodies(engine.world).forEach((b) => {
        if (!b.isStatic) {
          Body.applyForce(b, b.position, {
            x: (Math.random() - 0.5) * 0.15,
            y: -Math.random() * 0.22,
          });
        }
      });
    }
  },
};
