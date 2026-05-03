import React, { useEffect, useRef } from 'react';
export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    let particles: Particle[] = [];
    let trails: TrailParticle[] = [];
    let animationFrameId: number;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
    };
    class TrailParticle {
      x: number; y: number; life: number;
      constructor(x: number, y: number) {
        this.x = x; this.y = y; this.life = 1.0;
      }
      update() { this.life -= 0.02; }
      draw() {
        if (this.life <= 0) return;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, 2 * this.life, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(59, 130, 246, ${this.life * 0.3})`;
        ctx!.fill();
      }
    }
    class Particle {
      x: number; y: number; vx: number; vy: number; size: number; baseSize: number;
      constructor() {
        this.x = Math.random() * window.innerWidth;
        this.y = Math.random() * window.innerHeight;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.baseSize = Math.random() * 1.5 + 0.5;
        this.size = this.baseSize;
      }
      update() {
        const dx = mouseRef.current.x - this.x;
        const dy = mouseRef.current.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) / 150;
          this.vx -= dx * force * 0.01;
          this.vy -= dy * force * 0.01;
          this.size = this.baseSize * (1 + force * 2);
        } else {
          this.size = this.baseSize;
        }
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.99; // friction
        this.vy *= 0.99;
        if (this.x < 0 || this.x > window.innerWidth) this.vx *= -1;
        if (this.y < 0 || this.y > window.innerHeight) this.vy *= -1;
      }
      draw() {
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fillStyle = 'rgba(59, 130, 246, 0.5)';
        ctx!.fill();
      }
    }
    const init = () => {
      particles = Array.from({ length: 80 }, () => new Particle());
    };
    const animate = () => {
      // Background fill based on theme CSS variable would be ideal, but for perf we use a static dark
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      trails = trails.filter(t => t.life > 0);
      trails.forEach(t => { t.update(); t.draw(); });
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const mouseDx = mouseRef.current.x - (particles[i].x + particles[j].x) / 2;
            const mouseDy = mouseRef.current.y - (particles[i].y + particles[j].y) / 2;
            const mouseDist = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);
            // Lines glow more near mouse
            const alpha = (1 - dist / 120) * (mouseDist < 200 ? 0.4 : 0.1);
            if (alpha > 0.01) {
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, active: true };
      if (Math.random() > 0.7) trails.push(new TrailParticle(e.clientX, e.clientY));
    };
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    resize();
    init();
    animate();
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 -z-10 pointer-events-none" />;
}