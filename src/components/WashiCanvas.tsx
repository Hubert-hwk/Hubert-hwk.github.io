import { useEffect, useRef } from 'react';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isEffectiveDark(): boolean {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta ? meta.content : 'light dark';
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function drawWashi(canvas: HTMLCanvasElement | null) {
  if (!canvas || document.body.classList.contains('washi-off')) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const dark = isEffectiveDark();
  const rand = mulberry32(20261229);

  const speckCount = Math.floor((w * h) / 13500);
  for (let i = 0; i < speckCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.4 + rand() * 0.95;
    ctx.fillStyle = dark
      ? `rgba(218, 200, 168, ${(0.024 + rand() * 0.036).toFixed(3)})`
      : `rgba(148, 130, 100, ${(0.032 + rand() * 0.048).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const fiberCount = Math.min(125, Math.max(50, Math.floor((w * h) / 10800)));
  for (let i = 0; i < fiberCount; i++) {
    const x0 = rand() * w;
    const y0 = rand() * h;
    const len = 68 + rand() * 175;
    const angle = rand() * Math.PI * 2;
    const x3 = x0 + Math.cos(angle) * len;
    const y3 = y0 + Math.sin(angle) * len;
    const bend = (rand() - 0.5) * 34;
    const cx1 = x0 + (x3 - x0) * 0.36 - Math.sin(angle) * bend;
    const cy1 = y0 + (y3 - y0) * 0.36 + Math.cos(angle) * bend;
    const cx2 = x0 + (x3 - x0) * 0.72 + Math.sin(angle) * bend * 0.48;
    const cy2 = y0 + (y3 - y0) * 0.72 - Math.cos(angle) * bend * 0.48;

    ctx.strokeStyle = dark
      ? `rgba(232, 222, 198, ${(0.024 + rand() * 0.032).toFixed(3)})`
      : `rgba(182, 166, 140, ${(0.07 + rand() * 0.085).toFixed(3)})`;
    ctx.lineWidth = 0.45 + rand() * 0.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3);
    ctx.stroke();
  }

  const itemCount = Math.min(30, Math.max(14, Math.floor((w * h) / 42000)));
  for (let i = 0; i < itemCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rot = rand() * Math.PI * 2;
    const scale = 0.72 + rand() * 0.58;
    const kind = i % 3;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    if (kind === 0) {
      ctx.strokeStyle = dark ? 'rgba(214, 178, 98, 0.14)' : 'rgba(166, 130, 58, 0.22)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, 6.5);
      ctx.quadraticCurveTo(0.4, 9.5, 1.4, 12);
      ctx.stroke();

      ctx.fillStyle = dark ? 'rgba(214, 178, 98, 0.13)' : 'rgba(182, 148, 72, 0.20)';
      ctx.beginPath();
      ctx.moveTo(0, 6.5);
      ctx.quadraticCurveTo(-9.5, 0, -7.2, -5.8);
      ctx.quadraticCurveTo(-3.2, -8.5, -0.8, -5.2);
      ctx.lineTo(0, -2.5);
      ctx.lineTo(0.8, -5.2);
      ctx.quadraticCurveTo(3.2, -8.5, 7.2, -5.8);
      ctx.quadraticCurveTo(9.5, 0, 0, 6.5);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 1) {
      ctx.fillStyle = dark ? 'rgba(196, 118, 98, 0.12)' : 'rgba(184, 106, 84, 0.18)';
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const rad = p % 2 === 0 ? 7.0 : 2.9;
        const a = (p * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = dark ? 'rgba(220, 214, 200, 0.10)' : 'rgba(176, 168, 154, 0.19)';
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 2.35, 1.65, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = dark ? 'rgba(206, 163, 95, 0.22)' : 'rgba(155, 106, 0, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export default function WashiCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const redraw = () => drawWashi(ref.current);
    redraw();

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(redraw, 150);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('hwk:theme-change', redraw);
    window.addEventListener('hwk:washi-change', redraw);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hwk:theme-change', redraw);
      window.removeEventListener('hwk:washi-change', redraw);
    };
  }, []);

  return <canvas id="washi-canvas" ref={ref} aria-hidden="true" />;
}
