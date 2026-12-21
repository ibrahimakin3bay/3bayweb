// 3 Bay Teknoloji — sayfa etkileşimleri (bağımlılık yok)
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Mobil menü
  const menuBtn = $('.menu-btn'), nav = $('.nav');
  if (menuBtn && nav) menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  // Filtre çipleri: <div data-filter="hedefId"> içindeki .chip[data-value]
  $$('[data-filter]').forEach(group => {
    const target = document.getElementById(group.dataset.filter);
    const chips = $$('.chip', group);
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
      const v = chip.dataset.value;
      $$('[data-cat]', target).forEach(el => { el.hidden = v !== 'Tümü' && el.dataset.cat !== v; });
      const counter = document.querySelector(`[data-count-for="${group.dataset.filter}"]`);
      if (counter) counter.textContent = $$('[data-cat]:not([hidden])', target).length + ' ' + counter.dataset.suffix;
    }));
  });

  // Sekmeler: <div data-tabs="grup"> .chip[data-tab] ↔ [data-panel-of="grup"][data-panel]
  $$('[data-tabs]').forEach(group => {
    const name = group.dataset.tabs;
    const chips = $$('.chip', group);
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-selected', c === chip));
      $$(`[data-panel-of="${name}"]`).forEach(p => { p.hidden = p.dataset.panel !== chip.dataset.tab; });
    }));
  });

  // Ana sayfa giriş sahnesi: gerçek kamera görüntüleri sırayla, algılama noktasından açılarak geçer
  const sahne = $('[data-sahne]');
  if (sahne) {
    const medya = $('.sahne-medya', sahne), katmanlar = $$('.sahne-katman', sahne);
    const dugmeler = $$('[data-git]', sahne), fiiller = $$('.fiiller>span', sahne);
    const tarama = $('.tarama', sahne), govde = $('.algi-govde', sahne), kart = $('.algi-kart', sahne);
    const SURE = 5600, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, f = 0, zaman = null, bas = 0, kalan = SURE, adimZ = [];
    const durak = new Set();
    const merkez = k => {
      const n = $('.nisan', k).getBoundingClientRect(), m = medya.getBoundingClientRect();
      k.style.setProperty('--cx', (n.left + n.width / 2 - m.left) + 'px');
      k.style.setProperty('--cy', (n.top + n.height / 2 - m.top) + 'px');
    };
    const kartYaz = k => {
      const d = k.dataset;
      kart.style.setProperty('--renk', k.style.getPropertyValue('--renk'));
      $('[data-hud]', sahne).textContent = d.kam;
      govde.classList.add('degis');
      adimZ.forEach(clearTimeout); adimZ = [];
      setTimeout(() => {
        $('[data-kart-kam]', sahne).textContent = d.kam;
        $('[data-kart-baslik]', sahne).textContent = d.baslik;
        $('[data-kart-aciklama]', sahne).textContent = d.aciklama;
        const ol = $('[data-kart-adim]', sahne);
        ol.innerHTML = d.adimlar.split('|').map(t => `<li>${t}</li>`).join('');
        govde.classList.remove('degis');
        $$('li', ol).forEach((li, n) => adimZ.push(setTimeout(() => li.classList.add('ok'), sakin ? 0 : 700 + n * 750)));
      }, 300);
    };
    const oynat = () => { clearTimeout(zaman); if (durak.size) return; bas = performance.now(); zaman = setTimeout(() => git(i + 1), kalan); };
    const durdur = neden => { durak.add(neden); if (zaman) { clearTimeout(zaman); zaman = null; kalan -= performance.now() - bas; } sahne.classList.add('durdu'); };
    const devam = neden => { durak.delete(neden); if (!durak.size) { sahne.classList.remove('durdu'); oynat(); } };
    function git(n, ilk) {
      n = (n + katmanlar.length) % katmanlar.length;
      const eski = katmanlar[i], yeni = katmanlar[n];
      if (!ilk && n !== i) {
        katmanlar.forEach(k => k.classList.remove('cikis', 'giris'));
        eski.classList.remove('aktif'); eski.classList.add('cikis');
        merkez(yeni);
        yeni.classList.add('aktif', 'giris');
        setTimeout(() => eski.classList.remove('cikis'), 1200);
        const eskiF = fiiller[f]; f = (f + 1) % fiiller.length;
        eskiF.classList.replace('on', 'kalk'); setTimeout(() => eskiF.classList.remove('kalk'), 700);
        fiiller[f].classList.add('on');
      }
      i = n;
      dugmeler.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); if (k === i) d.setAttribute('aria-current', 'true'); d.parentElement.classList.toggle('gecti', k < i); });
      tarama.classList.remove('git'); void tarama.offsetWidth; if (!sakin) tarama.classList.add('git');
      kartYaz(yeni);
      kalan = SURE; oynat();
    }
    dugmeler.forEach((d, k) => d.addEventListener('click', () => git(k)));
    $('.sahne-alt', sahne).addEventListener('mouseenter', () => durdur('fare'));
    $('.sahne-alt', sahne).addEventListener('mouseleave', () => devam('fare'));
    document.addEventListener('visibilitychange', () => document.hidden ? durdur('sekme') : devam('sekme'));
    new IntersectionObserver(([e]) => e.isIntersecting ? devam('ekran') : durdur('ekran'), { threshold: .25 }).observe(sahne);
    git(0, true);
  }

  // Kaydırma efektleri: ekrana giren içerik sırayla belirir; üst menüde ilerleme çizgisi; giriş bölümü derinleşir
  window.__belir = true;
  if (document.documentElement.classList.contains('hareket')) {
    const SEC = '.section h2, .section .sub, .section .row-head, .card, .pkg, .ref, .post, details.sss, .rakam, .sektor, .cta, .branch, .panel, .tablo, .logo-bandi, .form, .prose>*, .section .chips';
    const KUTU = '.card, .pkg, .ref, .post, .cta, .branch, .panel, .rakam, .sektor';
    const hedefler = $$(SEC).filter(el => !el.closest('.hero') && !el.parentElement.closest('.row-head, .card, .pkg, .post, .cta, .panel, .form, details.sss, .branch'));
    const sira = new Map();
    hedefler.forEach(el => {
      const n = sira.get(el.parentElement) || 0; sira.set(el.parentElement, n + 1);
      el.style.setProperty('--gec', (Math.min(n, 5) * 0.08) + 's');
      el.classList.add('belir'); if (el.matches(KUTU)) el.classList.add('kutu');
    });
    const gozcu = new IntersectionObserver(kayitlar => kayitlar.forEach(k => {
      if (!k.isIntersecting) return;
      const el = k.target; gozcu.unobserve(el); el.classList.add('gorundu');
      setTimeout(() => { el.classList.remove('belir', 'kutu', 'gorundu'); el.style.removeProperty('--gec'); }, 1500);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    hedefler.forEach(el => gozcu.observe(el));

    const ust = $('.site-header'), cizgi = document.createElement('span');
    cizgi.className = 'ilerleme'; cizgi.setAttribute('aria-hidden', 'true'); ust && ust.appendChild(cizgi);
    const girisler = $$('.hero');
    let bekliyor = false;
    const guncelle = () => {
      bekliyor = false;
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if (ust) { ust.style.setProperty('--ilerle', h > 0 ? (y / h).toFixed(4) : 0); ust.classList.toggle('kaydi', y > 8); }
      girisler.forEach(g => { const k = Math.min(Math.max(y / (g.offsetHeight || 1), 0), 1); g.style.setProperty('--k', k.toFixed(3)); });
    };
    addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
    addEventListener('resize', guncelle); guncelle();
  }

  // Sektör karoları: imleci takip eden ışık ve hafif 3B eğim (yalnızca fareyle)
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    $$('.sektor').forEach(k => {
      k.addEventListener('pointermove', e => {
        const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        k.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); k.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        k.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg'); k.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      });
      k.addEventListener('pointerleave', () => { k.style.setProperty('--rx', '0deg'); k.style.setProperty('--ry', '0deg'); });
    });
  }

  // Mevzuat uyum kontrolcüsü: kurallar content/uyum.json'dan sayfaya gömülür
  const uyum = $('[data-uyum]');
  if (uyum) {
    const U = JSON.parse($('.uy-veri', uyum).textContent);
    const form = $('.uyum-sorular', uyum), yil = $('#uy-yil', uyum), yilDeger = $('.uy-yil-deger', uyum);
    const kartlar = $('.uy-kartlar', uyum), sayi = $('.uy-sayi', uyum), sayiAlt = $('.uy-sayi-alt', uyum), halka = $('.uy-halka-dolu', uyum);
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    const tarihYaz = t => new Date(t + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const gunKaldi = t => Math.ceil((new Date(t + 'T00:00:00') - bugun) / 864e5);
    const durumOf = g => g <= 0 ? ['simdi', 'Şimdi geçerli'] : g <= 180 ? ['acil', 'Acil'] : g <= 730 ? ['yakin', 'Yaklaşıyor'] : ['plan', 'Planlayın'];
    const deger = ad => (new FormData(form)).get(ad);
    let sonSayi = 0, animasyon;
    const say = hedef => {
      cancelAnimationFrame(animasyon);
      if (sakin) { sayi.textContent = hedef.toLocaleString('tr-TR'); sonSayi = hedef; return; }
      const bas = sonSayi, t0 = performance.now(), sure = 700;
      const adim = t => { const k = Math.min((t - t0) / sure, 1), e = 1 - Math.pow(1 - k, 3);
        sayi.textContent = Math.round(bas + (hedef - bas) * e).toLocaleString('tr-TR'); if (k < 1) animasyon = requestAnimationFrame(adim); else sonSayi = hedef; };
      animasyon = requestAnimationFrame(adim);
    };
    const kural = (R, y) => R.takvim.find(r => y >= r.min && y <= r.max);
    function hesapla() {
      const tip = U.arac_tipleri.find(t => t.id === deger('uy-tip'));
      const y = +yil.value; yilDeger.textContent = y >= 2027 ? '2026 +' : y;
      const takografIlgili = tip.takograf === 'evet' || tip.takograf === 'koltuk';
      $('[data-soru="alan"]', uyum).hidden = !takografIlgili;
      $('[data-soru="koltuk"]', uyum).hidden = tip.takograf !== 'koltuk';
      const sonuc = [];
      if (tip.kamera) {
        const R = U.kamera, o = { ad: R.baslik, R, notlar: [] };
        if (y >= R.yeni_tescil_yili) { o.ne = 'Yeni tescil edilen araçta ilk tescil sırasında aranır'; o.gun = 0; }
        else { const r = kural(R, y); o.tarih = r.tarih; o.gun = gunKaldi(r.tarih); o.ne = `${tarihYaz(r.tarih)} sonrası ilk muayenede aranır`; }
        if (tip.okul) o.notlar.push(R.okul_notu);
        sonuc.push(o);
      }
      const takograf = tip.takograf === 'evet' || (tip.takograf === 'koltuk' && deger('uy-koltuk') === 'evet');
      if (takograf) {
        const R = U.takograf, o = { ad: R.baslik, R, notlar: [] };
        if (deger('uy-alan') === 'dis') { o.ne = 'Şehirlerarası çalışan araçlarda takograf zaten zorunlu'; o.gun = 0; }
        else if (y >= R.yeni_tescil_yili) { o.ne = '27 Şubat 2026 sonrası ilk tescilde aranır'; o.gun = 0; if (tip.resmi) o.notlar.push(R.resmi_notu); }
        else if (y < 1985) { o.ne = '1985 öncesi araçlar için muafiyet olabilir; muayene istasyonuyla teyit edin'; o.gun = null; }
        else { const r = kural(R, y); o.tarih = r.tarih; o.gun = gunKaldi(r.tarih); o.ne = `${tarihYaz(r.tarih)} sonrası ilk muayenede aranır`; }
        sonuc.push(o);
      }
      // özet
      const sirali = sonuc.filter(o => o.gun !== null).sort((a, b) => a.gun - b.gun);
      const enYakin = sirali[0];
      uyum.dataset.durum = enYakin ? durumOf(enYakin.gun)[0] : 'yok';
      if (!sonuc.length) {
        $('.uy-durum-etiket', uyum).textContent = 'Kapsam dışı';
        $('.uy-hukum', uyum).textContent = 'Bu iki zorunluluğun kapsamında değilsiniz';
        $('.uy-hukum-alt', uyum).textContent = 'Yine de araç takip ve kamera; yakıt, güvenlik ve sigorta tarafında fark yaratır.';
        say(0); sayiAlt.textContent = 'zorunluluk'; halka.style.setProperty('--oran', 0);
      } else {
        const [, etiket] = enYakin ? durumOf(enYakin.gun) : ['', 'Teyit edin'];
        $('.uy-durum-etiket', uyum).textContent = etiket;
        $('.uy-hukum', uyum).textContent = sonuc.length === 1 ? '1 zorunluluk sizi bekliyor' : `${sonuc.length} zorunluluk sizi bekliyor`;
        $('.uy-hukum-alt', uyum).textContent = enYakin ? (enYakin.gun > 0 ? `En yakın: ${enYakin.ad.toLowerCase()} · ${enYakin.ne}` : `${enYakin.ad}: şart şu anda aranıyor`) : '';
        const g = enYakin ? Math.max(enYakin.gun, 0) : 0;
        say(g); sayiAlt.textContent = g > 0 ? 'gün kaldı' : 'gün: şimdi';
        halka.style.setProperty('--oran', enYakin ? Math.max(0, Math.min(1, 1 - g / 1460)) : 0);
      }
      kartlar.innerHTML = sonuc.map((o, i) => {
        const [d, etiket] = o.gun === null ? ['plan', 'Teyit edin'] : durumOf(o.gun);
        const kalan = o.gun === null ? '' : o.gun > 0 ? `<span class="uy-kalan"><b>${o.gun.toLocaleString('tr-TR')}</b> gün kaldı</span>` : '<span class="uy-kalan"><b>Şart</b> şu anda aranıyor</span>';
        return `<article class="uy-kart" data-durum="${d}" style="--i:${i}"><div class="uy-kart-ust"><h4>${o.ad}</h4><span class="uy-rozet">${etiket}</span></div>
          <p class="uy-ne">${o.ne}</p>${kalan}
          <ul>${o.R.gerekenler.map(x => `<li>${x}</li>`).join('')}</ul>
          <p class="uy-yaptirim"><b>Yaptırım:</b> ${o.R.yaptirim}</p>
          ${o.notlar.map(n => `<p class="uy-not">${n}</p>`).join('')}
          <p class="uy-cozum"><b>3 Bay ile:</b> ${o.R.cozum} <a href="${o.R.sayfa}">Ayrıntı →</a></p></article>`;
      }).join('') || '<article class="uy-kart" data-durum="yok"><p class="uy-ne">Seçtiğiniz araç için kamera/takip sistemi ve takograf zorunluluğu görünmüyor.</p><p class="uy-cozum"><b>3 Bay ile:</b> Araç takip sistemiyle yakıt tüketimini, rotaları ve sürüş davranışını kontrol altına alabilirsiniz. <a href="urunler.html">Paketleri gör →</a></p></article>';
      const mini = $('.uy-mini-metin', uyum);
      if (mini) mini.textContent = !sonuc.length ? 'Kapsam dışı' : `${sonuc.length} zorunluluk · ${enYakin ? (enYakin.gun > 0 ? enYakin.gun.toLocaleString('tr-TR') + ' gün' : 'şimdi geçerli') : 'teyit edin'}`;
      const kay = $('.uy-form input[name=kaynak]', uyum);
      if (kay) kay.value = `Uyum testi: ${tip.ad}, ${y} model${takografIlgili ? ', ' + (deger('uy-alan') === 'dis' ? 'şehirlerarası' : 'şehir içi') : ''}`;
    }
    form.addEventListener('change', e => {
      if (e.target.name === 'uy-tip') {
        const tip = U.arac_tipleri.find(t => t.id === e.target.value);
        if (tip.takograf === 'koltuk') $$(`input[name=uy-koltuk]`, uyum).forEach(r => r.checked = (r.value === 'evet') === !!tip.koltuk_varsayilan);
      }
      hesapla();
    });
    yil.addEventListener('input', hesapla);
    $('.uy-teklif-ac', uyum).addEventListener('click', e => {
      const f = $('.uy-form', uyum); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden);
      if (!f.hidden) $('input[name=ad]', f).focus();
    });
    // telefonda sonuç paneli görünmüyorsa alttaki özet çubuğu
    const miniBtn = $('.uy-mini', uyum), panel = $('.uyum-sonuc', uyum), sorular = $('.uyum-sorular', uyum);
    if (miniBtn && 'IntersectionObserver' in window) {
      let soruGorunur = false, panelGorunur = false;
      const guncelle = () => { miniBtn.hidden = !(matchMedia('(max-width: 980px)').matches && soruGorunur && !panelGorunur); };
      new IntersectionObserver(([e]) => { soruGorunur = e.isIntersecting; guncelle(); }).observe(sorular);
      new IntersectionObserver(([e]) => { panelGorunur = e.isIntersecting; guncelle(); }, { threshold: .15 }).observe(panel);
      miniBtn.addEventListener('click', () => panel.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'start' }));
    }
    hesapla();
  }

  // 3B araç keşfi: Three.js modülü yalnızca bölüm ekrana yaklaşınca yüklenir
  const a3 = $('[data-arac3d]');
  if (a3) {
    const yukle = () => import(new URL(a3.dataset.modul, document.baseURI).href).then(m => m.baslat(a3, JSON.parse($('.a3-veri', a3).textContent))).catch(() => a3.classList.add('a3-yok'));
    if ('IntersectionObserver' in window) {
      const g = new IntersectionObserver(([k]) => { if (k.isIntersecting) { g.disconnect(); yukle(); } }, { rootMargin: '600px 0px' });
      g.observe(a3);
    } else yukle();
    $$('[data-a3]', a3).forEach(b => b.addEventListener('click', () => {
      if (a3.classList.contains('a3-hazir')) return;
      const v = JSON.parse($('.a3-veri', a3).textContent).find(x => x.id === b.dataset.a3);
      $('.a3-panel', a3).innerHTML = `<h3>${v.ad}</h3><p>${v.metin}</p><a href="${v.baglanti}">Ayrıntılı bilgi →</a>`;
      $$('[data-a3]', a3).forEach(x => x.setAttribute('aria-pressed', x === b));
    }));
  }

  // "Bir aracın 24 saati": kaydırma ilerlemesi saati, gökyüzünü, aracın yerini ve bildirimleri sürer
  const g24 = $('[data-gun24]');
  if (g24) {
    const olaylar = JSON.parse($('.g24-veri', g24).textContent);
    const yol = $('#g24-yol', g24), L = yol.getTotalLength();
    const arac = $('.g24-arac', g24), gunes = $('.g24-gunes', g24), ay = $('.g24-ay', g24), gok = $('.g24-gok', g24);
    const saatEl = $('.g24-saat-deger', g24), dilimEl = $('.g24-dilim', g24), dolu = $('.g24-dolu', g24), kutu = $('.g24-bildirimler', g24);
    const NS = 'http://www.w3.org/2000/svg';
    const imler = olaylar.map(o => {
      const nk = yol.getPointAtLength(L * o.konum), g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'g24-im'); g.dataset.tur = o.tur; g.setAttribute('transform', `translate(${nk.x} ${nk.y})`);
      g.innerHTML = '<circle r="16" class="g24-im-hale"/><circle r="6.5" class="g24-im-nokta"/>';
      $('.g24-imler', g24).appendChild(g); return g;
    });
    const GOK = [[6, '#1d1052', '#9a6cff'], [8, '#2f5bff', '#9ee8f5'], [12, '#2a6bff', '#c4f0ff'], [16, '#3d6bff', '#b9e0ff'], [18.6, '#3a1f9e', '#ff9fb6'], [20.2, '#170c45', '#4a2bb0'], [23, '#0b0624', '#1d1052'], [27, '#0b0624', '#1d1052']];
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const karis = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
    const gokRenk = h => { for (let i = 0; i < GOK.length - 1; i++) { const [h1, t1, b1] = GOK[i], [h2, t2, b2] = GOK[i + 1]; if (h <= h2) { const k = Math.max(0, (h - h1) / (h2 - h1)); return [karis(t1, t2, k), karis(b1, b2, k)]; } } return [GOK.at(-1)[1], GOK.at(-1)[2]]; };
    const geceOf = h => h < 6.6 ? 0.65 : h < 7.6 ? 0.65 * (7.6 - h) : h < 18 ? 0 : h < 20.6 ? (h - 18) / 2.6 : 1;
    const dilim = h => { const x = h % 24; return x < 5 ? 'Gece' : x < 11 ? 'Sabah' : x < 14 ? 'Öğle' : x < 18 ? 'Öğleden sonra' : x < 21 ? 'Akşam' : 'Gece'; };
    const konumOf = h => { const n = [{ saat: 6, konum: 0 }, ...olaylar, { saat: 27, konum: 1 }]; for (let i = 0; i < n.length - 1; i++) if (h <= n[i + 1].saat) return n[i].konum + (n[i + 1].konum - n[i].konum) * Math.max(0, (h - n[i].saat) / (n[i + 1].saat - n[i].saat)); return 1; };
    const ikon = { bilgi: '<path d="M12 8h.01M11 12h1v4h1"/><circle cx="12" cy="12" r="9"/>', uyari: '<path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17h.01"/>', alarm: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>' };
    const saatYaz = h => { const t = Math.round(h * 60) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
    let gosterilen = -1, bekliyor = false;
    const ciz = () => {
      bekliyor = false;
      const r = g24.getBoundingClientRect(), toplam = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / (toplam || 1))), h = 6 + p * 21;
      saatEl.textContent = saatYaz(h); dilimEl.textContent = dilim(h);
      const [ust, alt] = gokRenk(h); gok.style.background = `linear-gradient(180deg, ${ust} 0%, ${alt} 100%)`;
      const gece = geceOf(h); g24.style.setProperty('--gece', gece.toFixed(3));
      const gk = Math.min(1, Math.max(0, (h - 6) / 13.5)); gunes.setAttribute('transform', `translate(${120 + gk * 960} ${400 - Math.sin(Math.PI * gk) * 300})`); gunes.style.opacity = h < 19.6 ? 1 : 0;
      const ak = Math.min(1, Math.max(0, (h - 19) / 8)); ay.setAttribute('transform', `translate(${140 + ak * 920} ${380 - Math.sin(Math.PI * ak) * 270})`); ay.style.opacity = h > 19 ? 1 : 0;
      const k = konumOf(h), nk = yol.getPointAtLength(L * k), on = yol.getPointAtLength(Math.min(L, L * k + 2)), arka = yol.getPointAtLength(Math.max(0, L * k - 2));
      const svg = arac.ownerSVGElement, en = svg.clientWidth, boy = svg.clientHeight;
      if (en && boy) { const vw = Math.min(1200, 600 * en / boy); svg.setAttribute('viewBox', `${Math.max(0, Math.min(1200 - vw, nk.x - vw * 0.5)).toFixed(1)} 0 ${vw.toFixed(1)} 600`); }
      arac.setAttribute('transform', `translate(${nk.x} ${nk.y - 6}) rotate(${Math.atan2(on.y - arka.y, on.x - arka.x) * 180 / Math.PI})`);
      dolu.style.transform = `scaleX(${p})`;
      let son = -1; olaylar.forEach((o, i) => { const gecti = h >= o.saat; imler[i].classList.toggle('aktif', gecti); if (gecti) son = i; });
      if (son !== gosterilen) {
        gosterilen = son;
        kutu.innerHTML = olaylar.slice(0, son + 1).slice(-3).reverse().map((o, i) =>
          `<div class="g24-not${i === 0 ? ' yeni' : ''}" data-tur="${o.tur}"><svg viewBox="0 0 24 24" aria-hidden="true">${ikon[o.tur]}</svg><div><p class="g24-not-ust">ARVENTO · ${saatYaz(o.saat)}</p><strong>${o.baslik}</strong><p>${o.metin}</p><span>${o.cozum}</span></div></div>`).join('');
      }
    };
    addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } }, { passive: true });
    addEventListener('resize', ciz); ciz();
  }

  // Rakam bandı: görünür olunca sayarak artar; telefonda kaydırmalı slayt ve noktalar
  $$('[data-rakamlar]').forEach(bant => {
    const sayaclar = $$('[data-sayac]', bant);
    const yaz = (el, v) => {
      const d = Number(el.dataset.ondalik || 0);
      el.textContent = v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
    };
    const sakin = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const say = () => sayaclar.forEach(el => {
      const hedef = Number(el.dataset.sayac);
      if (sakin) return yaz(el, hedef);
      const t0 = performance.now(), sure = 1600;
      const adim = t => { const p = Math.min(1, (t - t0) / sure); yaz(el, hedef * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(adim); };
      requestAnimationFrame(adim);
    });
    if ('IntersectionObserver' in window) {
      sayaclar.forEach(el => yaz(el, 0));
      const io = new IntersectionObserver(g => { if (g.some(x => x.isIntersecting)) { say(); io.disconnect(); } }, { threshold: .35 });
      io.observe(bant);
    }
    // Telefon: slayt noktaları ve kendiliğinden geçiş
    const iz = $('.rakam-iz', bant), noktalar = $$('.noktalar button', bant), kartlar = $$('.rakam', bant);
    if (!iz || !noktalar.length) return;
    const aktif = () => {
      const i = Math.round(iz.scrollLeft / (kartlar[0].offsetWidth + 12));
      noktalar.forEach((n, j) => n.setAttribute('aria-current', j === i));
      return i;
    };
    noktalar.forEach((n, j) => n.addEventListener('click', () => { durdur(); iz.scrollTo({ left: kartlar[j].offsetLeft - iz.offsetLeft, behavior: 'smooth' }); }));
    iz.addEventListener('scroll', aktif, { passive: true });
    let zaman = null;
    const durdur = () => { clearInterval(zaman); zaman = null; };
    iz.addEventListener('touchstart', durdur, { passive: true });
    if (!sakin) zaman = setInterval(() => {
      if (document.hidden || getComputedStyle(iz).display !== 'flex') return;
      const j = (aktif() + 1) % kartlar.length;
      iz.scrollTo({ left: kartlar[j].offsetLeft - iz.offsetLeft, behavior: 'smooth' });
    }, 3500);
    aktif();
  });

  // Tasarruf hesaplayıcı
  const calc = $('[data-calc]');
  if (calc) {
    const st = { count: 20, fuel: 10000, rate: 10 };
    const tl = n => Math.round(n).toLocaleString('tr-TR') + ' ₺';
    const out = $('[data-count]', calc);
    const render = () => {
      out.textContent = st.count;
      const m = st.count * st.fuel * st.rate / 100;
      $('[data-yearly]', calc).textContent = tl(m * 12);
      $('[data-monthly]', calc).textContent = tl(m);
    };
    $('[data-dec]', calc).addEventListener('click', () => { st.count = Math.max(1, st.count - 5); render(); });
    $('[data-inc]', calc).addEventListener('click', () => { st.count = Math.min(9999, st.count + 5); render(); });
    ['fuel', 'rate'].forEach(k => {
      const chips = $$(`[data-${k}]`, calc);
      chips.forEach(c => c.addEventListener('click', () => {
        chips.forEach(x => x.setAttribute('aria-pressed', x === c));
        st[k] = Number(c.dataset[k]); render();
      }));
    });
    render();
  }

  // Sürücü karnesi (örnek veri)
  const sc = $('[data-score-card]');
  if (sc) {
    const chips = $$('[data-driver]');
    const show = c => {
      chips.forEach(x => x.setAttribute('aria-pressed', x === c));
      const d = JSON.parse(c.dataset.driver);
      $('[data-score]', sc).textContent = d.puan;
      const b = $('[data-badge]', sc);
      b.textContent = d.seviye;
      b.style.background = d.iyi ? '#E7FBF3' : '#FFF4E5';
      b.style.color = d.iyi ? '#0B7A50' : '#A24E00';
      $('.bar>i', sc).style.width = d.puan + '%';
      $('[data-rows]', sc).innerHTML = d.satirlar.map(([k, v]) =>
        `<div class="kv"><span>${k}</span><strong>${v}</strong></div>`).join('');
    };
    chips.forEach(c => c.addEventListener('click', () => show(c)));
    if (chips[0]) show(chips[0]);
  }

  // Formlar: action boşsa yayına hazır değil uyarısı; doluysa (Formspree/Web3Forms vb.) JSON gönderir
  $$('form[data-form]').forEach(form => {
    const msg = $('.form-msg', form.parentElement);
    // Google Form'da karşılığı olmayan mesaj kutusunu gizle (yazılan metin kaybolmasın)
    const eslesme = JSON.parse(form.dataset.alanlar || '{}');
    const mesajKutusu = $('textarea[name=mesaj]', form);
    if (form.getAttribute('action') && !eslesme.mesaj && mesajKutusu) mesajKutusu.closest('label').hidden = true;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const action = form.getAttribute('action');
      const say = (t, err) => { msg.textContent = t; msg.classList.toggle('err', !!err); msg.hidden = false; };
      if (!action) { say('Form henüz bağlanmadı. Lütfen bizi telefonla ya da WhatsApp üzerinden arayın.', true); return; }
      const data = Object.fromEntries(new FormData(form));
      $$('.chip[aria-pressed="true"]', form).forEach(c => { data[c.parentElement.dataset.field || 'secim'] = c.dataset.value; });
      delete data.kvkk;
      // Google Form: site alan adlarını entry.XXXX kimliklerine çevirip arka planda gönder
      const alanlar = JSON.parse(form.dataset.alanlar || '{}');
      // Formda ayrı soru yoksa: firma adın yanına, kaynak mesajın başına eklenir
      if (!alanlar.firma && data.firma) data.ad = `${data.ad} (${data.firma})`;
      if (!alanlar.kaynak && data.kaynak) data.mesaj = `[${data.kaynak}] ${data.mesaj || ''}`.trim();
      if (!data.konu && alanlar.konu) data.konu = 'DEMO TALEBİ';
      const govde = new URLSearchParams();
      Object.entries(data).forEach(([k, v]) => { if (alanlar[k] && v) govde.append(alanlar[k], v); });
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        // Google Forms CORS yanıtı vermez; no-cors ile gönderilir, yanıt okunamaz ama kayıt düşer.
        await fetch(action, { method: 'POST', mode: 'no-cors', body: govde });
        form.hidden = true; say('Teşekkürler, talebiniz alındı. En kısa sürede sizi arayacağız.');
      } catch { btn.disabled = false; say('Gönderilemedi. Lütfen telefonla ulaşın.', true); }
    });
    // form içindeki tek seçimli çipler
    $$('[data-field]', form).forEach(g => {
      const chips = $$('.chip', g);
      chips.forEach(c => c.addEventListener('click', () => chips.forEach(x => x.setAttribute('aria-pressed', x === c))));
    });
  });
})();
