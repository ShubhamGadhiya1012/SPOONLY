import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../smooth-scroll/LenisScroll';
import { isLoaderDone, onLoaderDone, holdLoader } from '../../components/loader/loaderState';
import { makeKit, PULP_WHITE, KRAFT, LOGO_GREEN } from './models';

gsap.registerPlugin(ScrollTrigger);

// Scroll position (in screens) where each scene is "centred".
// 0 hero · 1 about · 2 plates · 3 cutlery · 4 bowls · 5 cups · 6 why.  END = scroll length of the story.
const ST = [0, 1.4, 2.8, 4.2, 5.6, 7, 8.4];
const END = 10;
const NAMES = ['hero', 'about', 'plates', 'cutlery', 'bowls', 'cups', 'why'];
const PI = Math.PI;

// The home page 3D scroll story (same design as SPOONLY_Smart_Way_to_Eat.html).
//  scenes   = 7 items [hero, about, plates, cutlery, bowls, cups, why] -> { title, text, color?, slug?, items? }
//  children = everything after the story (products, contact ...). It slides in over the last screen.
export default function Scene3D({ scenes, words, heroCta, viewAllText, onExplore, onContact, onCategory, children }) {
  const root = useRef(null);
  const mount = useRef(null);
  const story = useRef(null);
  const bg = useRef(null);
  const after = useRef(null);
  const jumpRef = useRef(null);
  const [mode, setMode] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'static' : 'anim'));
  // the scene is built straight away, on the first render, so the plate is already there behind the
  // loading screen (the loader holds its logo intro until this build is over, then stays up until it is ready)
  useEffect(() => {
    const release = holdLoader();
    const rootEl = root.current;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer:fine)').matches;
    const MQ = window.matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
    const mob = Math.min(window.innerWidth, window.innerHeight) < 700 || window.matchMedia('(pointer:coarse)').matches;
    const S = mob ? 48 : 112;

    // ---------- colours come from Admin -> Theme & Fonts (CSS variables) ----------
    const cs = getComputedStyle(document.documentElement);
    const col = (n, d) => cs.getPropertyValue(n).trim() || d;
    const brand = [col('--blue', '#17A8CE'), col('--green', '#9BBA33'), col('--orange', '#F28B30')];
    // dark stage (the same deep green as the product photos) so the white pulp products stand out
    const forest = new THREE.Color(col('--forest', '#0F3D24'));
    const hexOf = (c) => `#${c.getHexString()}`;
    const STAGE = [hexOf(forest), hexOf(forest.clone().lerp(new THREE.Color('#0A3A4A'), 0.4)), hexOf(forest.clone().lerp(new THREE.Color('#2A4A12'), 0.4)), hexOf(forest.clone().multiplyScalar(0.8))];
    const white = new THREE.Color(1, 1, 1);
    const tint = (h, a) => `#${new THREE.Color(h).lerp(white, a).getHexString()}`;
    const plastic = (h) => new THREE.Color(h).offsetHSL(0, 0.04, -0.05);

    // ---------- renderer (a fresh canvas each time, safe for React StrictMode) ----------
    const canvas = document.createElement('canvas');
    canvas.className = 'hs-gl';
    canvas.setAttribute('aria-hidden', 'true');
    mount.current.appendChild(canvas);
    let R;
    try {
      R = new THREE.WebGLRenderer({ canvas, antialias: !mob, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      canvas.remove();
      setMode('static');
      release();
      return undefined;
    }
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.75 : 2));
    R.outputEncoding = THREE.sRGBEncoding;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1;
    R.shadowMap.enabled = !mob;
    R.shadowMap.type = THREE.PCFSoftShadowMap;

    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 90);

    // ---------- photo-studio reflection environment ----------
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x5c6a75, side: THREE.BackSide })));
    const pl = (k, p, w, h, col) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col || 0xffffff).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      es.add(m);
    };
    pl(4.2, [0, 15, 0], 8, 8); pl(3, [-14, 3, 4], 2.5, 12, 0xeaf4ff); pl(3, [14, 3, 4], 2.5, 12, 0xfff1e0);
    pl(1.3, [0, 4, 15], 14, 7); pl(2.4, [0, 3, -14], 10, 3); pl(0.7, [0, -12, 0], 22, 22, 0xf2f6f8);
    const pmrem = new THREE.PMREMGenerator(R);
    sc.environment = pmrem.fromScene(es, 0.025).texture;

    const key = new THREE.DirectionalLight(0xfff4e6, 1.15);
    key.castShadow = !mob;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.025; // no striped self-shadow on the curved well walls
    const rim = new THREE.DirectionalLight(0xdff2ff, 0.7);
    rim.position.set(-6, 4, -7);
    sc.add(key, key.target, rim, rim.target, new THREE.HemisphereLight(0xffffff, 0xbfd6e2, 0.22));

    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.16 }));
    gnd.rotation.x = -PI / 2;
    gnd.receiveShadow = true;
    sc.add(gnd);

    // soft contact shadow (grounds the products on phones where real shadows are off)
    const bc = document.createElement('canvas');
    bc.width = 128; bc.height = 128;
    {
      const x = bc.getContext('2d');
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(18,34,46,.5)'); g.addColorStop(0.45, 'rgba(18,34,46,.22)'); g.addColorStop(1, 'rgba(18,34,46,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    }
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false, opacity: mob ? 0.6 : 0.38, toneMapped: false })
    );
    blob.rotation.x = -PI / 2;
    blob.renderOrder = -1;
    sc.add(blob);

    // ---------- glossy brand plastics ----------
    const M = (c, r = 0.48, m = 0, x = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r, metalness: m, clearcoat: 0.25, clearcoatRoughness: 0.35, reflectivity: 0.4, envMapIntensity: 1, side: THREE.DoubleSide }, x));
    // real product colours: ivory pulp/paper, kraft brown (ripple cups), then the brand colours
    //  C[0] ivory  C[1] kraft  C[2] brand green  C[3] brand blue  C[4] brand orange
    const C = [M(new THREE.Color(PULP_WHITE), 0.62, 0, { clearcoat: 0.1 }), M(new THREE.Color('#9A6731'), 0.72, 0, { clearcoat: 0.04, envMapIntensity: 0.55 }), M(plastic(brand[1])), M(plastic(brand[0])), M(plastic(brand[2]))];
    const kit = makeKit(mob);
    const glM = new THREE.MeshPhysicalMaterial({ color: 0xeaf6fb, roughness: 0.03, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.9, clearcoat: 1, clearcoatRoughness: 0.02 });
    const L = (p, m) => new THREE.Mesh(new THREE.LatheGeometry(p.map((a) => new THREE.Vector2(a[0], a[1])), S), m);
    const wrap = (o, h) => { const g = new THREE.Group(); o.position.y = -h / 2; g.add(o); g.rotation.order = 'YXZ'; return g; };

    // product-style vessel: foot ring, tapered wall with rib bands, rolled bead rim, thick inner floor
    const vessel = (m, h, r0, r1, t, pw, n, bd, fl) => {
      const o = [[0, fl * 0.5], [r0 - 0.1, fl * 0.5], [r0 - 0.08, 0], [r0 - 0.01, 0], [r0, 0.02]];
      const i = [];
      const rr = (u) => r0 + (r1 - r0) * Math.pow(u, pw);
      for (let k = 1; k <= n; k++) {
        const u = k / n;
        let g = 0;
        bd.forEach((a) => { g += a[1] * Math.exp(-Math.pow((u - a[0]) / 0.022, 2)); });
        o.push([rr(u) + g, 0.02 + u * (h - 0.02)]);
      }
      for (let k = n; k >= 1; k--) { const u = k / n; i.push([rr(u) - t, fl + u * (h - fl)]); }
      const e = rr(1);
      return wrap(L([...o, [e + 0.035, h + 0.005], [e + 0.045, h + 0.03], [e + 0.012, h + 0.047], [e - 0.015, h + 0.026], ...i, [0, fl]], m), h + 0.045);
    };
    const bowl = (m, food) => wrap(kit.bowl(m, food), 0.65); // food = hex colour of what is in the bowl
    const glass = () => vessel(glM, 1.15, 0.3, 0.46, 0.025, 1, 14, [[0.3, 0.012]], 0.2);
    // plates, cups and cutlery come from models.js (shapes follow the product photos)
    const flat = (o) => { const g = new THREE.Group(); g.add(o); g.rotation.order = 'YXZ'; return g; };
    const cup = (m) => wrap(kit.cup(m), 1.2);
    const ripple = (m) => wrap(kit.ripple(m), 1.2);
    const double = () => wrap(kit.double(null, LOGO_GREEN), 1.2);
    // real 3D pulp plates (no food): proper compartment ridges, paper-fibre surface, soft shadows
    const photoPlate = (v) => wrap(kit.compartment(kit.platePulp(), v), 0.34);
    const spoon = (m) => flat(kit.spoon(m));
    const fork = (m) => flat(kit.fork(m));
    const knife = (m) => flat(kit.knife(m));
    const ice = (m) => flat(kit.iceSpoon(m));
    const dona = (m) => wrap(kit.dona(m), 0.62);
    const port0 = MQ.matches; // portrait / phone layout: products closer together so nothing is cut off
    const grp = (y, s) => { const g = new THREE.Group(); g.position.y = y; g.scale.setScalar(s); sc.add(g); return g; };
    const put = (g, o, p, s, r) => { o.position.set(...p); o.scale.setScalar(s); if (r) o.rotation.set(...r); g.add(o); return o; };

    const P1 = grp(0, 1);
    const pp = [photoPlate('round4'), photoPlate('round4'), photoPlate('round4')].map((o, i) => put(P1, o, [0, (i - 1) * 0.075, 0], 1.35, [0, 0, 0])); // nested tightly, like a real stack of pulp plates
    // the plain round plates of the catalogue (12, 9 and 6 inch) line up in front of the stack in the plates scene
    const PR = grp(0, 1);
    // 12, 9 and 6 inch in their real proportion (302 / 225 / 150 mm), spaced so they never overlap;
    // tilted ~55 deg (not face-on) so the well, the wall and the rim ring read as depth. Phones: the whole row is smaller.
    const PRS = [[-1.75, 0.58], [0, 0.43], [1.4, 0.29]]; // x, size
    const PRK = port0 ? 0.62 : 1;
    const PR_TILT = 0.95;
    const pr = PRS.map(([x, k]) => put(PR, wrap(kit.roundPlate(), 0.25), [x * PRK, -6, 1.3], 0.001, [PR_TILT, 0, 0]));
    P1.rotation.x = 0.85; // tilted well towards the viewer so the compartments of the plates are clearly visible
    const P2 = grp(-14, 0.75);
    // the real range: spoon, fork, knife (158 mm) and the ice-cream spoon (95 mm)
    const CUT = [spoon, fork, knife, ice];
    const cl = CUT.map((f, k) => put(P2, f(C[0]), [Math.cos(k * 1.7) * 9, Math.sin(k * 2.3) * 6, -4], 1.5, [k * 2.1, k * 3.3, k * 1.2]));
    const P3 = grp(-28, 0.75);
    // 12 oz at the back, 8 oz and 6 oz in front, each with food, tilted a little so the inside is visible
    // 12 oz at the back, 8 oz left, 6 oz right, dona square bowl in front (sizes in real proportion)
    const xs = port0 ? 0.72 : 1;
    const BW = [[-0.9 * xs, 0.55, -1.2, 1.05], [-2.0 * xs, -0.75, 1.0, 0.96], [1.25 * xs, 0.45, -1.0, 0.83], [0.55 * xs, -0.95, 1.45, 0.95]];
    const bw = BW.map((b, i) => put(P3, i === 3 ? dona(C[0]) : bowl(C[0]), [b[0], b[1] + 9, b[2]], b[3], [0.55, i * 2.2, 0]));
    const P4 = grp(-42, 0.75);
    const cu = [ripple(C[1]), double(), cup(C[0]), ripple(C[1]), cup(C[0])].map((o, i) => put(P4, o, [0, i * 0.3 - 0.6, 0], 1.4));
    // the cup in the middle carries your own logo (the same logo as the navbar)
    const logoUrl = (document.querySelector('.sx-logo img') || {}).src || `${import.meta.env.BASE_URL}logo.png`;
    const g4 = put(P4, wrap(kit.double(null, '#FFFFFF', logoUrl), 1.2), [2.6, 0, 0], 1.4);
    P4.rotation.x = 0.25;
    const P5 = grp(-56, 0.75);
    // a real restaurant table: round dark-walnut top, a woven rattan charger under the thali
    const table = kit.woodTable(3.9, 0.2);
    P5.add(table);
    const chg = kit.charger(1.8);
    chg.position.set(0, chg.position.y, 0.3);
    P5.add(chg);
    // the full table: thali in the 4CP plate, dal in the bowl, chai in the ripple cup, biryani in the clamshell,
    // cutlery on a tissue. Everything drops onto the table one after the other.
    const thali = kit.compartment(kit.platePulp(), 'round4'); kit.fillThali(thali);
    const dalM = kit.liquidMat(kit.liquidTex('dalbowl', '#D69A1A', '#F3C64A', [['#4A2408', 80, 1.1], ['#2E7D1F', 40, 1.6], ['#A3290C', 30, 1.0]]));
    const S5 = [
      // [object, x, y, z, scale, rotY, lay]   lay = cutlery lying on the table (rotation set below)
      [wrap(thali, 0.34), 0, 0.2, 0.3, 1.05, 0], // sits on the charger
      [bowl(C[0], dalM), -1.15, 0.2, -1.95, 0.62, 0],
      [wrap(kit.ripple(C[1], '#B9814E'), 1.2), -2.4, 0.48, -0.55, 0.8, 0.4],
      [kit.clamshell(C[0], true), 1.5, 0, -1.6, 0.72, -0.35],
      [kit.tissue(1.25), 2.5, 0, 0.55, 1, 0.18],
      [spoon(C[0]), -2.45, 0.03, 0.85, 1.05, 0, 'face-down'], // the round back of the bowl shows
      [fork(C[0]), 2.32, 0.06, 0.6, 1.0, 0, 'face-up'],
      [knife(C[0]), 2.7, 0.06, 0.55, 1.0, 0, 'face-up'],
      [kit.waterGlass(), 0.25, 0, -2.75, 0.95, 0], // a glass of water, as on any restaurant table
    ];
    const s5 = S5.map(([o, x, y, z, k, ry, lay]) => {
      put(P5, o, [x, y + 4.5, z], k);
      if (lay) o.rotation.set(lay === 'face-down' ? PI / 2 : -PI / 2, 0, ry + (lay === 'face-down' ? -0.12 : 0.05)); else o.rotation.y = ry;
      return o;
    });
    const clamLid = S5[3][0].userData.lid; const LID_OPEN = clamLid.rotation.x; clamLid.rotation.x = 0; // closed until it lands
    // see-through things (glass, water, the soft contact shadow) cast no shadow: a solid dark disc would look wrong
    sc.traverse((o) => { if (o.isMesh && o.material !== glM && !(o.material && o.material.transparent)) o.castShadow = o.receiveShadow = true; });
    table.traverse((o) => { o.castShadow = false; });
    const GROUPS = [P1, PR, P2, P3, P4, P5];

    // ---------- camera + sizing (stable on phones: ignores address-bar height jumps) ----------
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:100lvh;visibility:hidden;pointer-events:none';
    rootEl.appendChild(probe);
    const SH = () => Math.max(probe.offsetHeight || 0, window.innerHeight);
    const cr = { x: 0, y: 1.2, z: 8.6, tx: 0, ty: 0, tz: 0 };
    const ms = { x: 0, y: 0 };
    let K = 1; let W = 0; let H = 0; let active = true;
    let alive = true;
    // while the loader is up the plate is shown as one still frame (drawn below): no per-frame rendering,
    // so the logo animation on top stays smooth. Live rendering starts as the loader leaves.
    let live = isLoaderDone();
    const unLive = onLoaderDone(() => { live = true; });

    const draw = () => {
      const tt = performance.now() / 1000;
      key.position.set(4 + Math.sin(tt * 0.45) * 2.4, cr.ty + 11, 6 + Math.cos(tt * 0.35) * 1.2); key.target.position.set(0, cr.ty, 0); // slow moving light: the ridges come alive
      P1.position.y = Math.sin(tt * 1.1) * 0.07; P1.rotation.x = 0.85 + ms.y * 0.07; P1.rotation.z = Math.sin(tt * 0.6) * 0.025 + ms.x * 0.05;
      rim.position.set(-6, cr.ty + 4, -7); rim.target.position.set(0, cr.ty, 0);
      gnd.position.y = cr.ty - 1.75; blob.position.set(0, cr.ty - 1.72, 0); // below the tilted plate edge, so the ground never cuts through it
      cam.position.set(cr.tx + (cr.x - cr.tx) * K + ms.x * 0.4, cr.ty + (cr.y - cr.ty) * K - ms.y * 0.25, cr.tz + (cr.z - cr.tz) * K);
      cam.lookAt(cr.tx, cr.ty, cr.tz);
      GROUPS.forEach((g) => { g.visible = Math.abs(cr.ty - g.position.y) < 9.5; });
      R.render(sc, cam);
    };
    const rs = (force) => {
      const w = window.innerWidth; const nh = SH();
      if (!force && w === W && Math.abs(nh - H) < 150) return;
      W = w; H = nh;
      rootEl.style.setProperty('--lh', `${H}px`);
      if (story.current) story.current.style.height = `${END * H}px`;
      const port = MQ.matches;
      R.setSize(w, H, false);
      cam.aspect = w / H;
      if (port) {
        // Phones / portrait: the text card covers the bottom of the screen. Measure the free space between
        // the navbar and the tallest card, put the product in the middle of it and size it to fit, so
        // nothing is cut off or hidden behind the card, whatever the phone height.
        const nav = document.querySelector('.sx-nav');
        const top = nav ? nav.offsetTop + nav.offsetHeight + 8 : 84;
        let card = 0;
        rootEl.querySelectorAll('.hs-t').forEach((t) => {
          const b = parseFloat(getComputedStyle(t).bottom) || 0;
          card = Math.max(card, t.offsetHeight + b);
        });
        const bottom = Math.max(top + 160, H - card - 10);
        const free = bottom - top;
        // camera distance: big enough products, but the width and the free height still fit
        // (smaller number = bigger products; PH_W = width rule, PH_H = height rule)
        const PH_W = 1.7; const PH_H = 0.8;
        K = Math.max(1 + Math.max(0, 1 - w / H) * PH_W, (PH_H * H) / free);
        cam.setViewOffset(w, H, 0, H / 2 - (top + bottom) / 2, w, H);
        rootEl.style.setProperty('--free-mid', `${Math.round((top + bottom) / 2)}px`); // the big background word follows
      } else {
        K = 1.12;
        cam.setViewOffset(w, H, -w * 0.2, 0, w, H);
      }
      cam.updateProjectionMatrix();
      if (RM) draw();
    };
    const onResize = () => rs();
    const onOrient = () => setTimeout(() => alive && rs(true), 250);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    rs(true);
    // the text cards change height when the categories / settings arrive or the fonts load: fit again
    let fitT = 0;
    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => { clearTimeout(fitT); fitT = setTimeout(() => alive && MQ.matches && rs(true), 120); })
      : null;
    if (ro) rootEl.querySelectorAll('.hs-t').forEach((t) => ro.observe(t));

    // menu / buttons jump to the exact scroll point where that scene is centred
    const GO = { hero: 0, about: ST[1], plates: ST[2], cutlery: ST[3], bowls: ST[4], cups: ST[5], why: ST[6], after: END };
    jumpRef.current = (name) => {
      if (RM) { rootEl.querySelector(`[data-s="${name}"]`)?.scrollIntoView({ behavior: 'smooth' }); return; }
      const y = (GO[name] || 0) * H;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    };

    let tick; let onMove; let ctx;
    if (RM) {
      draw();
    } else {
      tick = () => { if (active && live) draw(); };
      gsap.ticker.add(tick);
      if (fine) {
        onMove = (e) => gsap.to(ms, { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5, duration: 1.4, ease: 'power3.out', overwrite: true });
        window.addEventListener('pointermove', onMove);
      }

      ctx = gsap.context(() => {
        // ONE master timeline: unit = one screen of scroll.
        // Product, camera, colours, big words and text all live here, so they can never drift apart.
        const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: story.current, start: 'top top', end: 'bottom top', scrub: 0.7, invalidateOnRefresh: true } });
        const to = (o, t, d, v, e) => tl.to(o, Object.assign({ duration: d, ease: e || 'power2.inOut' }, v), t);
        const mv = (o, t, d, p, r, e) => { if (p) to(o.position, t, d, { x: p[0], y: p[1], z: p[2] }, e); if (r) to(o.rotation, t, d, { x: r[0], y: r[1], z: r[2] }, e); };
        const look = (t, d, Y, e, z, x, ea) => to(cr, t, d, { x: x || 0, y: Y + e, z, tx: 0, ty: Y }, ea);
        const fly = (i, Y, e, z, x) => look(ST[i] - 1.1, 0.9, Y, e, z, x); // camera travels to the scene, arrives just before its text
        const settle = (i, Y, e, z, x) => look(ST[i] - 0.2, 0.5, Y, e, z, x, 'sine.inOut'); // small drift while the text is on screen
        const grow = (t, g) => to(g.scale, t, 0.9, { x: 1, y: 1, z: 1 });

        // background colour per scene
        gsap.set(bg.current, { backgroundColor: STAGE[0] });
        [[3, STAGE[1]], [4, STAGE[2]], [5, STAGE[3]], [6, STAGE[0]]].forEach(([i, c]) => to(bg.current, ST[i] - 1, 0.8, { backgroundColor: c }, 'none'));

        // oversized words behind the product
        const ws = rootEl.querySelectorAll('.hs-bigw span');
        gsap.set(ws, { yPercent: -50, xPercent: 22 });
        gsap.set(ws[0], { opacity: 1 });
        [[0, 0, 2.4], [1, 1.95, 1.75], [2, 3.35, 1.75], [3, 4.75, 1.75], [4, 6.15, 1.75], [5, 7.55, 2.2]].forEach(([i, t, Ln]) => {
          to(ws[i], t, Ln, { xPercent: -55 }, 'none');
          if (i) to(ws[i], t, 0.4, { opacity: 1 }, 'none');
          to(ws[i], t + Ln - 0.4, 0.4, { opacity: 0 }, 'none');
        });

        // text: fades in just before its scene is centred, holds, lifts away; the product keeps moving underneath
        const tx = [...rootEl.querySelectorAll('.hs-t')];
        gsap.set(tx, { autoAlpha: 0, y: 46 });
        gsap.set(tx[0], { autoAlpha: 1, y: 0 });
        tx.forEach((t, i) => {
          if (i) tl.fromTo(t, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out', immediateRender: false }, ST[i] - 0.45);
          tl.to(t, { autoAlpha: 0, y: -46, duration: 0.25, ease: 'power2.in' }, i ? ST[i] + 0.4 : 0.5);
        });

        // 0-1 hero + about: plate stack orbits
        look(0, 1.2, 0, 2.1, 7.8, 3.2); to(P1.rotation, 0, 2.6, { y: PI }, 'none');
        // 2 plates: camera crosses over, layers split and spin apart
        look(1.7, 0.9, 0, 2.5, 7.2, -2.3); settle(2, 0, 2.8, 7.6, -1.6);
        to(P1.position, 1.9, 0.9, { x: port0 ? 0.3 : 0.6, z: -1.9 }); to(P1.scale, 1.9, 0.9, { x: 0.85, y: 0.85, z: 0.85 });
        pr.forEach((o, i) => {
          const k = PRS[i][1] * PRK;
          to(o.position, 2.0 + i * 0.12, 0.75, { y: port0 ? -0.4 : -0.3 }, 'power3.out');
          to(o.scale, 2.0 + i * 0.12, 0.6, { x: k, y: k, z: k }, 'power3.out');
          to(o.rotation, 2.0 + i * 0.12, 1.1, { y: 0.12 * (i - 1) }, 'power2.out'); // a slight fan, each plate turned to the camera
        });
        // 3 spoons & forks fly in from every side and assemble into a fan
        fly(3, -14, 2.2, 8.4); settle(3, -14, 2.5, 8.0, 1.2); grow(3.1, P2); to(P2.rotation, 3.2, 1.4, { y: 2 * PI }, 'power2.out');
        cl.forEach((o, k) => mv(o, 3.0 + k * 0.09, 0.85, [(k - 1.5) * (port0 ? 0.78 : 0.95), k === 3 ? -0.66 : 0, k * 0.05], [0, 0, -(k - 1.5) * 0.12])); // bottoms in one line
        // 4 bowls (12 / 8 / 6 oz) drop in one by one, filled with food
        fly(4, -28, 2.6, 8.8); settle(4, -28, 3.2, 8.2, 0.4); grow(4.5, P3); to(P3.rotation, 4.6, 1.3, { y: 2 * PI }, 'power2.out');
        bw.forEach((o, i) => { to(o.position, 4.55 + i * 0.1, 0.75, { y: BW[i][1] }, 'bounce.out'); to(o.rotation, 4.55 + i * 0.1, 0.9, { x: 0.5, y: i === 3 ? 0.6 : (i - 1) * 0.35 }, 'power2.out'); });
        // 5 cups unstack into a ring around the glass
        fly(5, -42, 2.2, 8.4, -2.5); settle(5, -42, 3.2, 7.8, -1.2); grow(5.9, P4); to(P4.rotation, 6, 1.3, { y: 2 * PI }, 'power2.out');
        // two staggered rows (cups never touch each other), your logo cup in front
        const cs = port0 ? 0.8 : 1.22;
        cu.forEach((o, i) => mv(o, 6.1 + i * 0.08, 0.8, [(i - 2) * cs, 0, i % 2 ? -1.5 : -0.3], [0, i === 1 ? -0.55 : 0, 0])); // the green cup turns its print to the camera
        mv(g4, 6.1, 0.9, [0, 0, 1.2], [0, 0, 0]);
        const g5 = MQ.matches ? 0.68 : 1;
        // 6 the full table setting: exploded view, then top-down
        fly(6, -56, 5.4, 6.4); to(P5.scale, 7.3, 0.9, { x: g5, y: g5, z: g5 }); to(P5.rotation, 7.4, 1.7, { y: 2 * PI }, 'power2.out'); look(8.3, 1.4, -56, 9, 1.2);
        s5.forEach((o, i) => to(o.position, 7.2 + i * 0.09, 0.7, { y: S5[i][2] }, 'power3.out'));
        to(clamLid.rotation, 8.0, 0.6, { x: LID_OPEN }, 'power2.out');
        tl.to({}, { duration: 0.01 }, END - 0.01);

        // hand-over: while the next section slides up, the whole 3D stage folds back into a rounded card and dims,
        // so the page underneath reads as a new sheet instead of one flat green block
        gsap.fromTo(rootEl, { '--out': 0 }, { '--out': 1, ease: 'none', scrollTrigger: { trigger: after.current, start: 'top bottom', end: 'top 10%', scrub: true } });

        // rendering stops once the page after the story fully covers the canvas
        ScrollTrigger.create({ trigger: after.current, start: 'top top', end: 'bottom bottom', onToggle: (s) => { active = !s.isActive; } });
      }, rootEl);
    }

    // compile every material's shader and upload every texture now, behind the loader,
    // instead of in the middle of a scroll the first time a scene comes into view (that caused the stutter)
    GROUPS.forEach((g) => { g.visible = true; });
    R.compile(sc, cam);
    sc.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) R.initTexture(m.map); }); });
    draw();
    ScrollTrigger.refresh();
    // let that first frame reach the screen, then let the loader go
    const rel = requestAnimationFrame(() => requestAnimationFrame(release));

    return () => {
      cancelAnimationFrame(rel);
      release();
      unLive();
      alive = false;
      jumpRef.current = null;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
      if (ro) ro.disconnect();
      clearTimeout(fitT);
      if (onMove) window.removeEventListener('pointermove', onMove);
      if (tick) gsap.ticker.remove(tick);
      gsap.killTweensOf(ms);
      if (ctx) ctx.revert();
      probe.remove();
      sc.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      if (sc.environment) sc.environment.dispose();
      es.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      pmrem.dispose();
      R.dispose();
      R.forceContextLoss();
      canvas.remove();
    };
  }, []); // eslint-disable-line

  const jump = (name) => () => jumpRef.current?.(name);

  const renderScene = (s, i) => (
    <div className={`hs-t ${s.items ? 'why' : ''} ${s.color ? 'c' : ''}`} key={NAMES[i]} data-s={NAMES[i]} style={s.color ? { '--c': s.color } : undefined}>
      <div className="hs-bar" />
      {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
      {s.text && <p>{s.text}</p>}
      {s.points && s.points.length > 0 && <ul className="hs-pts">{s.points.slice(0, 4).map((p) => <li key={p}>{p}</li>)}</ul>}
      {s.chips && s.chips.length > 0 && <div className="hs-chips">{s.chips.map((c) => <span key={c}>{c}</span>)}</div>}
      {s.items && s.items.map((it) => <p key={it.title}><b>{it.title}</b>{it.text}</p>)}
      {i === 0 && (
        <div className="hs-btns">
          <button type="button" className="hbtn hbtn-p" onClick={jump('plates')}>{heroCta}</button>
          <button type="button" className="hbtn" onClick={onContact}>Contact Us</button>
        </div>
      )}
      {i >= 2 && i <= 5 && (
        <div className="hs-btns">
          <button type="button" className="hbtn hbtn-p" onClick={() => onCategory(s.slug)}>View products</button>
        </div>
      )}
      {i === 6 && (
        <div className="hs-btns">
          <button type="button" className="hbtn hbtn-p" onClick={onExplore}>{viewAllText}</button>
        </div>
      )}
    </div>
  );

  return (
    <div ref={root} className={`hs ${mode === 'anim' ? 'anim' : 'static'}`}>
      <div className="hs-bg" ref={bg} />
      <div className="hs-bigw" aria-hidden="true">{words.map((w, i) => <span key={i}>{w}</span>)}</div>
      <div className="hs-canvas" ref={mount} />
      <div className="hs-texts">{scenes.map(renderScene)}</div>
      <div className="hs-veil" aria-hidden="true" />
      <div className="hs-story" ref={story} aria-hidden="true" />
      <div className="hs-after" ref={after}>{children}</div>
    </div>
  );
}