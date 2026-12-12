import * as THREE from 'three';

// Reads the brand colours that were chosen in Admin -> Theme & Fonts (CSS variables)
export function readBrand() {
  const cs = getComputedStyle(document.documentElement);
  const get = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { blue: get('--blue', '#17A8CE'), green: get('--green', '#9BBA33'), orange: get('--orange', '#F28B30'), ink: get('--ink', '#07090D'), white: '#ffffff' };
}

// Creates renderer, scene, camera, lights and reflections. Used by the home scene and the product viewer.
export function createStage(container, { alpha = false, mobile = false, camZ = 11, fog = true } = {}) {
  const brand = readBrand();
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.outputEncoding = THREE.sRGBEncoding;
  R.toneMappingExposure = 1.15;

  const S = new THREE.Scene();
  if (!alpha) {
    S.background = new THREE.Color(brand.ink);
    if (fog) S.fog = new THREE.Fog(new THREE.Color(brand.ink), 14, 34);
  }
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  cam.position.set(0, 0, camZ);

  S.add(new THREE.HemisphereLight(0xffffff, 0x223344, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 6); S.add(key);
  const l1 = new THREE.PointLight(new THREE.Color(brand.blue), 2.2, 30); l1.position.set(-6, 2, 4); S.add(l1);
  const l2 = new THREE.PointLight(new THREE.Color(brand.orange), 2.2, 30); l2.position.set(6, -2, 4); S.add(l2);
  const l3 = new THREE.PointLight(new THREE.Color(brand.green), 1.6, 30); l3.position.set(0, 5, -3); S.add(l3);

  // soft studio reflections for the glossy surfaces
  const envS = new THREE.Scene();
  envS.background = new THREE.Color(0x222831);
  [[0, 8, 0, 10, 0.2, 10, 3], [8, 2, 0, 0.2, 6, 8, 2.2], [-8, 2, 2, 0.2, 6, 8, 1.2], [0, 2, -8, 12, 5, 0.2, 1.6], [0, -3, 6, 10, 0.2, 4, 0.8]].forEach((a) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(a[6], a[6], a[6]) }));
    m.position.set(a[0], a[1], a[2]);
    envS.add(m);
  });
  const pmrem = new THREE.PMREMGenerator(R);
  S.environment = pmrem.fromScene(envS, 0.03).texture;

  const fit = (w, h) => {
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };

  const dispose = () => {
    S.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    if (S.environment) S.environment.dispose();
    pmrem.dispose();
    R.dispose();
    canvas.remove();
  };

  return { R, S, cam, canvas, brand, fit, dispose };
}
