import * as THREE from 'three';

// All tableware shapes are built in code, so no model files are needed.
// The shapes follow the SPOONLY product photos:
//   plates      round 3CP / 4CP + square 2CP / 3CP / 5CP trays
//   cups        white single wall, green double wall with logo, kraft ripple wall (vertical flutes)
//   cutlery     flat paper pulp knife (serrated), spoon (dished bowl) and 3-tine fork
// Every builder takes a material, so the home page and the product page can colour them.
//
// kinds:  plate | compartment | clamshell | bowl | dona | cup | ripple | double | cutlery | other
export const MODEL_KINDS = ['plate', 'compartment', 'clamshell', 'bowl', 'dona', 'cup', 'ripple', 'double', 'cutlery', 'other'];

// colours taken from the photos
export const PULP_WHITE = '#F5F4EF';
export const KRAFT = '#AD7842';
export const LOGO_GREEN = '#4FC41C';

// "9 Inch 4CP Round Plate", "3 CP Square Plate" ... -> which compartment plate to draw
export function plateVariant(name = '') {
  const s = String(name).toLowerCase();
  const n = (s.match(/(\d)\s*-?\s*cp/) || [])[1];
  if (/square|sq\b|rect/.test(s)) return { 2: 'sq2', 3: 'sq3', 5: 'sq5' }[n] || 'sq3';
  return n === '4' ? 'round4' : 'round3';
}

export function makeKit(mobile = false) {
  const seg = mobile ? 40 : 72;
  const mat = (c, r = 0.35, x = {}) =>
    new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.5, clearcoatRoughness: 0.35, side: THREE.DoubleSide, ...x });
  // matte paper pulp (cutlery, plates)
  // fine paper-fibre bump (one shared texture) so the pulp catches the light like the real thing
  let fibre = null;
  const fibreTex = () => {
    if (fibre) return fibre;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const x = cv.getContext('2d');
    const d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
    x.filter = 'blur(1px)'; x.drawImage(cv, 0, 0);
    fibre = new THREE.CanvasTexture(cv);
    fibre.wrapS = fibre.wrapT = THREE.RepeatWrapping;
    fibre.repeat.set(5, 5);
    return fibre;
  };
  const pulp = (c = PULP_WHITE) => mat(c, 0.72, { clearcoat: 0.05, clearcoatRoughness: 0.6, bumpMap: fibreTex(), bumpScale: 0.018, envMapIntensity: 0.85 });
  // paper cups: smooth coated paper, a soft sheen
  const paper = (c = '#FFFFFF') => mat(c, 0.42, { clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.9 });
  // plates: a little darker and less reflective, so the shape of the compartments shows instead of blowing out to white
  const platePulp = (c = '#F1F0EB') => mat(c, 0.88, {
    clearcoat: 0, envMapIntensity: 0.75, vertexColors: true, // smooth matte pulp; the shading comes from the shape + baked shadow
  });
  const asMat = (c, fallback) => (c && c.isMaterial ? c : (fallback || pulp)(c));
  const lathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map((v) => new THREE.Vector2(v[0], v[1])), seg), m);
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    return o;
  };
  // a divider wall between two points of the plan view (x, z), with a rounded top
  const wall = (m, x1, z1, x2, z2, h = 0.14, y = 0.14, t = 0.075) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const g = new THREE.Group();
    const bodyH = Math.max(h - t / 2, 0.02);
    g.add(box(len, bodyH, t, m, 0, y - h / 2 + bodyH / 2, 0));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(t / 2, t / 2, len, 14), m);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(0, y + h / 2 - t / 2, 0);
    g.add(cap);
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    return g;
  };

  // ---------- round plates ----------
  const plate = (m) => {
    const g = new THREE.Group();
    g.add(lathe([[0, 0], [0.9, 0], [1, 0.035], [1.35, 0.14], [1.5, 0.24], [1.54, 0.262], [1.5, 0.278], [1.36, 0.19], [1, 0.095], [0.76, 0.07], [0.72, 0.085], [0.68, 0.07], [0.5, 0.062], [0, 0.06]], m));
    return g;
  };

  // thin dividing walls for round plates. angles are in radians, measured round the plate.
  const ribs = (m, angles, r0 = 0.1, r1 = 1.2, h = 0.1, y = 0.1) => {
    const g = new THREE.Group();
    angles.forEach((a) => {
      const len = r1 - r0;
      const o = box(len, h, 0.05, m, Math.cos(a) * (r0 + len / 2), y, Math.sin(a) * (r0 + len / 2));
      o.rotation.y = -a;
      g.add(o);
    });
    return g;
  };

  // ---------- square / rectangular trays (2CP, 3CP, 5CP) ----------
  // rounded rectangle outline, always the same number of points so rings can be joined
  const rrPoints = (hw, hd, r, n = 6) => {
    const pts = [];
    const c = [[hw - r, hd - r, 0], [-hw + r, hd - r, Math.PI / 2], [-hw + r, -hd + r, Math.PI], [hw - r, -hd + r, Math.PI * 1.5]];
    c.forEach(([cx, cz, a0]) => {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
    });
    return pts;
  };
  // profile = [[inset, y], ...] from outside to inside. Builds a skin that follows the rounded rectangle.
  const sweepRR = (W, D, R, profile, m) => {
    const rows = profile.map(([t, y]) => rrPoints(Math.max(W / 2 - t, 0.02), Math.max(D / 2 - t, 0.02), Math.max(R - t, 0.03)).map(([x, z]) => [x, y, z]));
    const cols = rows[0].length;
    const pos = [];
    rows.forEach((r) => r.forEach((p) => pos.push(...p)));
    const idx = [];
    for (let i = 0; i < rows.length - 1; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * cols + j; const b = i * cols + ((j + 1) % cols);
        const c = (i + 1) * cols + j; const d = (i + 1) * cols + ((j + 1) % cols);
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, m);
  };
  const flatRR = (W, D, R, y, m) => {
    const pts = rrPoints(W / 2, D / 2, R);
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], -p[1])));
    const geo = new THREE.ShapeGeometry(s);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, y, 0);
    return new THREE.Mesh(geo, m);
  };
  // tray: W wide (x), D deep (z), H high.  inner = the floor area the dividers live in.
  const tray = (m, W, D, H, R, dividers) => {
    const g = new THREE.Group();
    const lip = 0.2;
    g.add(sweepRR(W, D, R, [[0.1, 0], [0.012, H * 0.9], [0.0, H], [0.07, H + 0.012], [0.12, H], [lip * 0.8, H * 0.4], [lip, 0.05]], m));
    g.add(flatRR(W - 2 * lip, D - 2 * lip, Math.max(R - lip, 0.06), 0.05, m));
    g.add(flatRR(W - 0.2, D - 0.2, Math.max(R - 0.1, 0.06), 0.0, m));
    const x0 = W / 2 - lip - 0.02; const z0 = D / 2 - lip - 0.02;
    const w = (a, b, c, d) => g.add(wall(m, a, b, c, d, H * 0.8, 0.05 + H * 0.4, 0.07));
    dividers(w, x0, z0);
    return g;
  };
  const tray2 = (m) => tray(m, 1.2, 2.1, 0.3, 0.2, (w, x, z) => { w(-x, -z + 0.62, x, -z + 0.62); });
  const tray3 = (m) => tray(m, 1.95, 1.95, 0.26, 0.24, (w, x, z) => { w(-x, 0.12, x, 0.12); w(-0.05, -z, -0.05, 0.12); });
  const tray5 = (m) => tray(m, 2.6, 1.9, 0.34, 0.22, (w, x, z) => {
    w(-x, -0.08, x, -0.08); w(-0.5, -z, -0.5, -0.08); w(0.1, -0.08, 0.1, z); w(0.62, -0.08, 0.62, z);
  });

  // round compartment plate: the surface is a height map, the dividers are soft raised ridges
  // (like pressed pulp plates), the sections are the lower parts between them.
  const TOP = [[0, 0.04], [0.9, 0.05], [1.1, 0.085], [1.3, 0.15], [1.42, 0.27], [1.5, 0.345], [1.54, 0.335]];
  const baseY = (r) => {
    for (let i = 1; i < TOP.length; i++) {
      if (r <= TOP[i][0]) { const p = TOP[i - 1]; const q = TOP[i]; return p[1] + ((q[1] - p[1]) * (r - p[0])) / (q[0] - p[0]); }
    }
    return 0.335;
  };
  // ---------- realistic pressed-pulp compartment plate (like the real SPOONLY round plates) ----------
  // The plate top is one flat level (rim + wide flat dividers). Every section is a WELL pressed down
  // into it, with soft sloped walls and rounded corners. A thin shell underneath, a rolled outer edge,
  // and soft "ambient occlusion" baked in the vertex colours so the wells read like the photo.
  // dividers = [{ path: [[x, z], ...], w: half width of the flat land }, ...]   (plan view, plate radius 1.54)
  const WP = { R0: 1.54, RIN: 1.43, H: 0.27, D: 0.215, WALL: 0.12, T: 0.026 };
  const wellGeoCache = {};
  const wellPlateGeo = (key, dividers) => {
    if (wellGeoCache[key]) return wellGeoCache[key];
    const { R0, RIN, H, D, WALL, T } = WP;
    const NR = mobile ? 90 : 150; const NA = mobile ? 260 : 480;
    const polyDist = (x, z, p) => {
      let d = 1e9;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0]; const az = p[i][1]; const dx = p[i + 1][0] - ax; const dz = p[i + 1][1] - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        d = Math.min(d, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
      }
      return d;
    };
    // smooth minimum: rounds the corners of the wells (and fillets where dividers meet)
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    const ss = (u) => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
    // d = distance inside a well, measured from the edge of the flat land (<= 0 means on the land)
    const depthAt = (x, z) => {
      let d = RIN - Math.hypot(x, z);
      dividers.forEach((dv) => { if (!dv.only || dv.only(x, z)) d = smin(d, polyDist(x, z, dv.path) - dv.w, 0.16); });
      return d;
    };
    const heightAt = (x, z, r) => {
      const d = depthAt(x, z);
      let y = H;
      if (d > 0) y -= D * ss(d / WALL) + 0.018 * ss((d - WALL) / 0.35); // sloped wall, then a slightly dished floor
      if (r > R0 - 0.045) { const u = (r - (R0 - 0.045)) / 0.045; y -= 0.022 * u * u; } // rolled outer edge
      return { y, d };
    };
    const pos = []; const col = []; const uv = []; const idx = [];
    const ring = NA;
    const addSheet = (bottom) => {
      const start = pos.length / 3;
      for (let i = 0; i <= NR; i++) {
        const r = (R0 * i) / NR;
        for (let j = 0; j < NA; j++) {
          const a = (j / NA) * Math.PI * 2;
          const x = Math.cos(a) * r; const z = Math.sin(a) * r;
          const { y, d } = heightAt(x, z, r);
          pos.push(x, bottom ? y - T : y, z);
          uv.push(x / R0 * 0.5 + 0.5, z / R0 * 0.5 + 0.5);
          // baked soft shadow: darker where the wall meets the floor, a touch darker on the floor itself
          let ao = 1;
          if (d > 0) ao -= 0.2 * Math.exp(-Math.pow((d - WALL * 1.0) / (WALL * 0.6), 2)) + 0.07 * ss(d / WALL);
          if (bottom) ao *= 0.82;
          col.push(ao, ao, ao);
        }
      }
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NA; j++) {
          const a = start + i * ring + j; const b = start + i * ring + ((j + 1) % NA);
          const c = a + ring; const e = b + ring;
          if (bottom) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e);
        }
      }
      return start;
    };
    const top = addSheet(false);
    const bot = addSheet(true);
    // outer edge strip joining top and underside
    for (let j = 0; j < NA; j++) {
      const a = top + NR * ring + j; const b = top + NR * ring + ((j + 1) % NA);
      const c = bot + NR * ring + j; const e = bot + NR * ring + ((j + 1) % NA);
      idx.push(a, b, c, b, e, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    geo.userData.floorY = (x, z) => heightAt(x, z, Math.hypot(x, z)).y;
    geo.userData.depthAt = depthAt;
    wellGeoCache[key] = geo;
    return geo;
  };
  const wellPlate = (m, key, dividers) => {
    const geo = wellPlateGeo(key, dividers);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, m));
    g.userData.floorY = geo.userData.floorY;
    g.userData.depthAt = geo.userData.depthAt;
    return g;
  };
  // layouts traced from the product photos (z towards the viewer = bottom of the photo)
  const ROUND_LAYOUT = {
    // 4CP: one big half-moon section at the front, a curved divider, three sections behind it (V in the middle)
    round4: () => {
      const cz = (x) => -0.06 + 0.13 * (x / 1.4) * (x / 1.4);
      const chord = [];
      for (let i = 0; i <= 24; i++) { const x = -1.56 + (3.12 * i) / 24; chord.push([x, cz(x)]); }
      const behind = (x, z) => z < cz(x); // the V arms only shape the back sections, so the big front section stays clean
      return [
        { path: chord, w: 0.055 },
        { path: [[-0.24, -0.05], [-0.9, -1.2]], w: 0.05, only: behind },
        { path: [[0.24, -0.05], [0.9, -1.2]], w: 0.05, only: behind },
      ];
    },
    // 3CP: three equal sections (Y shape)
    round3: () => [0, 1, 2].map((k) => {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3;
      return { path: [[0, 0], [Math.cos(a) * 1.6, Math.sin(a) * 1.6]], w: 0.055 };
    }),
  };

  // ---------- food in the sections (so the plate looks full) ----------
  const FOOD = ['#A86500', '#175A0E', '#7A0F06', '#D8C79A', '#8A0E3E', '#B04400']; // dal, palak, sabzi, rice, salad, paneer
  const mound = (x, y, z, rx, rz, h, c, seed) => {
    const geo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i); const vy = p.getY(i); const vz = p.getZ(i);
      const n = 1 + 0.07 * Math.sin(vx * 5 + seed) * Math.cos(vz * 5 + seed * 1.7);
      p.setXYZ(i, vx * n, vy * (n + 0.07 * Math.sin(vx * 9 + vz * 7 + seed)), vz * n);
    }
    geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: FOOD[seed % FOOD.length], roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
    o.scale.set(rx, h, rz);
    o.position.set(x, y, z);
    return o;
  };
  // spots = [[x, z, rx, rz], ...] in plan view; floorY(x, z) = height of the plate floor there
  const fillFood = (g, spots, floorY, h = 0.2) => {
    spots.forEach((q, i) => g.add(mound(q[0], floorY(q[0], q[1]) - 0.01, q[1], q[2], q[3], h, 0, i)));
    return g;
  };
  const roundFloor = (x, z) => baseY(Math.hypot(x, z));
  const FOOD_SPOTS = {
    round3: [[0.675, -0.39, 0.4, 0.4], [0, 0.78, 0.4, 0.4], [-0.675, -0.39, 0.4, 0.4]],
    round4: [[0, 0.75, 0.85, 0.45], [-0.9, -0.4, 0.27, 0.28], [0.9, -0.4, 0.27, 0.28], [0, -0.78, 0.36, 0.42]],
    sq2: [[0, -0.52, 0.3, 0.25], [0, 0.35, 0.33, 0.45]],
    sq3: [[-0.4, -0.33, 0.27, 0.27], [0.38, -0.33, 0.27, 0.27], [0, 0.45, 0.65, 0.25]],
    sq5: [[-0.8, -0.4, 0.22, 0.25], [0.3, -0.42, 0.6, 0.26], [-0.5, 0.35, 0.5, 0.3], [0.36, 0.35, 0.17, 0.3], [0.85, 0.35, 0.17, 0.3]],
  };

  // variant: 'round3' (default) | 'round4' | 'sq2' | 'sq3' | 'sq5'   (a plain number 3 or 4 also works)
  // food = true fills every section with coloured food
  const compartment = (m, variant = 'round3', food = false) => {
    const v = variant === 3 ? 'round3' : variant === 4 ? 'round4' : variant;
    let g;
    if (v === 'sq2') g = tray2(m);
    else if (v === 'sq3') g = tray3(m);
    else if (v === 'sq5') g = tray5(m);
    else {
      // round plates: sections pressed down into a flat top, like the real pulp plates
      const k = v === 'round4' ? 'round4' : 'round3';
      g = wellPlate(m, k, ROUND_LAYOUT[k]());
    }
    if (food) fillFood(g, FOOD_SPOTS[v] || FOOD_SPOTS.round3, v.startsWith('sq') ? () => 0.05 : g.userData.floorY || roundFloor, v.startsWith('sq') ? 0.16 : 0.2);
    return g;
  };

  // ---------- plates made from YOUR product photos ----------
  // Put the photos in  frontend/public/images/plates/  (transparent PNG, the plate cut out, top view).
  // Round plates: the photo is a circle, square plates: the photo is the full rectangle (W x D below).
  // A variant without a photo file simply stays the built-in 3D plate (without food).
  const PLATE_PHOTO = {
    round3: 'images/plates/round-3cp.png',
    round4: 'images/plates/round-4cp.png',
    sq2: 'images/plates/sq-2cp.png',
    sq3: 'images/plates/sq-3cp.png',
    sq5: 'images/plates/sq-5cp.png',
  };
  const SQ_SIZE = { sq2: [1.2, 2.1, 0.2], sq3: [1.95, 1.95, 0.24], sq5: [2.6, 1.9, 0.22] }; // W, D, corner radius

  const photoTop = (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });

  const roundPhotoPlate = (tex) => {
    const g = new THREE.Group();
    const R = 1.54; const TOP = 0.235;
    g.add(lathe([[0, 0.02], [0.9, 0.02], [1.0, 0.05], [1.35, 0.13], [1.5, 0.2], [R, 0.225], [R, TOP], [0, TOP]], pulp('#E6E5E0')));
    const geo = new THREE.CircleGeometry(R * 0.998, 120);
    geo.rotateX(-Math.PI / 2); // top of the photo points away from the viewer
    const face = new THREE.Mesh(geo, photoTop(tex));
    face.position.y = TOP + 0.002;
    g.add(face);
    return g;
  };

  const squarePhotoPlate = (tex, W, D, R) => {
    const g = new THREE.Group();
    const shape = new THREE.Shape(rrPoints(W / 2, D / 2, R, 8).map((p) => new THREE.Vector2(p[0], -p[1])));
    const body = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 8 });
    body.rotateX(-Math.PI / 2);
    g.add(new THREE.Mesh(body, pulp('#E6E5E0')));
    const top = new THREE.ShapeGeometry(shape, 8);
    const uv = top.attributes.uv; const pos = top.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + D / 2) / D);
    top.rotateX(-Math.PI / 2);
    const face = new THREE.Mesh(top, photoTop(tex));
    face.position.y = 0.232;
    g.add(face);
    return g;
  };

  // variant: 'round3' | 'round4' | 'sq2' | 'sq3' | 'sq5'.  base = site base path (default '/')
  // Shows the photo plate as soon as the photo has loaded (until then, or if the file is missing, the 3D plate).
  const photoCompartment = (variant = 'round3', base = '/') => {
    const g = new THREE.Group();
    const fallback = compartment(pulp(), variant, false);
    g.add(fallback);
    new THREE.TextureLoader().load(base + PLATE_PHOTO[variant], (tex) => {
      tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
      const sz = SQ_SIZE[variant];
      g.add(sz ? squarePhotoPlate(tex, sz[0], sz[1], sz[2]) : roundPhotoPlate(tex));
      fallback.visible = false;
    }, undefined, () => {});
    return g;
  };

  // ---------- bowls ----------
  // round pulp bowl (6 / 8 / 12 oz) as in the product photos: small foot, deep rounded body,
  // wide flat rim that rolls over at the edge. 1 unit = 146 mm / 2.24 (12 oz). Depth : diameter = 1 : 3.
  const bowl = (m, fill) => {
    const n = mobile ? 14 : 22; const T = 0.035; const DEP = 0.7;
    const body = (a) => [0.5 + 0.45 * Math.sin(a), DEP * (1 - Math.cos(a))];
    const out = [[0, 0.035], [0.4, 0.035], [0.43, 0.0], [0.5, 0.0]];
    for (let k = 1; k <= n; k++) { const [r, y] = body((k / n) * Math.PI / 2); out.push([r, y]); }
    const rim = [[0.99, DEP + 0.02], [1.07, DEP + 0.03], [1.115, DEP + 0.045], [1.13, DEP + 0.065], [1.11, DEP + 0.08], [1.06, DEP + 0.075], [0.97, DEP + 0.06]];
    const inner = [];
    for (let k = n; k >= 0; k--) { const [r, y] = body((k / n) * Math.PI / 2); inner.push([Math.max(r - T, 0), y + T + 0.02]); }
    inner.push([0, T + 0.02]);
    const shell = lathe([...out, ...rim, ...inner], m);
    if (!fill) return shell;
    // fill = hex colour of the food in the bowl (dal, soup, kheer ...)
    const g = new THREE.Group();
    g.add(shell);
    const food = new THREE.Mesh(new THREE.CircleGeometry(0.86, 48), fill.isMaterial ? fill : new THREE.MeshPhysicalMaterial({ color: fill, roughness: 0.35, clearcoat: 0.6 }));
    food.rotation.x = -Math.PI / 2; food.position.y = DEP * 0.62;
    g.add(food);
    return g;
  };

  // dona = small square bowl: rounded square, wide rim, flat square floor (built after the tray, see below)
  // ---------- cups ----------
  // the cup in the photos is about 3/4 as wide as it is tall
  const CH = 1.15; const CR0 = 0.3; const CR1 = 0.43;
  const rr = (u) => CR0 + (CR1 - CR0) * u;
  // foot curl, tapered wall, rolled rim, thick floor
  const vessel = (m, h = CH, r0 = CR0, r1 = CR1, t = 0.03, n = 24, fl = 0.1) => {
    const o = [[0, fl * 0.5], [r0 - 0.1, fl * 0.5], [r0 - 0.08, 0], [r0 - 0.01, 0], [r0, 0.02]];
    const i = [];
    const r = (u) => r0 + (r1 - r0) * u;
    for (let k = 1; k <= n; k++) { const u = k / n; o.push([r(u), 0.02 + u * (h - 0.02)]); }
    for (let k = n; k >= 1; k--) { const u = k / n; i.push([r(u) - t, fl + u * (h - fl)]); }
    return lathe([...o, [r1 + 0.035, h + 0.005], [r1 + 0.045, h + 0.03], [r1 + 0.012, h + 0.047], [r1 - 0.015, h + 0.026], ...i, [0, fl]], m);
  };
  const cupMat = (c) => (c && c.isMaterial ? c : paper(c || '#FFFFFF'));
  const cup = (m) => vessel(cupMat(m));

  // open sleeve that follows the cup wall between two heights (u = 0..1)
  const sleeve = (m, u0, u1, grow, segs, flutes, amp) => {
    const h = CH * (u1 - u0);
    const geo = new THREE.CylinderGeometry(rr(u1) + grow, rr(u0) + grow, h, segs, 1, true);
    if (flutes) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i));
        const k = 1 + (amp * Math.cos(a * flutes)) / rr(0.5);
        p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
      }
      geo.computeVertexNormals();
    }
    const o = new THREE.Mesh(geo, m);
    o.position.y = 0.02 + CH * ((u0 + u1) / 2);
    return o;
  };

  // ripple wall: kraft sleeve with fine vertical flutes (as in the photo), white rim and base
  const ripple = (m, fill) => {
    const g = new THREE.Group();
    if (fill) g.add(drinkTop(fill));
    g.add(vessel(paper('#F6F2E8')));
    g.add(sleeve(asMat(m, (c) => mat(c || KRAFT, 0.7, { clearcoat: 0.05, envMapIntensity: 0.6, side: THREE.DoubleSide })), 0.05, 0.965, 0.012, mobile ? 140 : 240, mobile ? 40 : 52, 0.014));
    return g;
  };

  // double wall: white cup with a smooth green sleeve and the "Customize Logo" print
  const logoTexture = (text = 'Customize', text2 = 'Logo', base = LOGO_GREEN, imgUrl = null) => {
    const cv = document.createElement('canvas');
    cv.width = 1536; cv.height = 600;
    const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 600);
    const c = new THREE.Color(base);
    const white = new THREE.Color(1, 1, 1);
    gr.addColorStop(0, `#${c.clone().lerp(white, imgUrl ? 0 : 0.12).getHexString()}`);
    gr.addColorStop(1, `#${(imgUrl ? c.clone().multiplyScalar(0.93) : c.clone().multiplyScalar(0.82)).getHexString()}`);
    x.fillStyle = gr; x.fillRect(0, 0, 1536, 600);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = THREE.RepeatWrapping;
    t.offset.x = 0.5; // the print sits on the front
    t.anisotropy = 4;
    t.encoding = THREE.sRGBEncoding;
    if (imgUrl) {
      // brand cup: the real logo file printed on the cup
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        const w = 540; const h = (w * im.height) / im.width;
        x.drawImage(im, 768 - w / 2, 300 - h / 2, w, h);
        t.needsUpdate = true;
      };
      im.src = imgUrl;
    } else {
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '800 104px "Arial Black", Arial, Helvetica, sans-serif';
      x.fillText(text, 768, 235);
      x.fillText(text2, 768, 340);
      x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round';
      x.beginPath(); x.moveTo(690, 405); x.quadraticCurveTo(768, 450, 850, 395); x.stroke();
      t.needsUpdate = true;
    }
    return t;
  };
  // logoUrl = picture of your own logo to print on the cup (then the sleeve is plain, use '#FFFFFF')
  const double = (m, sleeveColor, logoUrl) => {
    const g = new THREE.Group();
    g.add(vessel(paper('#FFFFFF')));
    const col = sleeveColor || (m && m.isMaterial ? m.color : null) || LOGO_GREEN;
    const sm = new THREE.MeshPhysicalMaterial({ map: logoTexture('Customize', 'Logo', col, logoUrl), roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
    g.add(sleeve(sm, 0.16, 0.94, 0.012, 64, 0, 0));
    return g;
  };
  const glass = () =>
    lathe([[0, 0], [0.35, 0], [0.5, 1.9], [0.52, 1.92]], new THREE.MeshPhysicalMaterial({ color: 0x9fd8ee, transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide }));

  // ---------- clamshell box (as in the catalogue: 6x6 / 9x9) ----------
  // Rounded-square pulp box: tapered walls, a flat flange that rolls over all round, the lid is the
  // same shape upside down, hinged at the back with a thin pulp hinge, a latch tab at the front.
  // food = true puts veg biryani inside.
  const clamHalf = (m, W, H, R) => {
    const g = new THREE.Group();
    g.add(sweepRR(W, W, R, [
      [0.13, 0.0], [0.1, 0.05], [0.04, H - 0.05], [0.02, H - 0.01], [-0.05, H + 0.0], [-0.09, H + 0.012], [-0.1, H + 0.035],
      [-0.08, H + 0.05], [-0.02, H + 0.045], [0.05, H + 0.035], [0.07, H - 0.02], [0.1, H - 0.06], [0.15, 0.1], [0.18, 0.05],
    ], m));
    g.add(flatRR(W - 0.36, W - 0.36, Math.max(R - 0.18, 0.06), 0.05, m));
    g.add(flatRR(W - 0.24, W - 0.24, Math.max(R - 0.12, 0.06), 0.0, m));
    return g;
  };
  const clamshell = (m, food = false) => {
    const g = new THREE.Group();
    const W = 1.7; const H = 0.46; const LH = 0.34; const R = 0.3;
    g.add(clamHalf(m, W, H, R));
    if (food) g.add(biryani(W - 0.42, 0.05, H * 0.95));
    // lid: the same shape upside down. Closed it sits flange on flange; it opens round the back hinge line.
    const HZ = -W / 2 - 0.09; const HY = H + 0.03;
    const hinge = new THREE.Group();
    hinge.position.set(0, HY, HZ);
    const lid = clamHalf(m, W, LH, R);
    lid.rotation.x = Math.PI;
    lid.position.set(0, LH + 0.065, -HZ); // relative to the hinge line
    hinge.add(lid);
    hinge.rotation.x = -Math.PI * 0.6; // open, leaning back
    g.add(hinge);
    g.userData.lid = hinge;
    // thin hinge strip + latch tabs
    g.add(box(W * 0.8, 0.018, 0.12, m, 0, H + 0.035, -W / 2 - 0.1));
    g.add(box(0.36, 0.022, 0.14, m, 0, H + 0.04, W / 2 + 0.13));
    return g;
  };

  // ---------- food (for the table scene) ----------
  // Real-looking food without photos: every rice grain is a real 3D grain, liquids use fractal noise,
  // oil sheen, tadka and coriander, rotis have charred blisters on a puffed surface.
  const rnd = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
  const texCache = {};
  const cached = (k, f) => texCache[k] || (texCache[k] = f());
  const toTex = (cv, rep = 1) => {
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
    return t;
  };
  const canvasTex = (w, h, draw, rep = 1) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    return toTex(cv, rep);
  };
  // tileable value-noise fbm (0..1)
  const makeNoise = (seed) => {
    const P = 64; const L = new Float32Array(P * P);
    let a = seed * 9973 + 1;
    for (let i = 0; i < L.length; i++) { a = (a * 16807) % 2147483647; L[i] = a / 2147483647; }
    const v = (x, y, p) => {
      const xi = Math.floor(x); const yi = Math.floor(y); const xf = x - xi; const yf = y - yi;
      const u = xf * xf * (3 - 2 * xf); const w = yf * yf * (3 - 2 * yf);
      const g = (i, j) => L[((((j % p) + p) % p) % P) * P + ((((i % p) + p) % p) % P)];
      return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - w) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * w;
    };
    return (x, y, oct = 5, f0 = 4) => { // x, y in 0..1
      let s = 0; let amp = 0.5; let f = f0; let n = 0;
      for (let o = 0; o < oct; o++) { s += amp * v(x * f, y * f, f); n += amp; amp *= 0.5; f *= 2; }
      return s / n;
    };
  };
  const hex = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // pixel shader on a canvas: fn(x, y) -> [r, g, b]
  const shade = (size, fn) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const x = cv.getContext('2d'); const d = x.createImageData(size, size);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const c = fn(i / size, j / size); const k = (j * size + i) * 4;
      d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return cv;
  };
  const S_TEX = mobile ? 256 : 512;

  // liquid (dal, gravy, chai): two-tone fbm body, darker swirls, oil sheen, tadka specks and herbs
  // base / light = colours, specks = [[colour, count, size], ...]
  const liquidTex = (k, base, light, specks = []) => cached(k, () => {
    const n1 = makeNoise(k.length * 13 + 3); const n2 = makeNoise(k.length * 7 + 11);
    const B = hex(base); const Lc = hex(light.startsWith('rgba') ? '#' + new THREE.Color(light.replace(/rgba?\(([^)]+)\)/, (m, v) => `rgb(${v.split(',').slice(0, 3).join(',')})`)).getHexString() : light);
    const D = mix3(B, [60, 25, 5], 0.35);
    const cv = shade(S_TEX, (x, y) => {
      const a = n1(x, y, 5, 3); const sw = n2(x + a * 0.6, y - a * 0.6, 4, 2); // domain-warped swirls
      let c = mix3(D, B, Math.min(1, a * 1.6));
      c = mix3(c, Lc, Math.max(0, sw - 0.5) * 1.6);
      const grain = n1(x * 1.0 + 0.3, y, 2, 64) - 0.5; // fine lentil / masala grain
      return [c[0] + grain * 22, c[1] + grain * 18, c[2] + grain * 10];
    });
    const x = cv.getContext('2d'); const w = cv.width;
    // oil droplets / sheen
    for (let i = 0; i < 60; i++) {
      const gx = rnd() * w; const gy = rnd() * w; const r = (2 + rnd() * 7) * w / 256;
      const gr = x.createRadialGradient(gx - r * 0.3, gy - r * 0.3, 0, gx, gy, r);
      gr.addColorStop(0, 'rgba(255,235,160,0.55)'); gr.addColorStop(0.6, 'rgba(255,190,60,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.beginPath(); x.ellipse(gx, gy, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); x.fill();
    }
    // specks: cumin (long), chilli flakes, herbs (irregular)
    specks.forEach(([c, n, sz]) => {
      for (let i = 0; i < n; i++) {
        x.save(); x.translate(rnd() * w, rnd() * w); x.rotate(rnd() * 6.3); x.fillStyle = c;
        const r = sz * (0.6 + rnd()) * w / 256;
        x.beginPath(); x.ellipse(0, 0, r * 1.8, r * 0.7, 0, 0, 7); x.fill();
        x.restore();
      }
    });
    return toTex(cv, 1.5);
  });
  const liquidMat = (map) => new THREE.MeshPhysicalMaterial({ map, bumpMap: map, bumpScale: 0.004, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 });
  const foodMat = (map, rough = 0.6, x = {}) => new THREE.MeshPhysicalMaterial({ map, roughness: rough, ...x });

  // ---- rice: every grain is a little 3D grain on a dome ----
  const grainGeo = new THREE.SphereGeometry(1, 8, 6);
  const riceMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45, envMapIntensity: 0.7 });
  const riceBaseTex = (k, cols) => cached(k, () => {
    const n = makeNoise(5); const C = cols.map(hex);
    return toTex(shade(256, (x, y) => mix3(C[0], C[1], n(x, y, 4, 8))), 3);
  });
  // dome of grains: rx x rz wide, h high. cols = colours of the grains (weighted by repeats)
  const grainMound = (rx, rz, h, n, cols, baseCols) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), foodMat(riceBaseTex('rb' + baseCols.join(), baseCols), 0.6));
    base.scale.set(rx * 0.96, h * 0.93, rz * 0.96);
    g.add(base);
    const N = mobile ? Math.round(n * 0.45) : n;
    const im = new THREE.InstancedMesh(grainGeo, riceMat, N);
    const o = new THREE.Object3D(); const col = new THREE.Color(); const C = cols.map((c) => new THREE.Color(c));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2; const r = Math.sqrt(rnd());
      const x = Math.cos(a) * r; const z = Math.sin(a) * r;
      const top = Math.pow(Math.max(1 - r * r, 0), 0.75);
      const y = h * top - rnd() * 0.035;
      o.position.set(x * rx, Math.max(y, 0.01), z * rz);
      // lie along the surface: tilt with the slope, random direction
      const nrm = new THREE.Vector3(x * h / rx, 0.6, z * h / rz).normalize();
      o.quaternion.setFromUnitVectors(up, nrm);
      o.rotateY(rnd() * Math.PI * 2);
      o.rotateZ((rnd() - 0.5) * 0.7);
      const L = 0.036 + rnd() * 0.012;
      o.scale.set(L, 0.0115, 0.0125);
      o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      col.copy(C[Math.floor(rnd() * C.length)]).offsetHSL(0, 0, (rnd() - 0.5) * 0.05).convertSRGBToLinear();
      im.setColorAt(i, col);
    }
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
    return g;
  };
  const scatter = (g, n, geo, mtl, place) => {
    const im = new THREE.InstancedMesh(geo, mtl, n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { place(o, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    g.add(im);
    return im;
  };
  // small coriander leaf (lobed)
  const leafGeo = (() => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; const r = 0.03 * (0.75 + 0.25 * Math.cos(a * 3)); sh.lineTo(Math.cos(a) * r, Math.sin(a) * r + 0.025); }
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2); return geo;
  })();
  const leafMat = new THREE.MeshPhysicalMaterial({ color: '#2E7D1F', roughness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide });
  const herbs = (g, n, place) => scatter(g, n, leafGeo, leafMat, (o, i) => { place(o, i); o.rotation.y = rnd() * 6.3; o.rotation.x = (rnd() - 0.5) * 0.5; o.scale.setScalar(0.7 + rnd() * 0.7); });

  // veg biryani: saffron, white and orange grains, peas, carrot, fried onion, mint
  const biryani = (w, y, h) => {
    const g = new THREE.Group();
    const m0 = grainMound(w / 2, w / 2, h, 1500, ['#F2B640', '#E89A28', '#F7CF6E', '#FFF3D6', '#DE7A1C', '#F4C050', '#C9601A', '#FFF6E2'], ['#E3A13A', '#F3C467']);
    m0.position.y = y; g.add(m0);
    const on = (o, rr, lift = 0) => { const a = rnd() * Math.PI * 2; const r = Math.sqrt(rnd()) * rr; o.position.set(Math.cos(a) * r * w / 2, 0, Math.sin(a) * r * w / 2); o.position.y = y + h * Math.pow(Math.max(1 - r * r, 0), 0.75) + lift; o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); };
    scatter(g, 30, new THREE.SphereGeometry(0.03, 12, 10), foodMat(null, 0.35, { color: '#5DA22E', clearcoat: 0.6 }), (o) => on(o, 0.85));
    scatter(g, 20, new THREE.BoxGeometry(0.045, 0.045, 0.045), foodMat(null, 0.4, { color: '#E8641A', clearcoat: 0.5 }), (o) => on(o, 0.85));
    scatter(g, 26, new THREE.TorusGeometry(0.03, 0.006, 5, 10, Math.PI * 1.2), foodMat(null, 0.5, { color: '#7A3A12' }), (o) => on(o, 0.8, 0.005));
    herbs(g, 18, (o) => on(o, 0.7, 0.01));
    return g;
  };

  // roti: puffed, uneven disc with charred blisters
  const rotiTex = () => cached('roti', () => {
    const n = makeNoise(21); const m = makeNoise(37);
    const base = hex('#D7A158'); const toast = hex('#A9672A'); const char = hex('#4A240A'); const flour = hex('#ECCD91');
    return toTex(shade(S_TEX, (x, y) => {
      let c = mix3(flour, base, n(x, y, 4, 3));
      c = mix3(c, toast, Math.max(0, n(y, x, 5, 5) - 0.45) * 2);
      const b = m(x, y, 4, 7); // blisters
      if (b > 0.6) c = mix3(c, char, Math.min(1, (b - 0.6) * 5));
      const r = Math.hypot(x - 0.5, y - 0.5) * 2; if (r > 0.85) c = mix3(c, toast, Math.min(1, (r - 0.85) * 4)); // toasted edge
      return c;
    }));
  });
  const roti = (r) => {
    const R = 14; const A = 64; const pos = []; const uv = []; const idx = [];
    const n = makeNoise(9);
    for (let i = 0; i <= R; i++) {
      for (let j = 0; j < A; j++) {
        const t = i / R; const a = (j / A) * Math.PI * 2; const x = Math.cos(a) * r * t; const z = Math.sin(a) * r * t;
        const puff = 0.035 * Math.pow(1 - t * t, 0.6) * (0.5 + n(x / r * 0.5 + 0.5, z / r * 0.5 + 0.5, 3, 2));
        pos.push(x, puff + (t > 0.97 ? -0.006 : 0), z); uv.push(x / r * 0.5 + 0.5, z / r * 0.5 + 0.5);
      }
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) {
      const a = i * A + j; const b = i * A + ((j + 1) % A); idx.push(a, a + A, b, b, a + A, b + A);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, foodMat(rotiTex(), 0.78, { bumpMap: rotiTex(), bumpScale: 0.012, side: THREE.DoubleSide }));
  };
  // paneer: soft rounded cube, browned top, coated in gravy at the bottom
  const paneerGeo = (() => {
    const s0 = 0.065; const rr = 0.02;
    const geo = new THREE.BoxGeometry(2 * s0, 2 * s0 * 0.85, 2 * s0, 5, 5, 5);
    const p = geo.attributes.position; const v = new THREE.Vector3(); const c = new THREE.Vector3();
    const cols = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const hy = s0 * 0.85;
      c.set(Math.max(-s0 + rr, Math.min(s0 - rr, v.x)), Math.max(-hy + rr, Math.min(hy - rr, v.y)), Math.max(-s0 + rr, Math.min(s0 - rr, v.z)));
      v.sub(c).normalize().multiplyScalar(rr).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
      const t = (v.y + hy) / (2 * hy); // 0 bottom .. 1 top
      const col = new THREE.Color('#F1DFB8');
      const wob = 0.12 * Math.sin(v.x * 90 + v.z * 70) + 0.1 * Math.cos(v.z * 110 - v.y * 60);
      if (t < 0.6 + wob) col.lerp(new THREE.Color('#B9461A'), Math.min(1, 0.95 * (1 - t / (0.6 + wob)) + 0.25)); // gravy coat
      const edge = Math.max(Math.abs(v.x), Math.abs(v.z)) / s0;
      if (t > 0.8) col.lerp(new THREE.Color('#B8742F'), 0.25 + 0.4 * Math.max(0, edge - 0.75)); // grilled top edges
      col.lerp(new THREE.Color('#C8521C'), Math.max(0, 0.35 + wob * 2.5)); // masala clinging to the top
      col.convertSRGBToLinear(); // vertex colours are linear (output is sRGB)
      cols.push(col.r, col.g, col.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    return geo;
  })();
  const paneerMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.3 });

  // a liquid surface that exactly fills one section of a compartment plate (dal, curry ...)
  const sectionLiquid = (g, inSection, level, mtl) => {
    const f = g.userData.floorY; const dA = g.userData.depthAt; const S = mobile ? 0.03 : 0.018; const R0 = 1.5;
    const n = Math.round((2 * R0) / S); const pos = []; const uv = []; const idx = []; const id = new Map();
    const vid = (i, j) => {
      const k = i * 10000 + j; if (id.has(k)) return id.get(k);
      const x = -R0 + i * S; const z = -R0 + j * S;
      pos.push(x, level, z); uv.push(x * 0.6 + 0.5, z * 0.6 + 0.5); id.set(k, pos.length / 3 - 1); return id.get(k);
    };
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const x = -R0 + (i + 0.5) * S; const z = -R0 + (j + 0.5) * S;
        if (!inSection(x, z) || dA(x, z) <= 0 || f(x, z) > level + 0.02) continue;
        const a = vid(i, j); const b = vid(i + 1, j); const c = vid(i, j + 1); const d = vid(i + 1, j + 1);
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, mtl); o.receiveShadow = true;
    g.add(o);
    return o;
  };
  // salad slices with real looking flesh
  const sliceTex = (k, flesh, skin, seed) => cached(k, () => {
    const n = makeNoise(seed); const F = hex(flesh); const Sk = hex(skin); const Sd = hex(seed > 50 ? '#F2C66A' : '#C8DDA0');
    return toTex(shade(256, (x, y) => {
      const r = Math.hypot(x - 0.5, y - 0.5) * 2; const a = Math.atan2(y - 0.5, x - 0.5);
      if (r > 0.9) return mix3(Sk, [20, 40, 10], (n(x, y, 3, 8) - 0.5) * 0.6);
      let c = mix3(F, [255, 255, 255], (1 - r) * 0.25 + (n(x, y, 4, 6) - 0.5) * 0.25);
      const seedRing = Math.abs(r - 0.45) < 0.12 && Math.cos(a * 6) > 0.4;
      if (seedRing) c = mix3(c, Sd, 0.7);
      return c;
    }));
  });
  // full Indian thali in the 4CP plate: rice + roti in front, dal, paneer curry and salad behind
  const fillThali = (g) => {
    const f = g.userData.floorY;
    const cz = (x) => -0.06 + 0.13 * (x / 1.4) * (x / 1.4);
    const side = (ax, az, bx, bz, x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax);
    const backL = (x, z) => z < cz(x) && side(-0.24, -0.05, -0.9, -1.2, x, z) < 0;
    const backR = (x, z) => z < cz(x) && side(0.24, -0.05, 0.9, -1.2, x, z) > 0;
    const backM = (x, z) => z < cz(x) && !backL(x, z) && !backR(x, z);
    // dal: yellow, tadka (cumin, chilli), coriander leaves on top
    sectionLiquid(g, backL, 0.17, liquidMat(liquidTex('dal', '#D9A024', '#F3C64A', [['#4A2408', 70, 1.1], ['#A3290C', 30, 1.0]])));
    herbs(g, 9, (o) => { let x; let z; do { x = -1.3 + rnd() * 0.9; z = -1.2 + rnd() * 1.0; } while (!backL(x, z) || g.userData.depthAt(x, z) < 0.14); o.position.set(x, 0.175, z); });
    // paneer butter masala: orange gravy with a cream swirl
    sectionLiquid(g, backM, 0.165, liquidMat(liquidTex('gravy', '#A8361A', '#D4652A', [['#F6E2C2', 18, 1.6], ['#5A1806', 40, 0.9]])));
    [[-0.12, -0.5], [0.14, -0.62], [-0.05, -0.86], [0.16, -0.95], [-0.2, -0.72], [0.03, -0.36]].forEach(([x, z], i) => {
      const o = new THREE.Mesh(paneerGeo, paneerMat);
      o.position.set(x, 0.16, z); o.rotation.set(0.12 * ((i % 3) - 1), i * 0.9, 0.1 * ((i % 2) - 0.5)); g.add(o);
    });
    herbs(g, 6, (o) => { let x; let z; do { x = -0.4 + rnd() * 0.8; z = -1.1 + rnd() * 0.9; } while (!backM(x, z) || g.userData.depthAt(x, z) < 0.14); o.position.set(x, 0.175, z); });
    // salad: cucumber, tomato and onion
    const cuc = foodMat(sliceTex('cuc', '#DCEBB6', '#2F6418', 17), 0.35, { clearcoat: 0.6 });
    const tom = foodMat(sliceTex('tom', '#E2422C', '#B51A10', 77), 0.3, { clearcoat: 0.7 });
    [[0.7, -0.42, cuc, 0.12], [0.92, -0.62, cuc, 0.12], [0.62, -0.72, tom, 0.11], [0.86, -0.92, cuc, 0.11], [1.0, -0.38, tom, 0.1], [0.72, -0.98, tom, 0.1]].forEach(([x, z, mt, r], i) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 32), [foodMat(null, 0.5, { color: mt === cuc ? '#2F6418' : '#B51A10' }), mt, mt]);
      o.position.set(x, f(x, z) + 0.03 + i * 0.012, z); o.rotation.set(0.12 * ((i % 3) - 1), rnd() * 3, 0.1 * ((i % 2) - 0.5)); g.add(o);
    });
    const onion = new THREE.MeshPhysicalMaterial({ color: '#EBC8DA', roughness: 0.25, clearcoat: 0.8, transmission: 0 });
    [[0.8, -0.55, 0.085], [0.95, -0.8, 0.07], [0.68, -0.58, 0.06]].forEach(([x, z, r], i) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 32), onion); o.rotation.x = Math.PI / 2 + 0.15; o.position.set(x, f(x, z) + 0.09 + i * 0.02, z); g.add(o); });
    // lemon slice and a green chilli, as served with a thali
    const lem = foodMat(sliceTex('lemon', '#F6E58A', '#E9C21C', 88), 0.3, { clearcoat: 0.7 });
    const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 32), [foodMat(null, 0.45, { color: '#E9C21C' }), lem, lem]);
    ls.position.set(1.05, f(1.05, -0.62) + 0.1, -0.62); ls.rotation.set(0.35, 0, -0.25); g.add(ls);
    const chC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.26, 0, 0.02), new THREE.Vector3(-0.08, 0.012, -0.015), new THREE.Vector3(0.1, 0.008, 0.01), new THREE.Vector3(0.24, -0.006, 0.05)]);
    const chGeo = new THREE.TubeGeometry(chC, 24, 0.024, 10, false);
    { const p = chGeo.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const t = Math.min(1, Math.max(0, (v.x + 0.26) / 0.5)); const k = t > 0.75 ? 1 - (t - 0.75) * 3.2 : 1; v.y = (v.y - chC.getPoint(t).y) * k + chC.getPoint(t).y; v.z = (v.z - chC.getPoint(t).z) * k + chC.getPoint(t).z; p.setXYZ(i, v.x, v.y, v.z); } chGeo.computeVertexNormals(); }
    const chilli = new THREE.Mesh(chGeo, foodMat(null, 0.28, { color: '#2F7A1E', clearcoat: 0.9, clearcoatRoughness: 0.15 }));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.07, 8), foodMat(null, 0.6, { color: '#6B7A2A' }));
    stem.rotation.z = Math.PI / 2; stem.position.set(-0.29, 0, 0.02); chilli.add(stem);
    chilli.position.set(0.8, f(0.8, -0.28) + 0.06, -0.28); chilli.rotation.set(0, 0.35, 0.05); g.add(chilli);
    // rice (real grains) with a coriander leaf, two rotis leaning on each other
    const rice = grainMound(0.5, 0.42, 0.27, 1100, ['#FFFFFF', '#FFFCF4', '#FBF6EA', '#FFFFFF'], ['#F2ECDD', '#FFFFFF']);
    rice.position.set(-0.52, f(-0.52, 0.68) - 0.01, 0.68); g.add(rice);
    herbs(g, 3, (o, i) => o.position.set(-0.55 + i * 0.05, f(-0.52, 0.68) + 0.27, 0.66 + i * 0.03));
    const r1 = roti(0.4); r1.position.set(0.5, f(0.5, 0.66) + 0.03, 0.66); r1.rotation.set(0.1, 0.3, -0.16); g.add(r1);
    const r2 = roti(0.4); r2.position.set(0.64, f(0.64, 0.72) + 0.09, 0.76); r2.rotation.set(0.14, 1.2, -0.2); g.add(r2);
    return g;
  };
  // masala chai on top of a cup (radius of the cup at 88 % height), with a thin milk skin
  const drinkTop = (col) => {
    const r = CR0 + (CR1 - CR0) * 0.88 - 0.03;
    const t = cached('chai' + col, () => {
      const n = makeNoise(41); const C = hex(col); const Lt = mix3(C, [245, 225, 195], 0.45); const Dk = mix3(C, [70, 35, 10], 0.4);
      return toTex(shade(256, (x, y) => {
        const rr = Math.hypot(x - 0.5, y - 0.5) * 2;
        let c = mix3(Lt, C, Math.min(1, rr * 1.1));
        c = mix3(c, Dk, Math.max(0, rr - 0.85) * 5);
        return mix3(c, Lt, Math.max(0, n(x, y, 5, 4) - 0.55) * 1.5);
      }));
    });
    const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), liquidMat(t));
    o.rotation.x = -Math.PI / 2; o.position.y = 0.02 + CH * 0.88;
    return o;
  };
  // paper tissue (1 ply, quilted), folded in four
  const tissue = (w = 1.3) => {
    const t = cached('tissue', () => canvasTex(128, 128, (x) => {
      x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = 'rgba(120,130,140,0.35)'; x.lineWidth = 2;
      for (let i = -128; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke(); }
    }, 5));
    const m = new THREE.MeshPhysicalMaterial({ color: '#FBFBF8', roughness: 0.95, bumpMap: t, bumpScale: 0.02, map: t });
    const g = new THREE.Group();
    [0, 1].forEach((k) => { const o = box(w - k * 0.04, 0.012, w - k * 0.04, m, k * 0.02, 0.006 + k * 0.013, -k * 0.02); o.rotation.y = k * 0.03; g.add(o); });
    return g;
  };

  // ---------- plain round plate (6 / 7 / 9 / 10 / 11 / 12 inch, as in the catalogue) ----------
  // flat centre, curved wall, a raised bead ring, then a wide flat rim with a rolled edge. Thin pulp shell.
  // Depth follows the catalogue (12 inch: 302 mm wide, 24 mm deep). Soft shading is baked into vertex
  // colours (darker in the crease at the foot of the wall and inside the bead ring), so the shape reads
  // even under bright light instead of turning into a flat white disc.
  let rpMat = null;
  const roundPlateMat = () => rpMat || (rpMat = mat('#F0EEE7', 0.82, {
    clearcoat: 0, envMapIntensity: 0.62, vertexColors: true, bumpMap: fibreTex(), bumpScale: 0.012,
  }));
  const roundPlate = (m) => {
    const top = [
      [0, 0.03], [0.6, 0.03], [0.86, 0.032], [0.93, 0.04], [0.99, 0.06], [1.04, 0.095], [1.09, 0.14], [1.13, 0.185],
      [1.17, 0.218], [1.2, 0.236], [1.23, 0.245], [1.26, 0.243], [1.29, 0.232], [1.32, 0.228], [1.4, 0.234],
      [1.47, 0.243], [1.51, 0.252], [1.535, 0.255], [1.55, 0.248], [1.556, 0.232],
    ];
    const T = 0.024;
    const under = top.slice(0, -1).reverse().map(([r, y]) => [Math.max(r - 0.006, 0), y - T]);
    const mesh = lathe([...top, ...under], m && m.isMaterial ? m : roundPlateMat());
    const g = mesh.geometry;
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const dip = (r, c, w, k) => k * Math.exp(-(((r - c) / w) ** 2));
    for (let i = 0; i < pos.count; i += 1) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i));
      // 1 = full colour; crease at the wall foot, shade inside the bead ring, slight light lift on the rim
      let v = 1 - dip(r, 0.95, 0.08, 0.16) - dip(r, 1.12, 0.06, 0.06) - dip(r, 1.3, 0.035, 0.1) - dip(r, 0, 0.9, 0.04);
      if (r > 1.33) v += 0.02;
      colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = Math.min(1, v);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return mesh;
  };

  // ---------- cutlery: flat paper pulp, lying in the x/y plane, length along y, centred ----------
  // 1 unit of length = 1/2.2 of the cutlery. The outlines are taken from the product photos.
  const CL = 2.2;
  const ext = (shape, depth = 0.04) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3, curveSegments: 14 });
    geo.translate(0, 0, -depth / 2);
    return geo;
  };
  const HW = 0.09; // half width of the handle
  const handleBottom = (s) => { s.moveTo(-HW, -CL / 2 + HW); s.absarc(0, -CL / 2 + HW, HW, Math.PI, Math.PI * 2, false); };

  const spoon = (c) => {
    const m = asMat(c);
    const g = new THREE.Group();
    const bw = 0.2; const bh = 0.285; const yc = CL / 2 - bh - 0.012;
    const s = new THREE.Shape();
    handleBottom(s);
    s.lineTo(HW, yc - 0.5);
    s.bezierCurveTo(HW, yc - 0.34, bw, yc - 0.3, bw, yc);
    s.absellipse(0, yc, bw, bh, 0, Math.PI, false);
    s.bezierCurveTo(-bw, yc - 0.3, -HW, yc - 0.34, -HW, yc - 0.5);
    s.lineTo(-HW, -CL / 2 + HW);
    const hole = new THREE.Path();
    hole.absellipse(0, yc, bw - 0.035, bh - 0.035, 0, Math.PI * 2, true);
    s.holes.push(hole);
    g.add(new THREE.Mesh(ext(s), m));
    // the dished bowl: a shallow cap that fills the hole
    const th = 1.15;
    const cap = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, th);
    cap.rotateX(-Math.PI / 2); // pole points back (-z)
    const er = Math.sin(th);
    cap.scale((bw - 0.02) / er, (bh - 0.02) / er, 0.1 / (1 - Math.cos(th)));
    cap.rotateZ(0);
    const bowlM = new THREE.Mesh(cap, m);
    bowlM.position.set(0, yc, 0.002);
    g.add(bowlM);
    return g;
  };

  const fork = (c) => {
    const m = asMat(c);
    const yt = CL / 2; const tw = 0.036; const ys = yt - 0.46; const hx = 0.162;
    const cx = [0.125, 0, -0.125];
    const s = new THREE.Shape();
    handleBottom(s);
    s.lineTo(HW, -0.18);
    s.bezierCurveTo(HW, 0.0, hx + 0.004, 0.1, hx, 0.26);
    s.lineTo(cx[0] + tw, yt - tw);
    cx.forEach((x, i) => {
      s.absarc(x, yt - tw, tw, 0, Math.PI, false);
      if (i < 2) { s.lineTo(x - tw, ys); s.lineTo(cx[i + 1] + tw, ys); s.lineTo(cx[i + 1] + tw, yt - tw); }
    });
    s.lineTo(-hx, 0.26);
    s.bezierCurveTo(-hx - 0.004, 0.1, -HW, 0.0, -HW, -0.18);
    s.lineTo(-HW, -CL / 2 + HW);
    return new THREE.Group().add(new THREE.Mesh(ext(s), m));
  };

  const knife = (c) => {
    const m = asMat(c);
    const s0 = CL / 1290; // photo pixels -> units
    const P = (x, y) => new THREE.Vector2((x - 350) * s0, (1335 - y) * s0);
    const s = new THREE.Shape();
    // bottom, rounded end of the handle
    s.moveTo(P(292, 1425).x, P(292, 1425).y);
    s.absarc(P(349, 1425).x, P(349, 1425).y, 57 * s0, Math.PI, Math.PI * 2, false);
    s.lineTo(P(406, 880).x, P(406, 880).y);
    // handle widens into the blade
    s.bezierCurveTo(P(406, 790).x, P(406, 790).y, P(480, 700).x, P(480, 700).y, P(478, 560).x, P(478, 560).y);
    // serrated cutting edge
    const A = P(478, 560); const B = P(342, 215);
    const dx = B.x - A.x; const dy = B.y - A.y; const len = Math.hypot(dx, dy);
    const nx = dy / len; const ny = -dx / len; // pointing to the right / outside
    const N = 13;
    for (let i = 1; i <= N; i++) {
      const t0 = (i - 0.5) / N; const t1 = i / N;
      s.lineTo(A.x + dx * t0 + nx * 0.016, A.y + dy * t0 + ny * 0.016);
      s.lineTo(A.x + dx * t1, A.y + dy * t1);
    }
    // rounded tip, then the straight back of the knife
    s.quadraticCurveTo(P(298, 190).x, P(298, 190).y, P(298, 235).x, P(298, 235).y);
    s.lineTo(P(292, 1425).x, P(292, 1425).y);
    // same length (158 mm) and the same baseline as the spoon and fork
    const geo = ext(s, 0.036);
    geo.computeBoundingBox();
    const bb = geo.boundingBox; const k = CL / (bb.max.y - bb.min.y);
    geo.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, 0);
    geo.scale(k, k, 1);
    geo.translate(0, -CL / 2, 0);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, m));
    return g;
  };
  const trayPlain = (m) => box(2.6, 0.12, 1.8, m, 0, 0.06, 0);

  // Dona square bowl (105 x 105 mm): rounded square, tapered walls, flat rim that rolls over, flat floor
  const dona = (m) => {
    const W = 1.6; const R = 0.34; const H = 0.56;
    const g = new THREE.Group();
    g.add(sweepRR(W, W, R, [
      [0.27, 0.0], [0.2, 0.12], [0.1, H - 0.08], [0.06, H - 0.01], [0.0, H + 0.01], [-0.06, H + 0.02], [-0.085, H + 0.045],
      [-0.07, H + 0.07], [-0.02, H + 0.07], [0.08, H + 0.05], [0.12, H + 0.0], [0.15, H - 0.08], [0.25, 0.15], [0.3, 0.05],
    ], m));
    g.add(flatRR(W - 0.6, W - 0.6, Math.max(R - 0.3, 0.06), 0.05, m));
    g.add(flatRR(W - 0.54, W - 0.54, Math.max(R - 0.27, 0.06), 0.0, m));
    return g;
  };

  // ice-cream / dessert spoon (95 mm): short straight handle, flat square paddle with rounded corners
  const iceSpoon = (c) => {
    const m = asMat(c);
    const L = CL * 95 / 158; const y0 = -L / 2; const y1 = L / 2;
    const hw = 0.075; const pw = 0.16; const cr = 0.06;
    const s = new THREE.Shape();
    s.moveTo(-hw, y0 + hw);
    s.absarc(0, y0 + hw, hw, Math.PI, Math.PI * 2, false);
    s.lineTo(hw, y1 - 0.42);
    s.bezierCurveTo(hw, y1 - 0.34, pw, y1 - 0.34, pw, y1 - 0.24);
    s.lineTo(pw, y1 - cr);
    s.quadraticCurveTo(pw, y1, pw - cr, y1);
    s.lineTo(-pw + cr, y1);
    s.quadraticCurveTo(-pw, y1, -pw, y1 - cr);
    s.lineTo(-pw, y1 - 0.24);
    s.bezierCurveTo(-pw, y1 - 0.34, -hw, y1 - 0.34, -hw, y1 - 0.42);
    s.lineTo(-hw, y0 + hw);
    return new THREE.Group().add(new THREE.Mesh(ext(s, 0.034), m));
  };

  // ---------- restaurant table (the "Why SPOONLY" table scene) ----------
  // round dark-walnut table top, varnished: warped grain lines along one direction, darker pores,
  // a satin clear coat that catches the studio light. Top surface at y = 0, thickness th below it.
  const woodTex = () => cached('wood', () => {
    const n = makeNoise(53); const m = makeNoise(71);
    const dark = hex('#2E1A0E'); const mid = hex('#5A3519'); const light = hex('#8A5A30');
    return toTex(shade(S_TEX, (x, y) => {
      const warp = n(x, y, 4, 2) * 0.55;
      const g = 0.5 + 0.5 * Math.sin((y + warp) * Math.PI * 2 * 14); // grain lines
      const fine = m(x * 0.25, y * 4, 3, 16); // long fine streaks along the grain
      let c = mix3(dark, mid, g * 0.8 + fine * 0.3);
      c = mix3(c, light, Math.max(0, n(x * 0.5, y, 3, 3) - 0.55) * 1.4); // lighter heartwood patches
      if (fine < 0.32) c = mix3(c, dark, (0.32 - fine) * 2.2); // pores
      return c;
    }));
  });
  const woodTable = (r = 4, th = 0.2) => {
    const t = woodTex();
    const top = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.22, bumpMap: t, bumpScale: 0.006, envMapIntensity: 0.9 });
    const edge = new THREE.MeshPhysicalMaterial({ map: t, color: '#8C7A6A', roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 });
    const g = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.99, th, mobile ? 64 : 120), [edge, top, edge]);
    slab.position.y = -th / 2;
    g.add(slab);
    // soft rounded lip on the top edge
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.015, 0.02, 8, mobile ? 64 : 120), edge);
    lip.rotation.x = Math.PI / 2; lip.position.y = -0.02;
    g.add(lip);
    return g;
  };
  // woven rattan charger under the thali: concentric rows of cane crossed by spokes (basket weave)
  const chargerTex = () => cached('charger', () => {
    const n = makeNoise(29);
    const cane = hex('#C9A066'); const shadow = hex('#7A5428'); const hi = hex('#E3C28C');
    return toTex(shade(S_TEX, (x, y) => {
      const dx = x - 0.5; const dy = y - 0.5; const r = Math.hypot(dx, dy) * 2; const a = Math.atan2(dy, dx);
      const ring = Math.sin(r * Math.PI * 2 * 26);
      const spoke = Math.sin(a * 56 + (ring > 0 ? 0 : Math.PI / 2));
      const over = ring * 0.5 + 0.5;
      let c = mix3(shadow, cane, Math.min(1, Math.abs(spoke) * 0.6 + over * 0.6));
      c = mix3(c, hi, Math.max(0, over - 0.75) * 2);
      if (r > 0.93) c = mix3(cane, shadow, 0.35 + Math.abs(Math.sin(a * 90)) * 0.35); // bound rim
      const k = (n(x, y, 3, 8) - 0.5) * 30;
      return [c[0] + k, c[1] + k * 0.8, c[2] + k * 0.5];
    }));
  });
  const charger = (r = 1.85) => {
    const t = chargerTex();
    const m = new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 0.02, roughness: 0.8, envMapIntensity: 0.6 });
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, mobile ? 64 : 96), [m, m, m]);
    o.position.y = 0.015;
    return o;
  };
  // drinking glass with water: thick clear base, thin wall, water with a meniscus. Base at y = 0.
  const waterGlass = () => {
    const g = new THREE.Group();
    const H = 1.05; const R0 = 0.3; const R1 = 0.37; const T = 0.022; const B = 0.12;
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#F4FBFF', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false });
    const out = [[0, 0], [R0 - 0.02, 0], [R0, 0.02], [R1, H], [R1 - T, H + 0.004], [R0 - T + (R1 - R0) * (B / H), B], [0, B]];
    const wall = lathe(out, glassM); wall.renderOrder = 2; g.add(wall);
    const lvl = 0.72;
    const rAt = (y) => R0 - T - 0.004 + (R1 - R0) * (y / H);
    const waterM = new THREE.MeshPhysicalMaterial({ color: '#CFEAF2', roughness: 0.02, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(rAt(lvl), rAt(B), lvl - B, mobile ? 32 : 48, 1, true), waterM);
    water.position.y = B + (lvl - B) / 2; water.renderOrder = 1; g.add(water);
    const surf = new THREE.Mesh(new THREE.CircleGeometry(rAt(lvl), mobile ? 32 : 48), new THREE.MeshPhysicalMaterial({ color: '#E8F6FA', roughness: 0.01, transparent: true, opacity: 0.45, clearcoat: 1, envMapIntensity: 2, depthWrite: false }));
    surf.rotation.x = -Math.PI / 2; surf.position.y = lvl; surf.renderOrder = 1; g.add(surf);
    g.userData.noShadow = true;
    return g;
  };

  return { mat, pulp, paper, platePulp, lathe, box, plate, ribs, compartment, photoCompartment, bowl, dona, cup, ripple, double, glass, clamshell, spoon, fork, knife, iceSpoon, tray: trayPlain, roundPlate, fillThali, tissue, liquidTex, liquidMat, woodTable, charger, waterGlass };
}

// Single object (or a small group) for the product page 3D view. Centred around the origin.
// variant = the product name (used to pick the right compartment plate: 4CP, 2 CP square ...)
export function buildViewer(type, kit, color, pal, variant = '') {
  const g = new THREE.Group();
  const M = (c) => kit.mat(c, 0.38);
  const P = (c) => kit.pulp(c);
  const put = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); g.add(o); return o; };

  if (type === 'plate') {
    for (let i = 0; i < 4; i++) put(kit.plate(P(i % 2 ? pal[3] : color)), 0, i * 0.22 - 0.4, 0);
    g.rotation.x = 0.5;
  } else if (type === 'compartment') {
    const v = plateVariant(variant);
    const sq = v.startsWith('sq');
    put(kit.photoCompartment(v, (import.meta.env && import.meta.env.BASE_URL) || '/'), 0, sq ? -0.3 : -0.2, 0, sq ? 1.25 : 1);
    g.rotation.x = sq ? 0.8 : 0.85;
  } else if (type === 'clamshell') {
    put(kit.clamshell(M(color)), 0, -0.5, 0, 1.0);
    g.rotation.x = 0.5;
  } else if (type === 'bowl') {
    put(kit.bowl(P(color), '#A86500'), -0.55, -0.1, -0.4, 1.1);
    put(kit.bowl(P(color)), 0.95, -0.55, 0.7, 0.8);
    g.rotation.x = 0.65;
  } else if (type === 'dona') {
    put(kit.dona(P(color)), 0, -0.2, 0, 1.5);
    g.rotation.x = 0.6;
  } else if (type === 'cup') {
    put(kit.cup(P('#FFFFFF')), -0.7, -0.8, 0, 1.5);
    put(kit.cup(P('#FFFFFF')), 0.8, -0.8, 0.2, 1.5);
    g.rotation.x = 0.25;
  } else if (type === 'ripple') {
    put(kit.ripple(), -0.7, -0.8, 0, 1.55);
    put(kit.ripple(), 0.85, -0.8, 0.2, 1.55);
    g.rotation.x = 0.22;
  } else if (type === 'double') {
    put(kit.double(null, color === 'green' || !color ? LOGO_GREEN : undefined), -0.7, -0.8, 0, 1.55);
    put(kit.double(null, color === 'green' || !color ? LOGO_GREEN : undefined), 0.85, -0.8, 0.2, 1.55);
    g.rotation.x = 0.22;
  } else if (type === 'cutlery') {
    const w = P(PULP_WHITE);
    put(kit.spoon(w), -0.95, 0, 0).rotation.z = 0.08;
    put(kit.fork(w), 0, 0, 0);
    put(kit.knife(w), 0.95, 0, 0).rotation.z = -0.08;
    g.scale.setScalar(1.15);
    g.rotation.x = -0.95;
  } else {
    put(kit.tray(M(color)), 0, -0.6, 0);
    for (let i = 0; i < 3; i++) { const k = put(kit.knife(P(PULP_WHITE)), -0.8 + i * 0.5, 0.05 + i * 0.12, 0); k.rotation.set(-Math.PI / 2, i * 0.4, 0.1); }
    g.rotation.x = 0.45;
  }
  return g;
}