let x = innerWidth / 2, y = innerHeight / 2;
addEventListener('pointerdown', (e) => { x = e.clientX; y = e.clientY; }, true);
let busy = false;
export async function wipe(kind: 'circle' | 'split' | 'bars', run: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return run();
  if (busy) return run();
  busy = true;
  const n = kind === 'circle' ? 1 : kind === 'split' ? 2 : 5;
  const parts = Array.from({ length: n }, (_, i) => {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;z-index:300;background:${i % 2 ? '#0d4a80' : '#062a42'};` +
      (kind === 'circle' ? 'inset:0' : kind === 'split' ? `left:0;right:0;height:50.5%;top:${i * 50}%` : `top:0;bottom:0;left:${i * 20}%;width:20.3%;transform-origin:top`);
    document.body.appendChild(d);
    const from = kind === 'circle' ? { clipPath: `circle(0px at ${x}px ${y}px)` } : kind === 'split' ? { transform: `translateX(${i ? 100 : -100}%)` } : { transform: 'scaleY(0)' };
    const to = kind === 'circle' ? { clipPath: `circle(150% at ${x}px ${y}px)` } : { transform: 'none' };
    const opt: KeyframeAnimationOptions = { duration: 650, delay: kind === 'bars' ? i * 60 : 0, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both' };
    return { d, from, to, opt, a: d.animate([from, to], opt) };
  });
  await Promise.all(parts.map((p) => p.a.finished));
  run();
  await new Promise((r) => setTimeout(r, 250));
  await Promise.all(parts.map((p) => p.d.animate([p.to, kind === 'circle' ? { ...p.to, opacity: 0 } : p.from], p.opt).finished));
  parts.forEach((p) => p.d.remove());
  busy = false;
}
