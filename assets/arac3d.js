// 3 Bay Teknoloji — 3B araç keşfi (Three.js). Araç modelleri kodla çizilir; dış model dosyası yoktur.
// Araç tipi uyum testinden (arac-tipi olayı) ya da bölümdeki düğmelerden seçilir; content/arac3d.json noktaları belirler.
import * as THREE from './three/three.module.min.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

export function baslat(kok, veri) {
  const tuval = kok.querySelector('.a3-tuval');
  const sahneKutu = kok.querySelector('.a3-sahne');
  const noktaKatmani = kok.querySelector('.a3-noktalar');
  const panel = kok.querySelector('.a3-panel');
  const liste = kok.querySelector('.a3-liste');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { kok.classList.add('a3-yok'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const sahne = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const kamera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const kameraUzak = new THREE.Vector3(10.2, 5.4, 10.2);
  kamera.position.copy(kameraUzak);
  const bakis = new THREE.Vector3(0, 1.7, 0), bakisHedef = bakis.clone();

  // ışıklar: aurora renkli kenar ışıkları
  sahne.add(new THREE.HemisphereLight(0xbfb4ff, 0x150a3d, 0.9));
  const ana = new THREE.DirectionalLight(0xffffff, 1.6); ana.position.set(6, 10, 7); sahne.add(ana);
  const mor = new THREE.DirectionalLight(0x7b3bff, 2.2); mor.position.set(-8, 4, -6); sahne.add(mor);
  const turkuaz = new THREE.DirectionalLight(0x13bfd9, 1.8); turkuaz.position.set(8, 3, -8); sahne.add(turkuaz);

  // zemin: parlayan disk, halkalar ve dönen tarama dilimi
  const dokuDaire = (ic, dis) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, ic); r.addColorStop(1, dis); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const zemin = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshBasicMaterial({ map: dokuDaire('rgba(91,46,240,0.55)', 'rgba(21,10,61,0)'), transparent: true, depthWrite: false }));
  zemin.rotation.x = -Math.PI / 2; sahne.add(zemin);
  const golgeDoku = dokuDaire('rgba(5,2,20,0.75)', 'rgba(5,2,20,0)');
  const halkaMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  [[4.6, 0x13bfd9], [6.2, 0x7b3bff]].forEach(([r, c]) => { const h = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 128), halkaMat(c)); h.rotation.x = -Math.PI / 2; h.position.y = 0.02; sahne.add(h); });
  const tarama = new THREE.Mesh(new THREE.RingGeometry(1.2, 6.2, 64, 1, 0, 0.7), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  tarama.rotation.x = -Math.PI / 2; tarama.position.y = 0.03; sahne.add(tarama);

  // malzemeler
  const M = {
    beyaz: new THREE.MeshStandardMaterial({ color: 0xf4f3fb, metalness: 0.25, roughness: 0.35 }),
    kasa: new THREE.MeshStandardMaterial({ color: 0xe6e3f3, metalness: 0.3, roughness: 0.45 }),
    sari: new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.3, roughness: 0.32 }),
    koyu: new THREE.MeshStandardMaterial({ color: 0x1c1838, metalness: 0.5, roughness: 0.55 }),
    lastik: new THREE.MeshStandardMaterial({ color: 0x0d0b18, metalness: 0.1, roughness: 0.9 }),
    jant: new THREE.MeshStandardMaterial({ color: 0xc9c6dc, metalness: 0.9, roughness: 0.25 }),
    cam: new THREE.MeshStandardMaterial({ color: 0x0b1030, metalness: 0.95, roughness: 0.08, emissive: 0x16205a, emissiveIntensity: 0.35 }),
    serit: new THREE.MeshStandardMaterial({ color: 0x5b2ef0, metalness: 0.4, roughness: 0.3, emissive: 0x3d2bb0, emissiveIntensity: 0.6 }),
    serit2: new THREE.MeshStandardMaterial({ color: 0x13bfd9, metalness: 0.4, roughness: 0.3, emissive: 0x0e8fb0, emissiveIntensity: 0.6 }),
    far: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff6ff, emissiveIntensity: 2 }),
    stop: new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff2244, emissiveIntensity: 1.2 }),
  };
  const depoMat = () => new THREE.MeshStandardMaterial({ color: 0xcfcbe2, metalness: 0.85, roughness: 0.25, emissive: 0xffb020, emissiveIntensity: 0 });
  const kutu = (ust, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); ust.add(o); return o; };
  const yuvarlak = (ust, w, h, d, r, m, x, y, z) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); o.position.set(x, y, z); ust.add(o); return o; };
  const teker = (ust, x, z, r = 0.56, en = 0.46) => {
    const t = new THREE.Group(); t.position.set(x, r, z);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(r, r, en, 40), M.lastik); l.rotation.x = Math.PI / 2; t.add(l);
    const j = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.57, r * 0.57, en + 0.02, 24), M.jant); j.rotation.x = Math.PI / 2; t.add(j);
    ust.add(t); return t;
  };
  const golgeEkle = (g, uzun, en) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(uzun, en), new THREE.MeshBasicMaterial({ map: golgeDoku, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = 0.01; g.add(s); };
  const menteseKapi = (ust, w, h, m, x, y, z, eksenX) => { // dikey menteşeli kapı: menteşe x noktasında
    const p = new THREE.Group(); p.position.set(x, y, z); ust.add(p);
    kutu(p, w, h, 0.06, m, eksenX * w / 2, 0, 0); return p;
  };

  // ---- Araç modelleri: her biri { g, noktalar: {id: {p, n}}, merkezY, depo?, damper?, piston?, kapi? } döndürür ----
  const MODEL = {
    belediye() {
      const g = new THREE.Group(); golgeEkle(g, 9, 3.4);
      kutu(g, 7.4, 0.32, 1.4, M.koyu, -0.15, 0.95, 0);
      kutu(g, 0.22, 0.38, 2.3, M.koyu, 4.02, 1.05, 0);
      kutu(g, 0.2, 0.3, 2.2, M.koyu, -3.78, 1.0, 0);
      kabinCiz(g, 2.95);
      const depo = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.15, 32), depoMat()); depo.rotation.z = Math.PI / 2; depo.position.set(1.45, 0.98, 0.98); g.add(depo);
      [2.9, -1.55, -2.85].forEach(x => [-1, 1].forEach(s => teker(g, x, s * 1.02)));
      const damper = new THREE.Group(); damper.position.set(-3.6, 1.2, 0); g.add(damper);
      kutu(damper, 4.65, 0.14, 2.35, M.kasa, 2.32, 0.07, 0);
      [-1, 1].forEach(s => {
        kutu(damper, 4.65, 1.35, 0.1, M.kasa, 2.32, 0.78, s * 1.17);
        for (let i = 0; i < 6; i++) kutu(damper, 0.09, 1.3, 0.06, M.beyaz, 0.35 + i * 0.78, 0.8, s * 1.24);
        kutu(damper, 4.65, 0.1, 0.16, M.serit, 2.32, 1.47, s * 1.17);
      });
      kutu(damper, 0.12, 1.75, 2.35, M.kasa, 4.6, 0.98, 0);
      kutu(damper, 0.6, 0.08, 2.35, M.kasa, 4.85, 1.82, 0);
      kutu(damper, 0.1, 1.35, 2.25, M.kasa, 0.02, 0.78, 0);
      kutu(g, 4.4, 0.18, 1.1, M.koyu, -1.35, 1.12, 0);
      const piston = kutu(g, 0.12, 0.7, 0.12, M.jant, 0.4, 1.35, 0);
      return { g, depo, damper, piston, merkezY: 1.7, noktalar: {
        gps: { p: [3.0, 3.12, 0], n: [0, 1, 0] }, kamera: { p: [3.93, 2.62, 0], n: [0.75, 0, 0.66] },
        takograf: { p: [2.85, 1.95, 1.17], n: [0, 0, 1] }, surucu: { p: [3.2, 1.85, -1.17], n: [0, 0, -1] },
        canbus: { p: [4.02, 1.3, 0.45], n: [0.8, 0, 0.6] }, yakit: { p: [1.45, 0.98, 1.32], n: [0, 0, 1] },
        damper: { p: [-3.5, 1.35, 1.2], n: [-0.7, 0, 0.7] } } };
    },
    tir() {
      const g = new THREE.Group(); golgeEkle(g, 10, 3.4);
      kutu(g, 3.2, 0.32, 1.4, M.koyu, 2.4, 0.95, 0);                 // çekici şasisi
      kutu(g, 0.22, 0.38, 2.3, M.koyu, 4.02, 1.05, 0);
      kabinCiz(g, 2.95, 0.35);
      kutu(g, 1.0, 0.12, 1.6, M.koyu, 1.1, 1.18, 0);                  // beşinci teker
      const depo = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.95, 32), depoMat()); depo.rotation.z = Math.PI / 2; depo.position.set(1.65, 0.98, 0.98); g.add(depo);
      // dorse
      yuvarlak(g, 6.4, 2.75, 2.45, 0.08, M.kasa, -1.75, 2.62, 0);
      [-1, 1].forEach(s => {
        kutu(g, 6.3, 0.16, 0.03, M.serit, -1.75, 1.45, s * 1.235);
        kutu(g, 6.3, 0.07, 0.03, M.serit2, -1.75, 1.3, s * 1.235);
        kutu(g, 0.06, 0.14, 0.3, M.stop, -4.97, 1.2, s * 0.9);
      });
      kutu(g, 5.6, 0.22, 1.2, M.koyu, -2.1, 1.12, 0);
      yuvarlak(g, 0.35, 1.1, 1.7, 0.08, M.koyu, 1.6, 3.2, 0);          // soğutma ünitesi
      [-0.4, 0, 0.4].forEach(z => kutu(g, 0.03, 0.8, 0.08, M.jant, 1.79, 3.2, z));
      kutu(g, 0.3, 0.6, 0.1, M.jant, 0.2, 0.75, 0.9);                 // destek ayağı
      [-2.9, -3.75].forEach(x => [-1, 1].forEach(s => teker(g, x, s * 1.02)));
      [2.9, 1.0].forEach(x => [-1, 1].forEach(s => teker(g, x, s * 1.02)));
      // arka kapılar: sağ kanat açılır
      kutu(g, 0.06, 2.6, 1.2, M.beyaz, -4.97, 2.62, -0.61);
      const kapi = menteseKapi(g, 1.2, 2.6, M.beyaz, -4.98, 2.62, 1.22, -1); kapi.children[0].rotation.y = Math.PI / 2; kapi.children[0].position.set(0, 0, -0.6);
      return { g, depo, kapi: { o: kapi, eksen: 'y', aci: 1.9 }, merkezY: 1.9, noktalar: {
        gps: { p: [3.0, 3.47, 0], n: [0, 1, 0] }, kamera: { p: [3.93, 2.97, 0], n: [0.75, 0, 0.66] },
        takograf: { p: [2.85, 2.3, 1.17], n: [0, 0, 1] }, surucu: { p: [3.2, 2.2, -1.17], n: [0, 0, -1] },
        canbus: { p: [4.02, 1.3, 0.45], n: [0.8, 0, 0.6] }, yakit: { p: [1.65, 0.98, 1.32], n: [0, 0, 1] },
        dorse: { p: [-5.0, 2.7, 0.55], n: [-0.85, 0, 0.5] }, sicaklik: { p: [-2.2, 3.1, 1.24], n: [0, 0, 1] } } };
    },
    otobus() {
      const g = new THREE.Group(); golgeEkle(g, 10, 3.4);
      yuvarlak(g, 8.8, 2.75, 2.45, 0.3, M.beyaz, 0, 1.92, 0);
      yuvarlak(g, 2.2, 0.35, 1.6, 0.1, M.kasa, -0.8, 3.42, 0);        // klima ünitesi
      kutu(g, 0.05, 1.55, 2.1, M.cam, 4.41, 2.35, 0);                // ön cam
      kutu(g, 0.05, 0.9, 2.0, M.cam, -4.41, 2.55, 0);                // arka cam
      [-1, 1].forEach(s => {
        for (let i = 0; i < 6; i++) kutu(g, 1.05, 0.92, 0.04, M.cam, -3.55 + i * 1.2, 2.5, s * 1.23);
        kutu(g, 8.6, 0.14, 0.03, M.serit, 0, 1.55, s * 1.23);
        kutu(g, 8.6, 0.07, 0.03, M.serit2, 0, 1.4, s * 1.23);
        kutu(g, 0.06, 0.16, 0.42, M.far, 4.42, 1.05, s * 0.85);
        kutu(g, 0.06, 0.2, 0.3, M.stop, -4.42, 1.1, s * 0.9);
      });
      kutu(g, 0.95, 2.1, 0.04, M.koyu, 3.55, 1.6, 1.235);            // kapı boşluğu
      const kapi = menteseKapi(g, 0.9, 2.0, M.cam, 3.1, 1.6, 1.25, 1);
      [3.0, -2.6].forEach(x => [-1, 1].forEach(s => teker(g, x, s * 1.02, 0.55)));
      return { g, kapi: { o: kapi, eksen: 'y', aci: -1.4 }, merkezY: 1.9, noktalar: {
        gps: { p: [0.6, 3.31, 0], n: [0, 1, 0] }, kamera: { p: [4.43, 2.85, 0], n: [0.85, 0, 0.5] },
        takograf: { p: [4.43, 1.75, -0.55], n: [0.8, 0, -0.6] }, surucu: { p: [3.4, 2.5, -1.24], n: [0, 0, -1] },
        canbus: { p: [4.43, 1.2, 0.45], n: [0.8, 0, 0.6] }, kapi: { p: [3.55, 1.6, 1.25], n: [0, 0, 1] },
        acil: { p: [-1.2, 2.5, 1.25], n: [0, 0, 1] } } };
    },
    minibus() { return minibusCiz(true, M.beyaz); },
    servis() { return minibusCiz(true, M.sari, true); },
    kamyonet() { return minibusCiz(false, M.beyaz); },
    taksi() { return otomobilCiz(true); },
    otomobil() { return otomobilCiz(false); },
  };

  function kabinCiz(g, x, yukari = 0) {
    const kabin = yuvarlak(g, 1.95, 2.05 + yukari, 2.3, 0.2, M.beyaz, x, 2.1 + yukari / 2, 0);
    kutu(g, 0.05, 0.85, 2.0, M.cam, x + 0.98, 2.5 + yukari, 0);
    [-1, 1].forEach(s => {
      kutu(g, 0.95, 0.72, 0.04, M.cam, x + 0.2, 2.5 + yukari, s * 1.16);
      kutu(g, 1.85, 0.12, 0.03, M.serit, x, 1.62, s * 1.16);
      kutu(g, 1.85, 0.06, 0.03, M.serit2, x, 1.5, s * 1.16);
      kutu(g, 0.06, 0.16, 0.4, M.far, x + 1.17, 1.45, s * 0.82);
      kutu(g, 0.5, 0.05, 0.25, M.koyu, x + 0.6, 2.98 + yukari, s * 1.2);
      kutu(g, 0.06, 0.4, 0.2, M.cam, x + 0.87, 2.75 + yukari, s * 1.32);
    });
    kutu(g, 0.06, 0.55, 1.4, M.koyu, x + 1.01, 1.55, 0);
    const egzoz = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.4 + yukari, 16), M.jant); egzoz.position.set(x - 1.07, 2.6 + yukari / 2, -0.95); g.add(egzoz);
    return kabin;
  }

  // minibüs / okul servisi / panelvan: model ölçüsünde çizilir, sahnede 1.3 kat büyütülür
  function minibusCiz(camli, govdeMat, okul) {
    const g = new THREE.Group(), i = new THREE.Group(); i.scale.setScalar(1.3); g.add(i); golgeEkle(g, 8.6, 3.2);
    yuvarlak(i, 4.9, 2.35, 1.95, 0.22, govdeMat, -0.55, 1.75, 0);   // gövde
    yuvarlak(i, 1.25, 1.0, 1.9, 0.2, govdeMat, 2.3, 1.05, 0);       // motor kaputu
    kutu(i, 0.05, 0.95, 1.7, M.cam, 1.93, 2.3, 0);                  // ön cam
    [-1, 1].forEach(s => {
      kutu(i, 0.75, 0.7, 0.04, M.cam, 1.45, 2.2, s * 0.98);          // sürücü / yolcu camı
      if (camli) for (let k = 0; k < 4; k++) kutu(i, 0.85, 0.7, 0.04, M.cam, -2.45 + k * 0.95, 2.25, s * 0.98);
      kutu(i, 6.0, 0.1, 0.03, okul ? M.koyu : M.serit, -0.05, 1.2, s * 0.98);
      kutu(i, 6.0, 0.05, 0.03, okul ? M.koyu : M.serit2, -0.05, 1.08, s * 0.98);
      kutu(i, 0.05, 0.14, 0.35, M.far, 2.93, 1.25, s * 0.68);
      kutu(i, 0.05, 0.3, 0.14, M.stop, -3.0, 1.6, s * 0.85);
    });
    kutu(i, 0.05, 0.3, 1.3, M.koyu, 2.93, 0.85, 0);                 // tampon
    if (okul) { kutu(i, 0.04, 0.32, 1.3, M.koyu, -3.01, 2.55, 0); }   // arka "OKUL TAŞITI" levhası yeri
    [2.2, -2.0].forEach(x => [-1, 1].forEach(s => teker(i, x, s * 0.88, 0.42, 0.32)));
    let kapi, noktaKapi;
    if (camli) { // kayar yan kapı: dışarı ve geriye kayar
      kapi = new THREE.Group(); kapi.position.set(0.45, 1.75, 0.99); i.add(kapi);
      kutu(kapi, 1.0, 2.0, 0.05, govdeMat, 0, 0, 0); kutu(kapi, 0.85, 0.7, 0.03, M.cam, 0, 0.45, 0.03);
      noktaKapi = { p: [0.58, 2.1, 1.3], n: [0, 0, 1] };
    } else { // panelvan: arka yük kapısı
      kapi = menteseKapi(i, 0.95, 2.0, govdeMat, -3.02, 1.75, 0.95, -1); kapi.children[0].rotation.y = Math.PI / 2; kapi.children[0].position.set(0, 0, -0.475);
      kutu(i, 0.05, 2.0, 0.95, govdeMat, -3.02, 1.75, -0.48);
      noktaKapi = { p: [-3.95, 2.3, 0.55], n: [-0.85, 0, 0.5] };
    }
    const depo = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), depoMat()); depo.rotation.x = Math.PI / 2; depo.position.set(-2.3, 1.45, 1.0); i.add(depo);
    return { g, depo, kapi: { o: kapi, eksen: camli ? 'kay' : 'y', aci: camli ? 0 : 1.9 }, merkezY: 1.9, noktalar: {
      gps: { p: [-0.7, 3.8, 0], n: [0, 1, 0] }, kamera: { p: [2.85, 3.0, 0], n: [0.8, 0, 0.6] },
      surucu: { p: [1.9, 2.85, -1.29], n: [0, 0, -1] }, canbus: { p: [3.85, 1.4, 0.4], n: [0.8, 0, 0.6] },
      kapi: noktaKapi, acil: { p: [-1.9, 2.9, 1.29], n: [0, 0, 1] }, yakit: { p: [-3.0, 1.9, 1.32], n: [0, 0, 1] }, sicaklik: { p: [-1.2, 2.6, 1.29], n: [0, 0, 1] } } };
  }

  // binek otomobil / taksi: 1.6 kat büyütülür
  function otomobilCiz(taksi) {
    const g = new THREE.Group(), i = new THREE.Group(); i.scale.setScalar(1.6); g.add(i); golgeEkle(g, 8.2, 3.2);
    const m = taksi ? M.sari : M.beyaz;
    yuvarlak(i, 4.6, 0.72, 1.82, 0.22, m, 0, 0.72, 0);              // alt gövde
    yuvarlak(i, 2.3, 0.64, 1.6, 0.24, m, -0.15, 1.36, 0);            // kabin
    kutu(i, 0.04, 0.44, 1.36, M.cam, 1.0, 1.36, 0);                 // ön cam
    kutu(i, 0.04, 0.4, 1.3, M.cam, -1.3, 1.38, 0);                  // arka cam
    [-1, 1].forEach(s => {
      kutu(i, 0.92, 0.4, 0.03, M.cam, 0.4, 1.4, s * 0.8);            // ön yan cam
      kutu(i, 0.82, 0.4, 0.03, M.cam, -0.66, 1.4, s * 0.8);          // arka yan cam
      kutu(i, 4.3, 0.06, 0.03, taksi ? M.koyu : M.serit, 0, 0.62, s * 0.915);
      kutu(i, 0.05, 0.12, 0.38, M.far, 2.3, 0.82, s * 0.6);
      kutu(i, 0.05, 0.12, 0.38, M.stop, -2.3, 0.85, s * 0.6);
      kutu(i, 0.18, 0.1, 0.12, m, 0.85, 1.15, s * 0.98);              // ayna
    });
    if (taksi) {
      yuvarlak(i, 0.62, 0.2, 0.3, 0.05, M.beyaz, -0.15, 1.78, 0);
      [-1, 1].forEach(s => kutu(i, 0.5, 0.1, 0.02, M.koyu, -0.15, 1.78, s * 0.155));
    }
    [1.45, -1.45].forEach(x => [-1, 1].forEach(s => teker(i, x, s * 0.8, 0.36, 0.26)));
    return { g, merkezY: 1.4, noktalar: {
      gps: { p: [-0.6, 2.85, 0], n: [0, 1, 0] }, kamera: { p: [1.45, 2.3, 0], n: [0.75, 0, 0.66] },
      surucu: { p: [0.4, 2.1, -1.3], n: [0, 0, -1] }, canbus: { p: [3.7, 1.1, 0.35], n: [0.8, 0, 0.6] },
      acil: { p: [-0.9, 2.1, 1.3], n: [0, 0, 1] }, durdurma: { p: [2.4, 1.3, 1.48], n: [0.2, 0, 1] } } };
  }

  // efektler (seçili modelin içine taşınır)
  const efekt = new THREE.Group();
  const sinyal = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = Math.PI / 2; efekt.add(m); return m; });
  const gorus = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  gorus.rotation.z = Math.PI / 2; efekt.add(gorus);
  const acilIsik = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const acilHale = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 48), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  efekt.add(acilIsik, acilHale);
  const parcacikSay = 60, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(parcacikSay * 3), pHiz = new Float32Array(parcacikSay);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const parcacik = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x7fe6f5, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); efekt.add(parcacik);
  const parcacikKur = p => { for (let i = 0; i < parcacikSay; i++) { pPos[i * 3] = p.x + (Math.random() - .5) * .3; pPos[i * 3 + 1] = p.y + Math.random() * 3; pPos[i * 3 + 2] = p.z + (Math.random() - .5) * .3; pHiz[i] = .6 + Math.random() * .9; } pGeo.attributes.position.needsUpdate = true; };

  const arac = new THREE.Group(); sahne.add(arac);
  const modeller = {};
  let model = null, modelAd = null, noktalar = {}, ids = [], giris = 1;

  // durum
  let aktif = null, donus = -0.55, donusHedef = donus, surukle = null, sonEtkilesim = 0, turZaman = 0, turSira = 0, damperAci = 0, kapiAci = 0, gorunur = false, t0 = performance.now();
  const turSure = 5200;
  arac.rotation.y = donus;

  const metin = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function aracSec(ad) {
    if (!veri.araclar[ad] || ad === modelAd) return;
    modelAd = ad;
    if (model) arac.remove(model.g);
    model = modeller[ad] || (modeller[ad] = MODEL[ad]());
    arac.add(model.g); model.g.add(efekt);
    giris = sakin ? 1 : 0.55;
    damperAci = kapiAci = 0;
    // noktalar ve liste
    const tanim = veri.araclar[ad];
    ids = tanim.noktalar.filter(id => model.noktalar[id] && veri.noktalar[id]);
    noktaKatmani.innerHTML = ''; noktalar = {};
    ids.forEach((id, i) => {
      const d = model.noktalar[id], v = veri.noktalar[id];
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'a3-nokta'; btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true');
      btn.innerHTML = `<span>${i + 1}</span><em>${metin(v.ad)}</em>`;
      btn.addEventListener('click', () => sec(id, true));
      noktaKatmani.appendChild(btn);
      noktalar[id] = { v, btn, yerel: new THREE.Vector3(...d.p), normal: new THREE.Vector3(...d.n).normalize() };
    });
    liste.innerHTML = ids.map((id, i) => `<li><button type="button" data-a3="${id}" aria-pressed="false"><span class="a3-no">${i + 1}</span><span><b>${metin(veri.noktalar[id].ad)}</b><small>${metin(veri.noktalar[id].kisa)}</small></span></button></li>`).join('');
    // efekt konumları (noktalar sahne biriminde; efekt grubu modelin kökünde)
    const gps = noktalar.gps.yerel, kam = noktalar.kamera.yerel;
    sinyal.forEach(m => m.position.set(gps.x, gps.y + 0.08, gps.z));
    gorus.position.set(kam.x + 2.6, kam.y - 0.5, 0);
    // başlık ve düğmeler
    const ad2 = kok.querySelector('.a3-ad'); if (ad2) ad2.textContent = tanim.baslik;
    kok.querySelectorAll('[data-a3arac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a3arac === ad));
    kok.dataset.arac = ad;
    turSira = 0; aktif = null;
    sec(ids[0], false); aktif = null;
    listeYenile();
    sonEtkilesim = performance.now() - 5000;
  }

  function listeYenile() { liste.querySelectorAll('[data-a3]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a3 === aktif)); }

  function sec(id, kullanici) {
    if (kullanici) sonEtkilesim = performance.now();
    const n = noktalar[id]; if (!n) return;
    aktif = id;
    listeYenile();
    Object.values(noktalar).forEach(o => o.btn.classList.toggle('aktif', o === n));
    panel.innerHTML = `<p class="a3-panel-no">${ids.indexOf(id) + 1} / ${ids.length}</p><h3>${metin(n.v.ad)}</h3><p>${metin(n.v.metin)}</p><a href="${metin(n.v.baglanti)}">Ayrıntılı bilgi →</a>`;
    panel.classList.remove('gir'); void panel.offsetWidth; panel.classList.add('gir');
    // aracı, noktanın yüzü kameraya bakacak şekilde döndür
    if (Math.abs(n.normal.y) < 0.9) {
      const kameraAci = Math.atan2(kamera.position.x, kamera.position.z), normalAci = Math.atan2(n.normal.x, n.normal.z);
      let hedef = kameraAci - normalAci;
      while (hedef - donus > Math.PI) hedef -= Math.PI * 2;
      while (hedef - donus < -Math.PI) hedef += Math.PI * 2;
      donusHedef = hedef;
    }
    if (n.v.efekt === 'veri' || n.v.efekt === 'soguk') parcacikKur(n.yerel);
    parcacik.material.color.set(n.v.efekt === 'soguk' ? 0xbfe9ff : 0x7fe6f5); parcacik.material.size = n.v.efekt === 'soguk' ? 0.13 : 0.09;
    if (n.v.efekt === 'acil') { acilIsik.position.copy(n.yerel).addScaledVector(n.normal, 0.25); acilHale.position.copy(acilIsik.position); acilHale.lookAt(acilIsik.position.clone().add(n.normal)); }
  }

  // sürükleyerek döndürme
  tuval.addEventListener('pointerdown', e => { surukle = { x: e.clientX, r: donusHedef }; tuval.setPointerCapture(e.pointerId); sonEtkilesim = performance.now(); kok.classList.add('a3-surukleniyor'); });
  tuval.addEventListener('pointermove', e => { if (!surukle) return; donusHedef = surukle.r + (e.clientX - surukle.x) * 0.009; sonEtkilesim = performance.now(); });
  const birak = () => { surukle = null; kok.classList.remove('a3-surukleniyor'); };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  liste.addEventListener('click', e => {
    const b = e.target.closest('[data-a3]'); if (!b) return;
    sec(b.dataset.a3, true);
    const r = sahneKutu.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) sahneKutu.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'center' });
  });

  // boyut
  let mesafe = 1;
  const boyutla = () => {
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    renderer.setSize(w, h, false); kamera.aspect = w / h;
    kamera.fov = 30;
    if (w >= 560) kamera.setViewOffset(w, h, -w * 0.08, h * 0.02, w, h); else kamera.setViewOffset(w, h, 0, h * 0.2, w, h);
    mesafe = kamera.aspect < 1.25 ? Math.min(2.3, 1.25 / kamera.aspect * 1.05) : 1;
    kamera.updateProjectionMatrix();
  };
  new ResizeObserver(boyutla).observe(sahneKutu); boyutla();

  const gecici = new THREE.Vector3(), dunyaNormal = new THREE.Vector3(), kameraYon = new THREE.Vector3(), yon = new THREE.Vector3();
  function kare(simdi) {
    if (!gorunur) return;
    requestAnimationFrame(kare);
    const dt = Math.min((simdi - t0) / 1000, 0.05); t0 = simdi;
    const t = simdi / 1000;
    if (!sakin && simdi - sonEtkilesim > 8000) {
      if (simdi - turZaman > turSure) { turZaman = simdi; sec(ids[turSira++ % ids.length], false); }
    }
    if (!surukle && !aktif && !sakin) donusHedef += dt * 0.12;
    donus += (donusHedef - donus) * (surukle ? 0.35 : 0.06);
    arac.rotation.y = donus;
    // yeni araç gelince yaylanarak büyür
    giris += (1 - giris) * 0.12; arac.scale.setScalar(giris); arac.position.y = (1 - giris) * 1.5;
    tarama.rotation.z = -t * 0.6;
    const n = aktif && noktalar[aktif];
    const my = model.merkezY;
    if (n) { gecici.copy(n.yerel).applyMatrix4(model.g.matrixWorld); bakisHedef.set(gecici.x * 0.35, my - 0.2 + gecici.y * 0.2, gecici.z * 0.35); }
    else bakisHedef.set(0, my, 0);
    bakis.lerp(bakisHedef, 0.05);
    const yakin = (n ? 0.94 : 1) * mesafe;
    kamera.position.lerp(gecici.copy(kameraUzak).multiplyScalar(yakin), 0.04);
    kamera.lookAt(bakis);
    const e = n ? n.v.efekt : '';
    sinyal.forEach((m, i) => { const k = ((t * 0.8 + i / 3) % 1); m.scale.setScalar(0.4 + k * 2.6); m.material.opacity = e === 'sinyal' ? (1 - k) * 0.9 : 0; });
    gorus.material.opacity += ((e === 'gorus' ? 0.22 + Math.sin(t * 3) * 0.06 : 0) - gorus.material.opacity) * 0.1;
    if (model.depo) model.depo.material.emissiveIntensity += ((e === 'yakit' ? 0.5 + Math.sin(t * 4) * 0.35 : 0) - model.depo.material.emissiveIntensity) * 0.12;
    parcacik.material.opacity += ((e === 'veri' || e === 'soguk' ? 0.9 : 0) - parcacik.material.opacity) * 0.1;
    if (e === 'soguk') { for (let i = 0; i < parcacikSay; i++) { pPos[i * 3 + 1] -= pHiz[i] * dt * 0.9; pPos[i * 3 + 2] = n.yerel.z + 0.3 + Math.sin(t * 2 + i) * 0.25; if (pPos[i * 3 + 1] < n.yerel.y - 1.6) pPos[i * 3 + 1] = n.yerel.y + 1.2; } pGeo.attributes.position.needsUpdate = true; }
    if (e === 'veri') { for (let i = 0; i < parcacikSay; i++) { pPos[i * 3 + 1] += pHiz[i] * dt * 1.6; if (pPos[i * 3 + 1] > n.yerel.y + 3.2) pPos[i * 3 + 1] = n.yerel.y; } pGeo.attributes.position.needsUpdate = true; }
    const nabiz = (Math.sin(t * 6) * 0.5 + 0.5);
    acilIsik.material.opacity += ((e === 'acil' ? 0.45 + nabiz * 0.55 : 0) - acilIsik.material.opacity) * 0.2;
    const hk = (t * 1.2) % 1; acilHale.scale.setScalar(1 + hk * 4); acilHale.material.opacity = e === 'acil' ? (1 - hk) * 0.8 : 0;
    if (model.damper) {
      const hedef = e === 'damper' ? (Math.sin(t * 1.1) * 0.5 + 0.5) * 0.85 : 0;
      damperAci += (hedef - damperAci) * 0.06;
      model.damper.rotation.z = damperAci;
      model.piston.scale.y = 1 + damperAci * 2.4; model.piston.position.y = 1.35 + damperAci * 0.8; model.piston.rotation.z = damperAci * 0.6;
    }
    if (model.kapi) {
      const hedef = e === 'kapi' ? Math.min(1, Math.max(0, Math.sin(t * 1.3) * 0.8 + 0.5)) : 0;
      kapiAci += (hedef - kapiAci) * 0.08;
      const k = model.kapi;
      if (k.eksen === 'kay') { k.o.position.z = 0.99 + Math.min(kapiAci * 3, 1) * 0.1; k.o.position.x = 0.45 - Math.max(0, kapiAci * 1.3 - 0.3) * 1.05; }
      else k.o.rotation.y = kapiAci * k.aci;
    }
    renderer.render(sahne, kamera);
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    kamera.getWorldDirection(kameraYon);
    Object.values(noktalar).forEach(o => {
      gecici.copy(o.yerel).applyMatrix4(model.g.matrixWorld);
      dunyaNormal.copy(o.normal).applyQuaternion(arac.quaternion);
      const bakiyor = dunyaNormal.dot(yon.subVectors(kamera.position, gecici).normalize()) > -0.05;
      gecici.project(kamera);
      o.btn.style.transform = `translate(${(gecici.x * 0.5 + 0.5) * w}px, ${(-gecici.y * 0.5 + 0.5) * h}px)`;
      o.btn.classList.toggle('arkada', !bakiyor);
    });
  }
  new IntersectionObserver(([g]) => { const once = gorunur; gorunur = g.isIntersecting; if (gorunur && !once) { t0 = performance.now(); requestAnimationFrame(kare); } }, { threshold: 0.05 }).observe(sahneKutu);
  kok.classList.add('a3-hazir');
  aracSec(veri.araclar[kok.dataset.arac] ? kok.dataset.arac : veri.varsayilan);
  return { aracSec };
}
