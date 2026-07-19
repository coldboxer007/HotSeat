import { useEffect, useRef } from 'react';

export function ParticleField({ intensity = 1, subtle = false }: { intensity?: number; subtle?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 720;
    const count = reduced ? 55 : subtle ? (narrow ? 95 : 180) : narrow ? 260 : 620;
    const x = new Float32Array(count);
    const y = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const phase = new Float32Array(count);
    const radius = new Float32Array(count);
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let frame = 0;
    let raf = 0;

    const seed = () => {
      for (let i = 0; i < count; i += 1) {
        const angle = i * 2.399963 + Math.random() * 0.4;
        const distance = Math.sqrt(i / count) * Math.min(width, height) * 0.56;
        x[i] = width * 0.7 + Math.cos(angle) * distance;
        y[i] = height * 0.47 + Math.sin(angle) * distance * 0.72;
        vx[i] = 0;
        vy[i] = 0;
        phase[i] = Math.random() * Math.PI * 2;
        radius[i] = 0.45 + Math.random() * 1.35;
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };

    const draw = (time: number) => {
      frame += 1;
      context.clearRect(0, 0, width, height);
      const centerX = width * 0.72;
      const centerY = height * 0.46;
      const pulse = 1 + Math.sin(time * 0.0007) * 0.04;

      context.save();
      context.globalCompositeOperation = 'lighter';
      for (let i = 0; i < count; i += 1) {
        const dx = x[i] - centerX;
        const dy = y[i] - centerY;
        const distance = Math.max(30, Math.hypot(dx, dy));
        const orbit = 0.00006 * intensity;
        vx[i] += (-dy * orbit - dx * 0.000015) * pulse;
        vy[i] += (dx * orbit - dy * 0.000015) * pulse;
        vx[i] += Math.cos(time * 0.0005 + phase[i]) * 0.002;
        vy[i] += Math.sin(time * 0.00045 + phase[i]) * 0.002;

        if (pointer.active) {
          const pdx = x[i] - pointer.x;
          const pdy = y[i] - pointer.y;
          const pd = Math.hypot(pdx, pdy);
          if (pd < 120 && pd > 0) {
            const force = (1 - pd / 120) * 0.7;
            vx[i] += (pdx / pd) * force;
            vy[i] += (pdy / pd) * force;
          }
        }

        vx[i] *= 0.968;
        vy[i] *= 0.968;
        x[i] += vx[i];
        y[i] += vy[i];

        if (distance > Math.min(width, height) * 0.72 || x[i] < -40 || x[i] > width + 40 || y[i] < -40 || y[i] > height + 40) {
          const angle = i * 2.399963 + time * 0.00003;
          const resetDistance = Math.min(width, height) * (0.22 + (i % 90) / 180);
          x[i] = centerX + Math.cos(angle) * resetDistance;
          y[i] = centerY + Math.sin(angle) * resetDistance * 0.7;
          vx[i] *= 0.2;
          vy[i] *= 0.2;
        }

        const alpha = 0.16 + (Math.sin(time * 0.001 + phase[i]) + 1) * 0.13;
        context.fillStyle = i % 11 === 0 ? `rgba(170,255,226,${alpha + 0.18})` : `rgba(57,234,172,${alpha})`;
        context.beginPath();
        context.arc(x[i], y[i], radius[i], 0, Math.PI * 2);
        context.fill();
      }
      context.restore();

      context.save();
      context.translate(centerX, centerY);
      context.strokeStyle = 'rgba(71, 235, 176, .09)';
      context.lineWidth = 1;
      for (let ring = 0; ring < 4; ring += 1) {
        context.beginPath();
        context.ellipse(0, 0, 110 + ring * 73, 65 + ring * 42, -0.16, 0, Math.PI * 2);
        context.stroke();
      }
      context.restore();

      if (!reduced || frame < 2) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className={`particle-field ${subtle ? 'particle-field--subtle' : ''}`} aria-hidden="true" />;
}
