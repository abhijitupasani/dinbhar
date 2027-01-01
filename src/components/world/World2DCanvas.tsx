import React, { useEffect, useRef } from 'react';
import type { TaskItem } from '../../types/dinbhar';

interface World2DCanvasProps {
  waterRatio: number;
  goalRatio: number;
  tasks: TaskItem[];
  previewBloom: boolean;
  reducedMotion: boolean;
}

export const World2DCanvas: React.FC<World2DCanvasProps> = ({
  waterRatio,
  goalRatio,
  tasks,
  previewBloom,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ waterRatio, goalRatio, tasks, previewBloom, reducedMotion });
  stateRef.current = { waterRatio, goalRatio, tasks, previewBloom, reducedMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let w = container.clientWidth;
    let h = container.clientHeight;
    const resize = () => {
      w = container.clientWidth;
      h = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { waterRatio: wr, goalRatio: gr, tasks: taskList, previewBloom: bloom, reducedMotion: rm } =
        stateRef.current;
      if (!rm) t += dt;

      const water = bloom ? 1 : wr;
      const goal = bloom ? 1 : gr;

      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#080716');
      sky.addColorStop(0.55, '#2b1554');
      sky.addColorStop(1, '#172554');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Mountains
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 24) {
        const y = h * 0.68 - Math.sin((x / w) * Math.PI * 2.2) * (h * 0.11);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.fillStyle = '#120e30';
      ctx.fill();

      // Lake
      const lakeY = h * (0.84 - water * 0.15);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
      ctx.fillRect(0, lakeY, w, h - lakeY);

      // Simple tree
      const tx = w * 0.25;
      ctx.strokeStyle = '#3b2640';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(tx, lakeY);
      ctx.lineTo(tx, lakeY - 64);
      ctx.stroke();

      if (goal > 0.08) {
        ctx.beginPath();
        ctx.arc(tx, lakeY - 72, 16 + goal * 26, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
        ctx.fill();
      }

      // Lanterns
      const list = bloom ? Array.from({ length: 8 }, (_, i) => ({ id: `${i}`, completed: true })) : taskList.slice(0, 12);
      list.forEach((item, i) => {
        const lx = w * (0.4 + (i / Math.max(1, list.length)) * 0.5);
        const ly = lakeY - 35 - (i % 3) * 26 + (rm ? 0 : Math.sin(t * 1.5 + i) * 4);
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.fillStyle = item.completed ? '#fde047' : 'rgba(148,163,184,0.4)';
        ctx.fill();
      });

      if (!rm && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
