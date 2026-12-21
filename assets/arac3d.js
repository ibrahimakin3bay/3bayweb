// 3 Bay Teknoloji — 3B araç keşfi (Three.js). Kamyon modeli kodla çizilir; dış model dosyası yoktur.
import * as THREE from './three/three.module.min.js';
import { RoundedBoxGeometry } from './three/RoundedBoxGeometry.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const NOKTALAR = {
  gps:      { p: [3.0, 3.12, 0],      n: [0, 1, 0] },
  kamera:   { p: [3.93, 2.62, 0],     n: [0.75, 0, 0.66] },
  takograf: { p: [2.85, 1.95, 1.17],  n: [0, 0, 1] },
  surucu:   { p: [3.2, 1.85, -1.17],  n: [0, 0, -1] },
  canbus:   { p: [4.02, 1.3, 0.45],   n: [0.8, 0, 0.6] },
  yakit:    { p: [1.45, 0.98, 1.32],  n: [0, 0, 1] },
  damper:   { p: [-3.5, 1.35, 1.2],   n: [-0.7, 0, 0.7] },
};

export function baslat(kok, veri) {
  const tuval = kok.querySelector('.a3-tuval');
  const sahneKutu = kok.querySelector('.a3-sahne');
  const noktaKatmani = kok.querySelector('.a3-noktalar');
  const panel = kok.querySelector('.a3-panel');
  const listeDugmeleri = [...kok.querySelectorAll('[data-a3]')];
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { kok.classList.add('a3-yok'); return; }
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
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), new THREE.MeshBasicMaterial({ map: dokuDaire('rgba(5,2,20,0.75)', 'rgba(5,2,20,0)'), transparent: true, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.y = 0.01;
  const halkaMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  [[4.6, 0x13bfd9], [6.2, 0x7b3bff]].forEach(([r, c]) => { const h = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 128), halkaMat(c)); h.rotation.x = -Math.PI / 2; h.position.y = 0.02; sahne.add(h); });
  const tarama = new THREE.Mesh(new THREE.RingGeometry(1.2, 6.2, 64, 1, 0, 0.7), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  tarama.rotation.x = -Math.PI / 2; tarama.position.y = 0.03; sahne.add(tarama);

  // malzemeler
  const M = {
    beyaz: new THREE.MeshStandardMaterial({ color: 0xf4f3fb, metalness: 0.25, roughness: 0.35 }),
    kasa: new THREE.MeshStandardMaterial({ color: 0xe6e3f3, metalness: 0.3, roughness: 0.45 }),
    koyu: new THREE.MeshStandardMaterial({ color: 0x1c1838, metalness: 0.5, roughness: 0.55 }),
    lastik: new THREE.MeshStandardMaterial({ color: 0x0d0b18, metalness: 0.1, roughness: 0.9 }),
    jant: new THREE.MeshStandardMaterial({ color: 0xc9c6dc, metalness: 0.9, roughness: 0.25 }),
    cam: new THREE.MeshStandardMaterial({ color: 0x0b1030, metalness: 0.95, roughness: 0.08, emissive: 0x16205a, emissiveIntensity: 0.35 }),
    serit: new THREE.MeshStandardMaterial({ color: 0x5b2ef0, metalness: 0.4, roughness: 0.3, emissive: 0x3d2bb0, emissiveIntensity: 0.6 }),
    serit2: new THREE.MeshStandardMaterial({ color: 0x13bfd9, metalness: 0.4, roughness: 0.3, emissive: 0x0e8fb0, emissiveIntensity: 0.6 }),
    far: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff6ff, emissiveIntensity: 2 }),
    stop: new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff2244, emissiveIntensity: 1.2 }),
  };
  const kutu = (w, h, d, m, x, y, z, ust = arac) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); ust.add(o); return o; };

  const arac = new THREE.Group(); sahne.add(arac); arac.add(golge);
  // şasi ve tamponlar
  kutu(7.4, 0.32, 1.4, M.koyu, -0.15, 0.95, 0);
  kutu(0.22, 0.38, 2.3, M.koyu, 4.02, 1.05, 0);
  kutu(0.2, 0.3, 2.2, M.koyu, -3.78, 1.0, 0);
  // kabin
  const kabin = new THREE.Mesh(new RoundedBoxGeometry(1.95, 2.05, 2.3, 4, 0.2), M.beyaz); kabin.position.set(2.95, 2.1, 0); arac.add(kabin);
  kutu(0.05, 0.85, 2.0, M.cam, 3.93, 2.5, 0);                    // ön cam
  [-1, 1].forEach(s => {
    kutu(0.95, 0.72, 0.04, M.cam, 3.15, 2.5, s * 1.16);          // yan cam
    kutu(1.85, 0.12, 0.03, M.serit, 2.95, 1.62, s * 1.16);        // aurora şeridi
    kutu(1.85, 0.06, 0.03, M.serit2, 2.95, 1.5, s * 1.16);
    kutu(0.06, 0.16, 0.4, M.far, 4.12, 1.45, s * 0.82);          // farlar
    kutu(0.06, 0.14, 0.3, M.stop, -3.9, 1.05, s * 0.9);           // stoplar
    kutu(0.5, 0.05, 0.25, M.koyu, 3.55, 2.98, s * 1.2);           // ayna kolu
    kutu(0.06, 0.4, 0.2, M.cam, 3.82, 2.75, s * 1.32);           // ayna
  });
  kutu(0.06, 0.55, 1.4, M.koyu, 3.96, 1.55, 0);                   // ızgara
  const egzoz = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.4, 16), M.jant); egzoz.position.set(1.88, 2.6, -0.95); arac.add(egzoz);
  // yakıt deposu
  const depo = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.15, 32), new THREE.MeshStandardMaterial({ color: 0xcfcbe2, metalness: 0.85, roughness: 0.25, emissive: 0xffb020, emissiveIntensity: 0 }));
  depo.rotation.z = Math.PI / 2; depo.position.set(1.45, 0.98, 0.98); arac.add(depo);
  // tekerlekler
  const tekerlekler = [];
  [2.9, -1.55, -2.85].forEach(x => [-1, 1].forEach(s => {
    const t = new THREE.Group(); t.position.set(x, 0.56, s * 1.02);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.46, 40), M.lastik); l.rotation.x = Math.PI / 2; t.add(l);
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.48, 24), M.jant); j.rotation.x = Math.PI / 2; t.add(j);
    arac.add(t); tekerlekler.push(t);
  }));
  // damper kasası: arka alt menteşede döner
  const damper = new THREE.Group(); damper.position.set(-3.6, 1.2, 0); arac.add(damper);
  kutu(4.65, 0.14, 2.35, M.kasa, 2.32, 0.07, 0, damper);           // taban
  [-1, 1].forEach(s => {
    kutu(4.65, 1.35, 0.1, M.kasa, 2.32, 0.78, s * 1.17, damper);    // yan duvar
    for (let i = 0; i < 6; i++) kutu(0.09, 1.3, 0.06, M.beyaz, 0.35 + i * 0.78, 0.8, s * 1.24, damper); // nervürler
    kutu(4.65, 0.1, 0.16, M.serit, 2.32, 1.47, s * 1.17, damper);    // üst kenar
  });
  kutu(0.12, 1.75, 2.35, M.kasa, 4.6, 0.98, 0, damper);             // ön duvar
  kutu(0.6, 0.08, 2.35, M.kasa, 4.85, 1.82, 0, damper);             // kabin koruma
  kutu(0.1, 1.35, 2.25, M.kasa, 0.02, 0.78, 0, damper);             // arka kapak
  kutu(4.4, 0.18, 1.1, M.koyu, -1.35, 1.12, 0);                    // alt şasi
  const piston = kutu(0.12, 0.7, 0.12, M.jant, 0.4, 1.35, 0);       // hidrolik piston

  // sensör noktaları için yardımcılar
  const noktalar = {};
  veri.forEach((v, i) => {
    const d = NOKTALAR[v.id]; if (!d) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'a3-nokta'; btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true');
    btn.innerHTML = `<span>${i + 1}</span><em>${v.ad}</em>`;
    btn.addEventListener('click', () => sec(v.id, true));
    noktaKatmani.appendChild(btn);
    noktalar[v.id] = { ...d, v, btn, yerel: new THREE.Vector3(...d.p), normal: new THREE.Vector3(...d.n).normalize() };
  });

  // efektler
  const efekt = new THREE.Group(); arac.add(efekt);
  const sinyal = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.set(3.0, 3.2, 0); efekt.add(m); return m; });
  const gorus = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x13bfd9, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  gorus.rotation.z = Math.PI / 2; gorus.position.set(6.45, 2.0, 0); efekt.add(gorus);
  const parcacikSay = 60, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(parcacikSay * 3), pHiz = new Float32Array(parcacikSay);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const parcacik = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x7fe6f5, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); efekt.add(parcacik);
  const parcacikKur = p => { for (let i = 0; i < parcacikSay; i++) { pPos[i * 3] = p.x + (Math.random() - .5) * .3; pPos[i * 3 + 1] = p.y + Math.random() * 3; pPos[i * 3 + 2] = p.z + (Math.random() - .5) * .3; pHiz[i] = .6 + Math.random() * .9; } pGeo.attributes.position.needsUpdate = true; };

  // durum
  let aktif = null, donus = -0.55, donusHedef = donus, surukle = null, sonEtkilesim = 0, turZaman = 0, turSira = 0, damperAci = 0, gorunur = false, t0 = performance.now();
  const turSure = 5200;
  arac.rotation.y = donus;

  function sec(id, kullanici) {
    if (kullanici) sonEtkilesim = performance.now();
    aktif = id;
    const n = noktalar[id];
    listeDugmeleri.forEach(b => b.setAttribute('aria-pressed', b.dataset.a3 === id));
    Object.values(noktalar).forEach(o => o.btn.classList.toggle('aktif', o === n));
    panel.innerHTML = `<p class="a3-panel-no">${Object.keys(noktalar).indexOf(id) + 1} / ${Object.keys(noktalar).length}</p><h3>${n.v.ad}</h3><p>${n.v.metin}</p><a href="${n.v.baglanti}">Ayrıntılı bilgi →</a>`;
    panel.classList.remove('gir'); void panel.offsetWidth; panel.classList.add('gir');
    // aracı, noktanın yüzü kameraya bakacak şekilde döndür
    if (Math.abs(n.normal.y) < 0.9) {
      const kameraAci = Math.atan2(kamera.position.x, kamera.position.z), normalAci = Math.atan2(n.normal.x, n.normal.z);
      let hedef = kameraAci - normalAci;
      while (hedef - donus > Math.PI) hedef -= Math.PI * 2;
      while (hedef - donus < -Math.PI) hedef += Math.PI * 2;
      donusHedef = hedef;
    }
    if (n.v.efekt === 'veri') parcacikKur(n.yerel);
  }

  // sürükleyerek döndürme
  tuval.addEventListener('pointerdown', e => { surukle = { x: e.clientX, r: donusHedef }; tuval.setPointerCapture(e.pointerId); sonEtkilesim = performance.now(); kok.classList.add('a3-surukleniyor'); });
  tuval.addEventListener('pointermove', e => { if (!surukle) return; donusHedef = surukle.r + (e.clientX - surukle.x) * 0.009; sonEtkilesim = performance.now(); });
  const birak = () => { surukle = null; kok.classList.remove('a3-surukleniyor'); };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  listeDugmeleri.forEach(b => b.addEventListener('click', () => {
    sec(b.dataset.a3, true);
    const r = sahneKutu.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) sahneKutu.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'center' });
  }));

  // boyut
  let mesafe = 1;
  const boyutla = () => {
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    renderer.setSize(w, h, false); kamera.aspect = w / h;
    kamera.fov = 30;
    // aracı açıklama panelinin karşısına kaydır: masaüstünde sağa, telefonda yukarı
    if (w >= 560) kamera.setViewOffset(w, h, -w * 0.08, h * 0.02, w, h); else kamera.setViewOffset(w, h, 0, h * 0.2, w, h);
    mesafe = kamera.aspect < 1.25 ? Math.min(2.3, 1.25 / kamera.aspect * 1.05) : 1;
    kamera.updateProjectionMatrix();
  };
  new ResizeObserver(boyutla).observe(sahneKutu); boyutla();

  const gecici = new THREE.Vector3(), dunyaNormal = new THREE.Vector3(), kameraYon = new THREE.Vector3();
  function kare(simdi) {
    if (!gorunur) return;
    requestAnimationFrame(kare);
    const dt = Math.min((simdi - t0) / 1000, 0.05); t0 = simdi;
    const t = simdi / 1000;
    // otomatik tur: kullanıcı 8 sn dokunmazsa sırayla noktaları gezer
    if (!sakin && simdi - sonEtkilesim > 8000) {
      if (simdi - turZaman > turSure) { turZaman = simdi; const ids = Object.keys(noktalar); sec(ids[turSira++ % ids.length], false); }
    }
    if (!surukle && !aktif && !sakin) donusHedef += dt * 0.12;
    donus += (donusHedef - donus) * (surukle ? 0.35 : 0.06);
    arac.rotation.y = donus;
    tarama.rotation.z = -t * 0.6;
    // kamera noktaya biraz yaklaşır
    const n = aktif && noktalar[aktif];
    if (n) { gecici.copy(n.yerel).applyMatrix4(arac.matrixWorld); bakisHedef.set(gecici.x * 0.35, 1.5 + gecici.y * 0.2, gecici.z * 0.35); }
    else bakisHedef.set(0, 1.7, 0);
    bakis.lerp(bakisHedef, 0.05);
    const yakin = (n ? 0.94 : 1) * mesafe;
    kamera.position.lerp(gecici.copy(kameraUzak).multiplyScalar(yakin), 0.04);
    kamera.lookAt(bakis);
    // efektler
    const e = n ? n.v.efekt : '';
    sinyal.forEach((m, i) => { const k = ((t * 0.8 + i / 3) % 1); m.scale.setScalar(0.4 + k * 2.6); m.material.opacity = e === 'sinyal' ? (1 - k) * 0.9 : 0; });
    gorus.material.opacity += ((e === 'gorus' ? 0.22 + Math.sin(t * 3) * 0.06 : 0) - gorus.material.opacity) * 0.1;
    depo.material.emissiveIntensity += ((e === 'yakit' ? 0.5 + Math.sin(t * 4) * 0.35 : 0) - depo.material.emissiveIntensity) * 0.12;
    parcacik.material.opacity += ((e === 'veri' ? 0.9 : 0) - parcacik.material.opacity) * 0.1;
    if (e === 'veri') { for (let i = 0; i < parcacikSay; i++) { pPos[i * 3 + 1] += pHiz[i] * dt * 1.6; if (pPos[i * 3 + 1] > n.yerel.y + 3.2) pPos[i * 3 + 1] = n.yerel.y; } pGeo.attributes.position.needsUpdate = true; }
    const damperHedef = e === 'damper' ? (Math.sin(t * 1.1) * 0.5 + 0.5) * 0.85 : 0;
    damperAci += (damperHedef - damperAci) * 0.06;
    damper.rotation.z = damperAci;
    piston.scale.y = 1 + damperAci * 2.4; piston.position.y = 1.35 + damperAci * 0.8; piston.rotation.z = damperAci * 0.6;
    renderer.render(sahne, kamera);
    // HTML noktaları ekrana yansıt
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    kamera.getWorldDirection(kameraYon);
    Object.values(noktalar).forEach(o => {
      gecici.copy(o.yerel);
      gecici.applyMatrix4(arac.matrixWorld);
      dunyaNormal.copy(o.normal).applyQuaternion(arac.quaternion);
      const bakiyor = dunyaNormal.dot(new THREE.Vector3().subVectors(kamera.position, gecici).normalize()) > -0.05;
      gecici.project(kamera);
      o.btn.style.transform = `translate(${(gecici.x * 0.5 + 0.5) * w}px, ${(-gecici.y * 0.5 + 0.5) * h}px)`;
      o.btn.classList.toggle('arkada', !bakiyor);
    });
  }
  new IntersectionObserver(([g]) => { const once = gorunur; gorunur = g.isIntersecting; if (gorunur && !once) { t0 = performance.now(); requestAnimationFrame(kare); } }, { threshold: 0.05 }).observe(sahneKutu);
  kok.classList.add('a3-hazir');
  sec(veri[0].id, false); aktif = null; // panel ilk noktayla dolsun, araç serbest dönsün
  sonEtkilesim = performance.now() - 5000;
}
