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
    // yalnızca sayfanın en üstündeki giriş bölümü kaydırınca solar; aşağıdaki koyu bantlar (ör. rakam bandı) etkilenmez
    const girisler = $$('.hero').filter(g => g.offsetTop < 200);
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
      const takografIlgili = tip.takograf === 'evet' || tip.takograf === 'koltuk' || !!tip.uetds;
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
      if (tip.uetds && deger('uy-alan') === 'dis' && U.uetds) {
        const R = U.uetds;
        sonuc.push({ ad: R.baslik, R, notlar: [R.not], ne: 'Şehirlerarası yolcu taşımacılığında 1 Ocak 2024\'ten beri zorunlu', gun: 0 });
      }
      // özet
      const sirali = sonuc.filter(o => o.gun !== null).sort((a, b) => a.gun - b.gun);
      const enYakin = sirali[0];
      uyum.dataset.durum = enYakin ? durumOf(enYakin.gun)[0] : 'yok';
      if (!sonuc.length) {
        $('.uy-durum-etiket', uyum).textContent = 'Kapsam dışı';
        $('.uy-hukum', uyum).textContent = 'Bu zorunlulukların kapsamında değilsiniz';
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
    // seçilen araç tipi, aşağıdaki "24 saat" hikâyesini de o araca çevirir (zaten seçili olana tıklansa da)
    form.addEventListener('click', e => { if (e.target.name === 'uy-tip') document.dispatchEvent(new CustomEvent('arac-tipi', { detail: e.target.value })); });
    form.addEventListener('change', e => {
      if (e.target.name === 'uy-tip') {
        const tip = U.arac_tipleri.find(t => t.id === e.target.value);
        if (tip.takograf === 'koltuk') $$(`input[name=uy-koltuk]`, uyum).forEach(r => r.checked = (r.value === 'evet') === !!tip.koltuk_varsayilan);
      }
      hesapla();
    });
    yil.addEventListener('input', hesapla);
    $('.uy-gun', uyum).addEventListener('click', e => {
      try { sessionStorage.setItem('g24-arac', deger('uy-tip')); } catch (_) {}
      const hedef = document.getElementById('gun24');
      if (hedef) { e.preventDefault(); hedef.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth' }); }
    });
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

  // Güvenli Sürüş girişi: canlı izleme konsolu (örnek akış) — olaylar sırayla ya da seçilerek oynatılır
  const kk = $('[data-kk-konsol]');
  if (kk) {
    const K = JSON.parse($('.kk-veri', kk).textContent), O = K.olaylar, SURE = 6500, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const katlar = $$('.kk-kat', kk), pipler = $$('.kk-pip img', kk), dugmeler = $$('[data-kk]', kk), adimlar = $$('.kk-adimlar li', kk);
    const ses = $('.kk-ses', kk), olayKart = $('.kk-olay', kk), gunluk = $('.kk-gunluk', kk);
    const puanEl = $('.kk-puan-deger', kk), puanHalka = $('.kk-puan-dolu', kk);
    const iki = n => String(n).padStart(2, '0');
    const saatYaz = () => { const d = new Date(); return `${iki(d.getHours())}:${iki(d.getMinutes())}:${iki(d.getSeconds())}`; };
    let simdi = 0, puan = 100, zamanlar = [], oto = null, durakla = 0, gorunur = true, ustunde = false, hiz = 58;
    const temizle = () => { zamanlar.forEach(clearTimeout); zamanlar = []; };
    const sonra = (ms, f) => zamanlar.push(setTimeout(f, sakin ? 0 : ms));
    const puanYaz = (hedef) => {
      const bas = +puanEl.textContent, t0 = performance.now();
      const adim = t => { const k = Math.min(1, (t - t0) / 700); puanEl.textContent = Math.round(bas + (hedef - bas) * k); if (k < 1) requestAnimationFrame(adim); };
      requestAnimationFrame(adim);
      puanHalka.style.strokeDashoffset = 100 - hedef;
      puanHalka.style.stroke = hedef < 75 ? '#FF4D6D' : hedef < 88 ? '#FFB020' : '#00C6D8';
    };
    const goster = (i, kullanici) => {
      temizle(); simdi = i; const o = O[i];
      katlar.forEach((k, j) => { k.classList.remove('aktif'); if (j === i) { void k.offsetWidth; k.classList.add('aktif'); } });
      const diger = O.findIndex((x, j) => x.kanal !== o.kanal && j !== i);
      pipler.forEach((p, j) => p.classList.toggle('aktif', j === diger));
      $('.kk-pip-ad', kk).textContent = K.kanal[O[diger].kanal];
      $('.kk-pip', kk).dataset.git = diger;
      $('.kk-kanal', kk).textContent = K.kanal[o.kanal];
      dugmeler.forEach((d, j) => { d.setAttribute('aria-pressed', j === i); if (j === i) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; } });
      kk.classList.toggle('durdu', !!kullanici || sakin);
      olayKart.dataset.seviye = o.seviye;
      $('.kk-olay-kanal', kk).textContent = K.kanal[o.kanal];
      $('.kk-olay-baslik', kk).textContent = 'Algılanıyor…';
      olayKart.classList.remove('gir');
      ses.classList.remove('gir', 'konusuyor');
      adimlar.forEach(a => a.classList.remove('tamam', 'simdi'));
      adimlar[0].classList.add('simdi');
      sonra(900, () => {
        $('.kk-olay-baslik', kk).textContent = o.baslik; void olayKart.offsetWidth; olayKart.classList.add('gir');
        adimlar[0].classList.replace('simdi', 'tamam'); adimlar[1].classList.add('simdi');
        let yeni = puan - o.puan; if (yeni < 60) yeni = 100 - o.puan; puan = yeni; puanYaz(puan);
        const li = document.createElement('li'); li.innerHTML = `<time>${saatYaz()}</time><span></span>`; li.lastChild.textContent = o.baslik;
        gunluk.prepend(li); while (gunluk.children.length > 3) gunluk.lastChild.remove();
      });
      sonra(1500, () => { $('.kk-ses-metin', kk).textContent = `“${o.ses}”`; ses.classList.add('gir', 'konusuyor'); });
      sonra(2400, () => { adimlar[1].classList.replace('simdi', 'tamam'); adimlar[2].classList.add('simdi'); });
      sonra(3300, () => { adimlar[2].classList.replace('simdi', 'tamam'); adimlar[3].classList.add('simdi'); ses.classList.remove('konusuyor'); });
      sonra(4200, () => { adimlar[3].classList.replace('simdi', 'tamam'); });
      if (kullanici) durakla = performance.now() + 15000;
    };
    const ilerle = () => { if (!gorunur || ustunde || sakin || performance.now() < durakla) return; goster((simdi + 1) % O.length); };
    kk.style.setProperty('--kk-sure', SURE + 'ms');
    dugmeler.forEach((d, j) => d.addEventListener('click', () => goster(j, true)));
    $('.kk-pip', kk).addEventListener('click', e => goster(+e.currentTarget.dataset.git, true));
    kk.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { ustunde = true; kk.classList.add('durdu'); } });
    kk.addEventListener('pointerleave', () => { ustunde = false; });
    new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; }).observe(kk);
    setInterval(() => {
      $('.kk-saat', kk).textContent = saatYaz();
      hiz = Math.max(42, Math.min(74, hiz + Math.round((Math.random() - 0.5) * 4))); $('.kk-hiz', kk).textContent = hiz;
    }, 1000);
    $('.kk-saat', kk).textContent = saatYaz();
    oto = setInterval(ilerle, SURE);
    goster(0);
  }

  // 3B araç keşfi: Three.js modülü yalnızca bölüm ekrana yaklaşınca yüklenir; araç tipi uyum testinden ya da düğmelerden seçilir
  const a3 = $('[data-arac3d]');
  if (a3) {
    const A3 = JSON.parse($('.a3-veri', a3).textContent);
    let api = null;
    const aracSec = ad => {
      if (!A3.araclar[ad]) return;
      a3.dataset.arac = ad;
      if (api) { api.aracSec(ad); return; }
      // model henüz yüklenmediyse başlığı, düğmeleri ve listeyi şimdiden güncelle
      $('.a3-ad', a3).textContent = A3.araclar[ad].baslik;
      $$('[data-a3arac]', a3).forEach(b => b.setAttribute('aria-pressed', b.dataset.a3arac === ad));
      const ids = A3.araclar[ad].noktalar, n0 = A3.noktalar[ids[0]];
      $('.a3-liste', a3).innerHTML = ids.map((id, i) => `<li><button type="button" data-a3="${id}" aria-pressed="false"><span class="a3-no">${i + 1}</span><span><b>${A3.noktalar[id].ad}</b><small>${A3.noktalar[id].kisa}</small></span></button></li>`).join('');
      $('.a3-panel', a3).innerHTML = `<p class="a3-panel-no">1 / ${ids.length}</p><h3>${n0.ad}</h3><p>${n0.metin}</p><a href="${n0.baglanti}">Ayrıntılı bilgi →</a>`;
    };
    try { const t = sessionStorage.getItem('g24-arac'); if (t && A3.eslesme[t]) aracSec(A3.eslesme[t]); } catch (_) {}
    const yukle = () => import(new URL(a3.dataset.modul, document.baseURI).href).then(m => { api = m.baslat(a3, A3); }).catch(() => a3.classList.add('a3-yok'));
    if ('IntersectionObserver' in window) {
      const g = new IntersectionObserver(([k]) => { if (k.isIntersecting) { g.disconnect(); yukle(); } }, { rootMargin: '600px 0px' });
      g.observe(a3);
    } else yukle();
    $$('[data-a3arac]', a3).forEach(b => b.addEventListener('click', () => aracSec(b.dataset.a3arac)));
    document.addEventListener('arac-tipi', e => aracSec(A3.eslesme[e.detail]));
    $('.a3-liste', a3).addEventListener('click', e => {
      const b = e.target.closest('[data-a3]'); if (!b || a3.classList.contains('a3-hazir')) return;
      const v = A3.noktalar[b.dataset.a3];
      $('.a3-panel', a3).innerHTML = `<h3>${v.ad}</h3><p>${v.metin}</p><a href="${v.baglanti}">Ayrıntılı bilgi →</a>`;
      $$('[data-a3]', a3).forEach(x => x.setAttribute('aria-pressed', x === b));
    });
  }

  // "24 saat" hikâyesi: kaydırma ilerlemesi saati, gökyüzünü, aracın yerini ve bildirimleri sürer; araç tipi seçilebilir
  const g24 = $('[data-gun24]');
  if (g24) {
    const VERI = JSON.parse($('.g24-veri', g24).textContent);
    let anahtar = VERI.varsayilan, olaylar = VERI.senaryolar[anahtar].olaylar, imler = [];
    const yol = $('#g24-yol', g24), L = yol.getTotalLength();
    const arac = $('.g24-arac', g24), gunes = $('.g24-gunes', g24), ay = $('.g24-ay', g24), gok = $('.g24-gok', g24);
    const saatEl = $('.g24-saat-deger', g24), dilimEl = $('.g24-dilim', g24), dolu = $('.g24-dolu', g24), kutu = $('.g24-bildirimler', g24);
    const NS = 'http://www.w3.org/2000/svg';
    const imleriKur = () => {
      const g = $('.g24-imler', g24); g.innerHTML = '';
      imler = olaylar.map(o => {
        const nk = yol.getPointAtLength(L * o.konum), im = document.createElementNS(NS, 'g');
        im.setAttribute('class', 'g24-im'); im.dataset.tur = o.tur; im.setAttribute('transform', `translate(${nk.x} ${nk.y})`);
        im.innerHTML = '<circle r="16" class="g24-im-hale"/><circle r="6.5" class="g24-im-nokta"/>';
        g.appendChild(im); return im;
      });
    };
    const GOK = [[6, '#1d1052', '#9a6cff'], [8, '#2f5bff', '#9ee8f5'], [12, '#2a6bff', '#c4f0ff'], [16, '#1F5BFF', '#b9e0ff'], [18.6, '#3a1f9e', '#ff9fb6'], [20.2, '#170c45', '#4a2bb0'], [23, '#0b0624', '#1d1052'], [27, '#0b0624', '#1d1052']];
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const karis = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
    const gokRenk = h => { for (let i = 0; i < GOK.length - 1; i++) { const [h1, t1, b1] = GOK[i], [h2, t2, b2] = GOK[i + 1]; if (h <= h2) { const k = Math.max(0, (h - h1) / (h2 - h1)); return [karis(t1, t2, k), karis(b1, b2, k)]; } } return [GOK.at(-1)[1], GOK.at(-1)[2]]; };
    const geceOf = h => h < 6.6 ? 0.65 : h < 7.6 ? 0.65 * (7.6 - h) : h < 18 ? 0 : h < 20.6 ? (h - 18) / 2.6 : 1;
    const dilim = h => { const x = h % 24; return x < 5 ? 'Gece' : x < 11 ? 'Sabah' : x < 14 ? 'Öğle' : x < 18 ? 'Öğleden sonra' : x < 21 ? 'Akşam' : 'Gece'; };
    const konumOf = h => { const n = [{ saat: 6, konum: 0 }, ...olaylar, { saat: 27, konum: 1 }]; for (let i = 0; i < n.length - 1; i++) if (h <= n[i + 1].saat) { const ara = n[i + 1].saat - n[i].saat; return n[i].konum + (n[i + 1].konum - n[i].konum) * (ara > 0 ? Math.max(0, (h - n[i].saat) / ara) : 1); } return 1; };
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
      arac.setAttribute('transform', `translate(${nk.x} ${nk.y - 6}) rotate(${Math.atan2(on.y - arka.y, on.x - arka.x) * 180 / Math.PI}) scale(1.25)`);
      dolu.style.transform = `scaleX(${p})`;
      let son = -1; olaylar.forEach((o, i) => { const gecti = h >= o.saat; imler[i].classList.toggle('aktif', gecti); if (gecti) son = i; });
      if (son !== gosterilen) {
        gosterilen = son;
        kutu.innerHTML = olaylar.slice(0, son + 1).slice(-3).reverse().map((o, i) =>
          `<div class="g24-not${i === 0 ? ' yeni' : ''}" data-tur="${o.tur}"><svg viewBox="0 0 24 24" aria-hidden="true">${ikon[o.tur]}</svg><div><p class="g24-not-ust">ARVENTO · ${saatYaz(o.saat)}</p><strong>${o.baslik}</strong><p>${o.metin}</p><span>${o.cozum}</span></div></div>`).join('');
      }
    };
    // senaryo değiştir: araç çizimi, başlık, olay noktaları, ekran okuyucu listesi
    const senaryo = (yeni, kaynak) => {
      if (!VERI.senaryolar[yeni] || (yeni === anahtar && kaynak !== 'ilk')) return;
      anahtar = yeni; const sc = VERI.senaryolar[yeni]; olaylar = sc.olaylar;
      $$('.g24-tip', g24).forEach(t => t.toggleAttribute('hidden', t.dataset.tip !== sc.arac));
      $('.g24-ad', g24).textContent = sc.ad;
      $$('[data-g24]', g24).forEach(b => b.setAttribute('aria-pressed', b.dataset.g24 === yeni));
      $('.g24-sr', g24).innerHTML = olaylar.map(o => `<li>${saatYaz(o.saat)} · ${o.baslik}: ${o.metin}</li>`).join('');
      g24.classList.remove('g24-gecis'); void g24.offsetWidth; g24.classList.add('g24-gecis');
      imleriKur(); gosterilen = -1; ciz();
    };
    $$('[data-g24]', g24).forEach(b => b.addEventListener('click', () => senaryo(b.dataset.g24)));
    document.addEventListener('arac-tipi', e => senaryo(VERI.eslesme[e.detail]));
    addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } }, { passive: true });
    addEventListener('resize', ciz);
    let ilk = anahtar; try { const t = sessionStorage.getItem('g24-arac'); if (t && VERI.eslesme[t]) ilk = VERI.eslesme[t]; } catch (_) {}
    anahtar = ilk; senaryo(ilk, 'ilk');
  }

  // Filo yapılandırıcı: seçimlere göre paket, modül, tasarruf ve filo görseli
  const yp = $('[data-yapi]');
  if (yp) {
    const { ayar: A, paketler: P } = JSON.parse($('.yp-veri', yp).textContent);
    const form = $('.yp-sorular', yp), sayi = $('#yp-arac', yp), kaydir = $('#yp-arac-kaydir', yp);
    const filo = $('.yp-filo', yp), tl = $('.yp-tl', yp);
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ARAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3.5h-7.5"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/></svg>';
    const OTOBUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="13.5" rx="2.5"/><path d="M4 10.5h16M8 17v2.5M16 17v2.5"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/></svg>';
    let sonTl = 0, anim, sonIkon = '';
    const para = v => Math.round(v).toLocaleString('tr-TR') + ' ₺';
    const sayTl = hedef => { cancelAnimationFrame(anim); if (sakin) { tl.textContent = para(hedef); sonTl = hedef; return; }
      const bas = sonTl, t0 = performance.now(); const adim = t => { const k = Math.min((t - t0) / 800, 1), e = 1 - Math.pow(1 - k, 3); tl.textContent = para(bas + (hedef - bas) * e); if (k < 1) anim = requestAnimationFrame(adim); else sonTl = hedef; }; anim = requestAnimationFrame(adim); };
    function hesapla() {
      const fd = new FormData(form), sektor = fd.get('yp-sektor'), onc = fd.getAll('yp-oncelik'), yakit = +fd.get('yp-yakit');
      const n = Math.max(1, Math.min(2000, parseInt(sayi.value, 10) || 1));
      // paket önerisi
      const yolcu = /Taşımacılığı|Yolcu/.test(sektor) && !/Lojistik/.test(sektor);
      const pro = n >= 15 || onc.some(o => ['yakit', 'verim', 'dokum', 'hirsizlik'].includes(o)) || /Lojistik|İnşaat|Belediye|Soğuk/.test(sektor);
      const oner = [pro ? P[1] : P[0]];
      if (onc.includes('guvenlik') || (onc.includes('uyum') && yolcu)) oner.push(P[2]);
      $('.yp-paketler', yp).innerHTML = oner.map((p, i) => `<div class="yp-paket" style="--i:${i}"><span>${i === 0 ? 'Temel paket' : 'Ek paket'}</span><strong>${p}</strong></div>`).join('');
      // modüller
      const mod = new Set(A.sektor_modulleri[sektor] || []);
      A.oncelikler.filter(o => onc.includes(o.id)).forEach(o => o.moduller.forEach(m => mod.add(m)));
      $('.yp-moduller', yp).innerHTML = [...mod].map((m, i) => `<span style="--i:${i}">${m}</span>`).join('') || '<span>Temel paket yeterli</span>';
      // U-ETDS: yolcu taşımacılığında yasal zorunluluk kutusu
      let ue = $('.yp-uetds', yp);
      if (!ue) { ue = document.createElement('div'); ue.className = 'yp-uetds'; $('.yp-moduller', yp).after(ue); }
      const U = A.uetds, goster = U && U.sektorler.includes(sektor);
      ue.hidden = !goster;
      if (goster) ue.innerHTML = `<strong>${U.baslik}</strong><p>${U.metin}</p><a href="${U.sayfa}">U-ETDS hakkında →</a>`;
      // tasarruf
      sayTl(n * yakit * 12 * A.tasarruf_orani);
      $('.yp-tasarruf small', yp).textContent = `${n} araç × ${yakit.toLocaleString('tr-TR')} ₺ × 12 ay × %${Math.round(A.tasarruf_orani * 100)} varsayımı. Arvento yakıt giderinde %25'e varan tasarruf beyan ediyor; gerçek sonuç filonuza göre değişir.`;
      // filo görseli: en çok 60 simge
      const birim = Math.ceil(n / 60), adet = Math.ceil(n / birim);
      const ikon = /Yolcu|Okul/.test(sektor) ? OTOBUS : ARAC, anahtar = adet + ':' + (ikon === OTOBUS);
      if (anahtar !== sonIkon) { sonIkon = anahtar; filo.innerHTML = Array.from({ length: adet }, (_, i) => `<i style="--i:${i}">${ikon}</i>`).join(''); }
      $('.yp-filo-yazi', yp).textContent = birim > 1 ? `Her simge ${birim} aracı temsil ediyor · toplam ${n} araç` : `${n} araç`;
      const k = $('.yp-form input[name=kaynak]', yp); if (k) k.value = `Filo yapılandırıcı: ${sektor}, ${n} araç, öncelik: ${A.oncelikler.filter(o => onc.includes(o.id)).map(o => o.ad).join(', ') || '-'}`;
    }
    const ayarla = v => { v = Math.max(1, Math.min(2000, v)); sayi.value = v; kaydir.value = Math.min(300, v); hesapla(); };
    form.addEventListener('change', e => { if (e.target === sayi) ayarla(parseInt(sayi.value, 10) || 1); else hesapla(); });
    sayi.addEventListener('input', () => { kaydir.value = Math.min(300, parseInt(sayi.value, 10) || 1); hesapla(); });
    kaydir.addEventListener('input', () => { sayi.value = kaydir.value; hesapla(); });
    $('.yp-azalt', yp).addEventListener('click', () => ayarla((parseInt(sayi.value, 10) || 1) - 1));
    $('.yp-artir', yp).addEventListener('click', () => ayarla((parseInt(sayi.value, 10) || 1) + 1));
    $('.yp-teklif-ac', yp).addEventListener('click', e => { const f = $('.yp-form', yp); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden) $('input[name=ad]', f).focus(); });
    hesapla();
  }

  // Panel demosu (örnek veri): araçlar ızgara yollarda hareket eder, senaryolar olay üretir
  const demo = $('[data-demo]');
  if (demo) {
    const NS = 'http://www.w3.org/2000/svg', svg = $('.demo-harita svg', demo), nG = $('.demo-noktalar-g', demo), blokG = $('.demo-bloklar', demo);
    for (let x = 40; x < 600; x += 80) for (let y = 40; y < 400; y += 80) { if (x + 80 > 600 || y + 80 > 400) continue; const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x + 9); r.setAttribute('y', y + 9); r.setAttribute('width', 62); r.setAttribute('height', 62); r.setAttribute('rx', 6); blokG.appendChild(r); }
    const P = (...a) => a.map(([x, y]) => ({ x, y }));
    const araclar = [
      { ad: 'Araç 01', tip: 'Çöp kamyonu', rota: P([40, 40], [280, 40], [280, 200], [40, 200]), hiz: 34, durum: 'hareket' },
      { ad: 'Araç 02', tip: 'Hafriyat kamyonu', rota: P([360, 120], [520, 120], [520, 360], [360, 360]), hiz: 41, durum: 'hareket' },
      { ad: 'Araç 03', tip: 'Otobüs', rota: P([40, 280], [520, 280], [520, 40], [40, 40]), hiz: 46, durum: 'hareket' },
      { ad: 'Araç 04', tip: 'Servis', rota: P([120, 120], [440, 120], [440, 360], [120, 360]), hiz: 38, durum: 'hareket' },
      { ad: 'Araç 05', tip: 'Saha aracı', rota: P([200, 40], [200, 360], [40, 360], [40, 40]), hiz: 0, durum: 'rolanti' },
      { ad: 'Araç 06', tip: 'Kamyon', rota: P([520, 200], [120, 200], [120, 40], [520, 40]), hiz: 52, durum: 'hareket' },
      { ad: 'Araç 07', tip: 'Çöp kamyonu', rota: P([280, 280], [440, 280], [440, 200], [280, 200]), hiz: 0, durum: 'park' },
      { ad: 'Araç 08', tip: 'Hafriyat kamyonu', rota: P([360, 360], [40, 360], [40, 280], [360, 280]), hiz: 29, durum: 'hareket' },
    ];
    araclar.forEach((a, i) => {
      a.id = i; a.yakit = 55 + Math.round(Math.random() * 40); a.puan = 70 + Math.round(Math.random() * 25); a.gecmis = Array(30).fill(a.hiz); a.hedefHiz = a.hiz;
      a.uz = a.rota.map((p, j) => { const q = a.rota[(j + 1) % a.rota.length]; return Math.hypot(q.x - p.x, q.y - p.y); }); a.toplam = a.uz.reduce((x, y) => x + y, 0); a.s = Math.random() * a.toplam;
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'demo-arac'); g.innerHTML = '<circle r="16" class="demo-hale"/><circle r="7" class="demo-nokta"/>';
      g.addEventListener('click', () => sec(i)); nG.appendChild(g); a.g = g;
    });
    const liste = $('.demo-araclar', demo), detay = $('.demo-detay', demo), akis = $('.demo-akis', demo), toast = $('.demo-toast', demo);
    const DURUM = { hareket: 'Hareket', rolanti: 'Rölanti', park: 'Park' };
    let secili = 0, gorunur = false, son = performance.now(), toastZ;
    const saat = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    liste.innerHTML = araclar.map((a, i) => `<button type="button" role="option" data-i="${i}"><b>${a.ad}</b><small>${a.tip}</small><span class="demo-durum"></span></button>`).join('');
    $$('button', liste).forEach(b => b.addEventListener('click', () => sec(+b.dataset.i)));
    function olay(a, tur, metin) {
      const li = document.createElement('li'); li.dataset.tur = tur; li.innerHTML = `<time>${saat()}</time><b>${a.ad}</b> ${metin}`;
      akis.prepend(li); while (akis.children.length > 6) akis.lastChild.remove();
      a.g.classList.remove('alarm'); void a.g.getBBox(); a.g.classList.add(tur === 'alarm' ? 'alarm' : 'uyari'); setTimeout(() => a.g.classList.remove('alarm', 'uyari'), 4000);
      toast.textContent = `${a.ad}: ${metin}`; toast.dataset.tur = tur; toast.classList.add('acik'); clearTimeout(toastZ); toastZ = setTimeout(() => toast.classList.remove('acik'), 3200);
    }
    function sec(i) { secili = i; $$('button', liste).forEach(b => b.setAttribute('aria-selected', +b.dataset.i === i)); araclar.forEach(a => a.g.classList.toggle('secili', a.id === i)); ciz(); }
    function ciz() {
      const say = { hareket: 0, rolanti: 0, park: 0 }; araclar.forEach(a => say[a.durum]++);
      Object.entries(say).forEach(([k, v]) => { $(`[data-kpi="${k}"]`, demo).textContent = v; });
      $$('button', liste).forEach(b => { const a = araclar[+b.dataset.i], d = $('.demo-durum', b); d.textContent = a.durum === 'hareket' ? `${Math.round(a.hiz)} km/s` : DURUM[a.durum]; d.dataset.durum = a.durum; });
      const a = araclar[secili], mx = Math.max(80, ...a.gecmis);
      const cizgi = a.gecmis.map((v, i) => `${(i / 29 * 100).toFixed(1)},${(36 - v / mx * 32).toFixed(1)}`).join(' ');
      detay.innerHTML = `<div class="demo-detay-ust"><strong>${a.ad}</strong><span data-durum="${a.durum}">${DURUM[a.durum]}</span></div><p class="demo-tip">${a.tip}</p>
        <div class="demo-olcu"><div><b>${Math.round(a.hiz)}</b><span>km/s</span></div><div><b>%${Math.round(a.yakit)}</b><span>yakıt</span></div><div><b>${a.puan}</b><span>sürüş puanı</span></div></div>
        <svg class="demo-grafik" viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true"><polyline points="${cizgi}"/></svg>`;
    }
    const SENARYO = {
      hiz: a => { a.durum = 'hareket'; a.hiz = 74; a.hedefHiz = 74; setTimeout(() => { a.hedefHiz = 42; }, 2500); a.puan = Math.max(40, a.puan - 6); olay(a, 'uyari', 'hız ihlali: 74 km/s (sınır 50). Sürücü sesli uyarıldı.'); },
      yakit: a => { a.yakit = Math.max(5, a.yakit - 18); olay(a, 'alarm', 'yakıt deposu kapağı tanımsız noktada açıldı, ani düşüş.'); },
      dokum: a => { olay(a, 'alarm', 'damper döküm sahası dışında kalktı. Kaçak döküm şüphesi.'); },
      kamera: a => { a.puan = Math.max(40, a.puan - 4); olay(a, 'uyari', 'telefon kullanımı algılandı; olay videosu kaydedildi.'); },
      durdur: a => { a.hedefHiz = 0; olay(a, 'bilgi', 'uzaktan durdurma komutu gönderildi; araç güvenli şekilde durduruldu.'); setTimeout(() => { a.durum = 'park'; }, 2500); },
    };
    $$('[data-senaryo]', demo).forEach(b => b.addEventListener('click', () => SENARYO[b.dataset.senaryo](araclar[secili])));
    function kare(t) {
      if (!gorunur) return; requestAnimationFrame(kare);
      const dt = Math.min((t - son) / 1000, .05); son = t;
      araclar.forEach(a => {
        if (a.durum === 'hareket') { a.hiz += (a.hedefHiz - a.hiz) * Math.min(1, dt * 1.5); a.s = (a.s + a.hiz * 0.9 * dt) % a.toplam; }
        let s = a.s, j = 0; while (s > a.uz[j]) { s -= a.uz[j]; j = (j + 1) % a.rota.length; }
        const p = a.rota[j], q = a.rota[(j + 1) % a.rota.length], k = s / a.uz[j];
        a.g.setAttribute('transform', `translate(${(p.x + (q.x - p.x) * k).toFixed(1)} ${(p.y + (q.y - p.y) * k).toFixed(1)})`);
        a.g.dataset.durum = a.durum;
      });
    }
    // her 1,5 sn: hız geçmişi, yakıt, ara sıra durum değişimi
    setInterval(() => {
      if (!gorunur) return;
      araclar.forEach(a => {
        if (a.durum === 'hareket') { a.hedefHiz = Math.max(18, Math.min(58, a.hedefHiz + (Math.random() - .5) * 10)); a.yakit = Math.max(4, a.yakit - .05); }
        else a.hiz = 0;
        a.gecmis.push(a.hiz); a.gecmis.shift();
        if (Math.random() < .015 && a.id !== secili) { a.durum = a.durum === 'hareket' ? 'rolanti' : 'hareket'; if (a.durum === 'hareket') a.hedefHiz = 30; }
      });
      ciz(); $('.demo-saat', demo).textContent = saat();
    }, 1500);
    new IntersectionObserver(([g]) => { const o = gorunur; gorunur = g.isIntersecting; if (gorunur && !o) { son = performance.now(); requestAnimationFrame(kare); } }, { threshold: .1 }).observe(demo);
    olay(araclar[5], 'bilgi', 'kontak açıldı, sürücü kartı okutuldu.'); olay(araclar[2], 'uyari', 'durakta 6 dakika rölanti.');
    toast.classList.remove('acik'); sec(0); $('.demo-saat', demo).textContent = saat();
  }

  // Arvento referansları "Matrix" akışı: logolar sütunlarda aşağı akar, arkada Aurora renkli karakter yağmuru
  const mx = $('[data-mx]');
  if (mx) {
    const sakinMx = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sahne = $('.mx-sahne', mx), liste = $('.mx-liste', mx);
    const kartlar = $$('.mx-kart', liste);
    let sonSutun = 0, olcSonra = null;
    const kur = () => {
      const genis = sahne.clientWidth, kart = genis < 640 ? 104 : 132, ara = genis < 640 ? 14 : 48;
      // her sütunda en az 5 farklı logo kalsın: tekrar görünmesin
      const n = Math.max(2, Math.min(Math.floor(kartlar.length / 5), Math.floor((genis + ara) / (kart + ara))));
      if (n === sonSutun) return; sonSutun = n;
      $$('.mx-sutun', sahne).forEach(c => c.remove());
      const sutunlar = Array.from({ length: n }, () => []);
      kartlar.forEach((k, i) => sutunlar[i % n].push(k));
      // her sütun en az ~8 kart: kısa sütunlar diğerlerinden ödünç kopyalarla doldurulur
      sutunlar.forEach((liste, si) => {
        const c = document.createElement('div'); c.className = 'mx-sutun'; c.setAttribute('aria-hidden', 'true');
        const iz = document.createElement('div'); iz.className = 'mx-iz';
        const ogeler = liste.slice();
        [...ogeler, ...ogeler].forEach(k => { const kopya = k.cloneNode(true); kopya.removeAttribute('title'); kopya.dataset.ad = k.title; const img = kopya.querySelector('img'); if (img) { img.alt = ''; img.loading = 'eager'; } iz.appendChild(kopya); });
        const sure = 30 + ((si * 37) % 23);
        iz.style.setProperty('--sure', sure + 's');
        iz.style.setProperty('--gecikme', -((si * 53) % sure) + 's');
        c.appendChild(iz); sahne.appendChild(c);
      });
      mx.classList.add('akiyor');
      filtreUygula();
      if (olcSonra) olcSonra();
    };
    // Kamu / Özel süzgeci: eşleşmeyen logolar soluklaşır
    let filtre = 'Tümü';
    const filtreUygula = () => {
      $$('.mx-kart', mx).forEach(k => k.classList.toggle('soluk', filtre !== 'Tümü' && k.dataset.cat !== filtre));
    };
    $$('[data-mx-filtre]', mx).forEach(b => b.addEventListener('click', () => {
      filtre = b.dataset.mxFiltre;
      $$('[data-mx-filtre]', mx).forEach(x => x.setAttribute('aria-pressed', x === b));
      filtreUygula();
    }));
    kur(); new ResizeObserver(kur).observe(sahne);

    // isim yağmuru (canvas): her damla, yanından geçtiği logo sütunundaki firmaların adını yukarıdan aşağı yazar
    const tuval = $('.mx-yagmur', mx), ctx = tuval.getContext('2d');
    const RENK = ['#6B3BFF', '#1F5BFF', '#00C6D8'];
    const tumAdlar = kartlar.map(k => (k.title || '').toLocaleUpperCase('tr-TR')).filter(Boolean);
    let damlalar = [], boyut = 18, gorunur = false, son = 0, w = 0, h = 0, sutunBilgi = [];
    // logo sütunlarının ekrandaki orta noktası ve içindeki firma adları
    const sutunlariOlc = () => {
      const kok = mx.getBoundingClientRect();
      sutunBilgi = $$('.mx-sutun', sahne).map(c => {
        const r = c.getBoundingClientRect();
        const adlar = [...new Set($$('.mx-kart', c).map(k => (k.dataset.ad || '').toLocaleUpperCase('tr-TR')).filter(Boolean))];
        return { orta: r.left - kok.left + r.width / 2, adlar };
      });
    };
    olcSonra = sutunlariOlc;
    const adSec = x => {
      let en = null, fark = Infinity;
      sutunBilgi.forEach(s => { const f = Math.abs(s.orta - x); if (f < fark) { fark = f; en = s; } });
      const havuz = en && en.adlar.length ? en.adlar : tumAdlar;
      return havuz[(Math.random() * havuz.length) | 0] || '3 BAY ARVENTO';
    };
    const yeniDamla = (d, x, bastan) => {
      d.ad = adSec(x) + '   ';
      d.hiz = 0.28 + Math.random() * 0.4;
      d.y = bastan ? 0 : Math.random() * h / boyut;
      d.bas = Math.floor(d.y);
      return d;
    };
    const olcekle = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      w = mx.clientWidth; h = mx.clientHeight;
      tuval.width = w * r; tuval.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0);
      boyut = w < 640 ? 14 : 18;
      sutunlariOlc();
      const n = Math.ceil(w / boyut);
      damlalar = Array.from({ length: n }, (_, i) => yeniDamla({ renk: RENK[i % 3] }, i * boyut + boyut / 2, false));
      ctx.fillStyle = '#0A0F2C'; ctx.fillRect(0, 0, w, h);
    };
    const harf = (d, hucre) => { const i = hucre - d.bas; return i >= 0 ? d.ad[i % d.ad.length] : ' '; };
    const ciz = t => {
      if (!gorunur) return;
      requestAnimationFrame(ciz);
      if (t - son < 50) return; son = t;
      ctx.fillStyle = 'rgba(10,15,44,0.12)'; ctx.fillRect(0, 0, w, h);
      ctx.font = `600 ${boyut}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      damlalar.forEach((d, i) => {
        const x = i * boyut + boyut / 2, hucre = Math.floor(d.y), y = (hucre + 1) * boyut;
        const bas = harf(d, hucre), once = harf(d, hucre - 1);
        if (once !== ' ') { ctx.fillStyle = d.renk; ctx.globalAlpha = 0.85; ctx.fillText(once, x, y - boyut); }
        if (bas !== ' ') { ctx.fillStyle = '#CFF7FC'; ctx.globalAlpha = 0.95; ctx.fillText(bas, x, y); }
        ctx.globalAlpha = 1;
        d.y += d.hiz;
        if (y > h && Math.random() > 0.97) yeniDamla(d, x, true);
      });
      ctx.textAlign = 'start';
    };
    olcekle(); new ResizeObserver(olcekle).observe(mx);
    if (sakinMx) {
      // hareketsiz: tek kare yağmur izi
      for (let k = 0; k < 40; k++) { gorunur = true; son = -1e9; ciz(k * 60); } gorunur = false;
    } else {
      new IntersectionObserver(([g]) => { const once = gorunur; gorunur = g.isIntersecting; if (gorunur && !once) requestAnimationFrame(ciz); }).observe(mx);
      // ara sıra bir logo "yakalanır" ve parlar
      setInterval(() => {
        if (!gorunur) return;
        const adaylar = $$('.mx-sutun .mx-kart:not(.soluk)', mx); if (!adaylar.length) return;
        const k = adaylar[(Math.random() * adaylar.length) | 0];
        k.classList.add('parla'); setTimeout(() => k.classList.remove('parla'), 1400);
      }, 900);
    }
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
