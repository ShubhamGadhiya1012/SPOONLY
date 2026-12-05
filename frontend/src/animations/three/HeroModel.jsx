import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createStage } from './ThreeCanvas';
import { buildViewer, makeKit } from './models';

// 3D view of one product: drag to rotate, it also turns a little while you scroll the page.
export default function HeroModel({ kind = 'plate', color = 'blue', variant = '' }) {
  const mount = useRef(null);

  useEffect(() => {
    const el = mount.current;
    const mobile = window.innerWidth < 768;
    let stage;
    try {
      stage = createStage(el, { alpha: true, mobile, camZ: 8.2 });
    } catch (e) {
      return undefined;
    }
    const { R, S, cam, brand } = stage;
    const kit = makeKit(mobile);
    const pal = [brand.blue, brand.green, brand.orange, '#F5F4EF'];
    const hex = { blue: brand.blue, green: brand.green, orange: brand.orange, white: '#F5F4EF', kraft: '#AD7842' }[color] || brand.blue;
    const holder = new THREE.Group();
    holder.add(buildViewer(kind, kit, hex, pal, variant));
    S.add(holder);

    const fit = () => stage.fit(el.clientWidth || 400, el.clientHeight || 400);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    let drag = null;
    let spin = 0;
    let tilt = 0;
    const down = (e) => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture?.(e.pointerId); };
    const move = (e) => {
      if (!drag) return;
      spin += (e.clientX - drag.x) * 0.012;
      tilt = Math.max(-0.6, Math.min(0.6, tilt + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY };
    };
    const up = () => { drag = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (!drag) spin += 0.006;
      holder.rotation.y = spin + window.scrollY * 0.002;
      holder.rotation.x += (tilt - holder.rotation.x) * 0.08;
      holder.position.y = Math.sin(performance.now() / 900) * 0.08;
      R.render(S, cam);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      stage.dispose();
    };
  }, [kind, color, variant]);

  return (
    <div className="viewer" ref={mount} style={{ background: 'radial-gradient(circle at 50% 40%, var(--forest-2), var(--forest) 80%)', borderColor: 'transparent' }}>
      <span className="viewer-hint">Drag to rotate</span>
    </div>
  );
}