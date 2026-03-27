/**
 * useParticles — draws an animated background particle field on a canvas.
 */
import { useEffect, useRef } from 'react';

const COLS = ['#4f8ef7', '#9b59f5', '#00d2ff', '#39ff7e', '#ffe259'];

export function useParticles(canvasRef) {
  const frameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x     = Math.random() * W;
        this.y     = Math.random() * H;
        this.r     = Math.random() * 1.6 + 0.3;
        this.vx    = (Math.random() - 0.5) * 0.35;
        this.vy    = (Math.random() - 0.5) * 0.35;
        this.alpha = Math.random() * 0.45 + 0.1;
        this.col   = COLS[Math.floor(Math.random() * COLS.length)];
      }
      update() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0) this.x = W;
        if (this.x > W) this.x = 0;
        if (this.y < 0) this.y = H;
        if (this.y > H) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.col;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      particles = Array.from({ length: Math.floor((W * H) / 14000) }, () => new Particle());
    }

    function loop() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x;
          const dy   = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = particles[i].col;
            ctx.globalAlpha = (1 - dist / 100) * 0.12;
            ctx.lineWidth   = 0.8;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
      particles.forEach((p) => { p.update(); p.draw(); });
      frameRef.current = requestAnimationFrame(loop);
    }

    resize();
    loop();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef]);
}
