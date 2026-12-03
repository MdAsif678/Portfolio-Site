import { useEffect, useRef } from 'react';
import { experienceRefs } from '@/state/experienceRefs';

// A thin foreground stream passes in front of the lensed disk. Scroll pulls
// these orbits inward. The disk behind them is NASA's rendered simulation.
export function InfallDust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext('2d');
    if (!ctx) return;
    const particles = Array.from({ length: 160 }, (_, i) => ({
      radius: Math.sqrt((i + 1) / 160) * 1.12,
      angle: i * 2.39996323,
      tilt: Math.sin(i * 3.16) * 0.24,
      light: 0.12 + 0.50 * ((i * 47) % 103) / 103,
    }));
    let frame = 0;
    let w = 0, h = 0;
    function resize() {
      w = element.clientWidth; h = element.clientHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      element.width = Math.round(w * dpr); element.height = Math.round(h * dpr);
      ctx!.setTransform(dpr,0,0,dpr,0,0);
    }
    function draw(time: number) {
      const pull = experienceRefs.corePull;
      ctx!.clearRect(0,0,w,h);
      const extent = Math.max(w,h) * 0.63;
      for (const p of particles) {
        const radius = p.radius * Math.pow(1 - pull,1.8);
        const angle = p.angle + time * 0.000025 + pull * (1.5 + 1.3 / (p.radius + 0.4));
        if (radius < 0.073) continue;
        const x = w * 0.5 + extent * radius * Math.cos(angle);
        const y = h * 0.5 + extent * radius * Math.sin(angle) * (0.48 + p.tilt);
        ctx!.strokeStyle = 'rgba(216,202,181,' + p.light * (0.32 + pull * 0.68) + ')';
        ctx!.lineWidth = 1;
        ctx!.beginPath(); ctx!.moveTo(x,y);
        ctx!.lineTo(x - Math.sin(angle) * (0.8 + 13 * pull),y + Math.cos(angle) * (0.5 + 5 * pull)); ctx!.stroke();
      }
      frame = requestAnimationFrame(draw);
    }
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element); resize(); sync();
    document.addEventListener('visibilitychange', sync);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);
  return <canvas className="infall-dust" ref={canvas} aria-hidden="true" />;
}
