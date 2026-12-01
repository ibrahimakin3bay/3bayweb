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

  // Güvenli sürüş canlı demo: gerçek kamera görüntüleri, kendiliğinden sırayla döner
  const cam = $('[data-cam]');
  if (cam) {
    const img = $('.cam-img', cam), dot = $('.cam-dot', cam);
    const chips = $$('[data-event]');
    chips.forEach(c => { const p = new Image(); p.src = c.dataset.img; });  // önceden yükle
    let i = 0, timer = null;
    const show = chip => {
      i = chips.indexOf(chip);
      chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
      if (!img.src.endsWith(chip.dataset.img)) {
        img.classList.add('fade');
        setTimeout(() => { img.src = chip.dataset.img; img.alt = 'Kamera görüntüsü: ' + chip.dataset.alert; img.classList.remove('fade'); }, 180);
      }
      const col = chip.dataset.col;
      dot.style.background = col; dot.style.boxShadow = `0 0 0 5px ${col}33`;
      $('[data-cam-name]', cam).textContent = chip.dataset.cam;
      $('[data-cam-alert]', cam).textContent = chip.dataset.alert;
      $('[data-cam-desc]', cam).textContent = chip.dataset.desc;
    };
    const stop = () => { clearInterval(timer); timer = null; };
    chips.forEach(c => c.addEventListener('click', () => { stop(); show(c); }));
    if (chips[0]) show(chips[0]);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) {
      timer = setInterval(() => { if (!document.hidden) show(chips[(i + 1) % chips.length]); }, 4500);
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
