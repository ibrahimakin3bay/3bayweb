#!/usr/bin/env python3
"""3 Bay Teknoloji sitesini derler.

content/ içindeki JSON ve Markdown dosyalarını, sablonlar/ ve sayfalar/
içindeki şablonlarla birleştirip _site/ klasörüne statik HTML üretir.
Yalnızca Python standart kütüphanesi kullanılır:  python3 build.py
"""
import datetime, html, json, re, shutil
from pathlib import Path

KOK = Path(__file__).parent
CIKTI = KOK / "_site"
ICERIK = KOK / "content"

MENU = [
    ("guvenli-surus.html", "Güvenli Sürüş"),
    ("cozumler.html", "Çözümler"),
    ("urunler.html", "Ürünler"),
    ("teknoloji.html", "Teknoloji"),
    ("kurumsal.html", "Kurumsal"),
    ("blog.html", "Blog"),
    ("iletisim.html", "İletişim"),
]

e = lambda s: html.escape(str(s), quote=True)


def oku_json(ad):
    return json.loads((ICERIK / ad).read_text(encoding="utf-8"))


def on_bilgi(metin):
    """--- ile ayrılmış basit 'anahtar: değer' başlığını ve gövdeyi döndürür."""
    meta = {}
    if metin.startswith("---"):
        _, ust, metin = metin.split("---", 2)
        for satir in ust.strip().splitlines():
            if ":" in satir:
                k, v = satir.split(":", 1)
                meta[k.strip()] = v.strip()
    return meta, metin.strip()


def satir_ici(t):
    t = e(t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', t)
    return t


def markdown(md):
    """Basit Markdown: ## başlık, - liste, paragraf, **kalın**, [bağlantı](adres)."""
    cikti, liste = [], False
    for blok in re.split(r"\n\s*\n", md.strip()):
        satirlar = blok.strip().splitlines()
        if satirlar[0].startswith("## "):
            cikti.append(f"<h2>{satir_ici(satirlar[0][3:])}</h2>")
            satirlar = satirlar[1:]
            if not satirlar:
                continue
        if all(s.startswith("- ") for s in satirlar):
            cikti.append("<ul>" + "".join(f"<li>{satir_ici(s[2:])}</li>" for s in satirlar) + "</ul>")
        else:
            cikti.append(f"<p>{satir_ici(' '.join(satirlar))}</p>")
    return "\n".join(cikti)


def tel_link(t):
    return "tel:+90" + re.sub(r"\D", "", t).lstrip("0")


# Türkçe alfabe sırası (referanslar vb. için)
TR_ALFABE = "abcçdefgğhıijklmnoöprsştuüvyz"


def tr_sira(metin):
    kucuk = metin.replace("I", "ı").replace("İ", "i").lower()
    return [TR_ALFABE.index(h) if h in TR_ALFABE else 100 + ord(h) for h in kucuk]


# ---------- Bloklar ----------
IKON = {
    "instagram": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg>',
    "facebook": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    "x": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>',
    "linkedin": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>',
    "youtube": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/></svg>',
}
SOSYAL_AD = {"instagram": "Instagram", "facebook": "Facebook", "x": "X", "linkedin": "LinkedIn", "youtube": "YouTube"}


def bloklar(site, kok):
    sosyal = {k: v for k, v in site["sosyal"].items() if v}
    b = {}
    b["sosyal_ikonlar"] = "\n".join(
        f'<a class="icon-link" href="{e(u)}" aria-label="{SOSYAL_AD[k]}" rel="noopener" target="_blank">{IKON[k]}</a>' for k, u in sosyal.items())
    b["alt_sosyal"] = "\n".join(f'<a href="{e(u)}" rel="noopener" target="_blank">{SOSYAL_AD[k]}</a>' for k, u in sosyal.items())
    b["iletisim_sosyal"] = "\n".join(
        f'<a class="soc" href="{e(u)}" rel="noopener" target="_blank" style="display:flex;align-items:center;gap:12px;padding:16px 18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:14px;color:#fff;font-weight:600">{IKON[k]} {SOSYAL_AD[k]}</a>'
        for k, u in sosyal.items())
    wa = re.sub(r"\D", "", site.get("whatsapp", ""))
    if wa:
        wa_url = "https://wa.me/" + (wa if wa.startswith("90") else "90" + wa.lstrip("0"))
        b["whatsapp_buton"] = f'<a class="wa flow" href="{wa_url}" aria-label="WhatsApp ile yazın" rel="noopener" target="_blank"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/></svg></a>'
        b["whatsapp_link"] = f'<a class="btn btn-ghost" href="{wa_url}" rel="noopener" target="_blank">WhatsApp\'tan yazın</a>'
    else:
        b["whatsapp_buton"] = ""
        b["whatsapp_link"] = ""
    gf = site.get("google_form") or {}
    adres = (gf.get("adres") or "").strip()
    if adres and "/viewform" in adres:
        adres = adres.split("/viewform")[0] + "/formResponse"
    alanlar = {k: v for k, v in (gf.get("alanlar") or {}).items() if v}
    b["form_adresi"] = e(adres) if alanlar.get("ad") and alanlar.get("telefon") else ""
    b["form_alanlari"] = e(json.dumps(alanlar, ensure_ascii=False))
    b["calisma_saatleri"] = e(site["calisma_saatleri"]) if site.get("calisma_saatleri") else ""

    # Şubeler
    subeler = site["subeler"]
    ofisler = [x for x in subeler if x.get("adres")]  # adresi olmayan il: ofissiz hizmet bölgesi
    b["sube_sekmeleri"] = "\n".join(
        f'<button class="chip" role="tab" data-tab="s{i}" aria-selected="{"true" if i == 0 else "false"}">{e(s["kisa"])}</button>'
        for i, s in enumerate(ofisler))
    paneller = []
    for i, s in enumerate(ofisler):
        q = e(s["adres"]).replace(" ", "+")
        saat = f'<span class="placeholder">Çalışma saatleri: {e(site["calisma_saatleri"])}</span>' if site.get("calisma_saatleri") else ""
        paneller.append(f'''<div class="branch" data-panel-of="sube" data-panel="s{i}"{"" if i == 0 else " hidden"}>
<div class="info"><h3 style="font-size:28px">{e(s["ad"])}</h3><p style="color:var(--muted);line-height:1.6">{e(s["adres"])}</p>
<a class="tel gt" href="{tel_link(s["telefon"])}">{e(s["telefon"])}</a>{saat}
<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><a class="btn btn-deep" href="https://www.google.com/maps/search/?api=1&amp;query={q}" rel="noopener" target="_blank">Yol tarifi al</a><a class="gt" style="font-weight:700" href="{kok}{s["sayfa"]}">{e(s["il"])} hizmetlerimiz →</a></div></div>
<iframe title="{e(s["ad"])} haritası" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={q}&amp;output=embed"></iframe>
</div>''')
    b["sube_panelleri"] = "\n".join(paneller)
    def bolge_karti(s):
        if s.get("adres"):
            ic = f'<p>{e(s["adres"])}</p><p style="color:var(--ink);font-weight:600">{e(s["telefon"])} · {e(site.get("calisma_saatleri", ""))}</p>'
        else:
            ic = f'<p>{e(s["il"])} genelinde yerinde keşif, kurulum ve teknik destek.</p><p style="color:var(--ink);font-weight:600">Keşif ve demo için iletişim formu</p>'
        return (f'<a class="card" href="{kok}{s["sayfa"]}"><span class="tag">{e(s["il"])}</span>'
                f'<h3>{e(s["il"])} araç takip ve araç içi kamera</h3>{ic}<span class="more gt">{e(tr_buyuk(s["il"]))} →</span></a>')
    b["bolge_kartlari"] = "\n".join(bolge_karti(s) for s in subeler)
    b["bolge_linkleri"] = " · ".join(f'<a href="{kok}{s["sayfa"]}">{e(s["il"])} araç takip</a>' for s in subeler) + f' · <a href="{kok}arac-kamerasi-zorunlulugu.html">Kamera zorunluluğu</a> · <a href="{kok}takograf-zorunlulugu.html">Takograf zorunluluğu</a> · <a href="{kok}uetds-zorunlulugu.html">U-ETDS zorunluluğu</a> · <a href="{kok}uyum-kontrol.html">Uyum testi</a>'

    b["arac3d"] = arac3d_bolumu(kok)
    b["kamera_konsol"] = kamera_konsol(kok)
    b["gun24"] = gun24_bolumu(kok)
    b["panel_demo"] = panel_demo(kok)
    b["yapilandirici"] = yapilandirici(kok, b["form_alanlari"], b["form_adresi"])
    b["uyum_araci"] = uyum_araci(kok, b["form_alanlari"], b["form_adresi"])
    # Sektörler (ana sayfa mozaiği): content/sektorler.json, görseller assets/sektor/<gorsel>.webp
    def boyut_sektor(g):
        try:
            w, h = Image_boyut(KOK / "assets" / "sektor" / f"{g}.webp")
            return f' width="{w}" height="{h}"'
        except Exception:
            return ""
    def sektor_karo(k, i):
        oz = "".join(f"<li>{e(x)}</li>" for x in k["ozellikler"])
        return (f'<a class="sektor{" " + k["boyut"] if k.get("boyut") else ""}" href="{kok}cozumler.html" style="--i:{i}">'
                f'<img src="{kok}assets/sektor/{e(k["gorsel"])}.webp" alt="{e(k["ad"])} araç takip"{boyut_sektor(k["gorsel"])} loading="lazy" decoding="async">'
                f'<span class="sektor-isik" aria-hidden="true"></span><span class="sektor-ok" aria-hidden="true">→</span>'
                f'<div class="sektor-govde"><h3>{e(k["ad"])}</h3><div class="sektor-detay"><div><p>{e(k["ozet"])}</p><ul>{oz}</ul></div></div></div></a>')
    b["sektor_karolari"] = "\n".join(sektor_karo(k, i) for i, k in enumerate(oku_json("sektorler.json")))

    # Çözümler
    cozumler = oku_json("cozumler.json")
    kategoriler = ["Tümü"] + sorted({c["kategori"] for c in cozumler}, key=["Kamu", "Güvenli", "Kârlı", "Verimli", "Yasal"].index)
    b["cozum_filtreleri"] = "\n".join(
        f'<button class="chip" data-value="{e(k)}" aria-pressed="{"true" if k == "Tümü" else "false"}">{e(k)}</button>' for k in kategoriler)
    b["cozum_sayisi"] = str(len(cozumler))
    b["cozum_kartlari"] = "\n".join(
        f'''<a class="card" data-cat="{e(c["kategori"])}" href="{kok}{e(c.get("baglanti", "iletisim.html"))}"><span class="tag">{e(c["kategori"])}</span><h3>{e(c["baslik"])}</h3><p>{e(c["aciklama"])}</p><span class="more gt">{"İncele" if c.get("baglanti") else "Teklif al"} →</span></a>'''
        for c in cozumler)

    # Ürünler
    urun = oku_json("urunler.json")
    pk = []
    for p in urun["paketler"]:
        lis = "".join(f"<li>{e(o)}</li>" for o in p["ozellikler"])
        if p.get("one_cikan"):
            pk.append(f'''<div class="pkg featured"><div class="blob a" style="width:300px;height:300px;right:-100px;top:-120px;position:absolute"></div><span class="tag flow" style="color:#fff">EN ÇOK TERCİH EDİLEN</span><h3 style="font-size:24px">{e(p["ad"])}</h3><p>{e(p["ozet"])}</p><ul>{lis}</ul><a class="btn btn-white" href="{kok}iletisim.html">Fiyat al</a></div>''')
        else:
            pk.append(f'''<div class="pkg"><h3 style="font-size:24px">{e(p["ad"])}</h3><p style="color:var(--muted)">{e(p["ozet"])}</p><ul>{lis}</ul><a class="btn btn-line" href="{kok}iletisim.html">Fiyat al</a></div>''')
    b["paketler"] = "\n".join(pk)
    b["nesne_takibi"] = "\n".join(
        f'''<div class="card"><h3 style="font-size:24px">{e(n["ad"])}</h3><p>{e(n["ozet"])}</p>{f'<p style="color:var(--ink-2);font-size:14px">{e(n["not"])}</p>' if n.get("not") else ""}<a class="more gt" href="{kok}iletisim.html">Teklif al →</a></div>'''
        for n in urun["nesne_takibi"])

    # Referanslar
    refs = sorted(oku_json("referanslar.json"), key=lambda r: tr_sira(r["ad"]))
    def boyut(yol):
        try:
            w, h = Image_boyut(KOK / yol)
            return f' width="{w}" height="{h}"'
        except Exception:
            return ""
    def ref_kart(r):
        logo = r.get("logo")
        ad = e(r["ad"])
        alt = f'<small>{e(r.get("kisa") or r["tur"])}</small>'
        if logo and (KOK / logo).exists():
            icerik = f'<img src="{kok}{e(logo)}" alt="{ad}"{boyut(logo)} loading="lazy"><span class="ref-ad">{ad}</span>'
        else:
            icerik = f'{ad}{alt}'
        return f'<div class="ref{" ref-logo" if logo and (KOK / logo).exists() else ""}" data-cat="{e(r["tur"])}">{icerik}</div>'
    b["referans_bolge"] = "\n".join(ref_kart(r) for r in refs if r.get("grup") == "bolge")
    # Arvento referansları: araç sayısı ("arac") girilenler büyükten küçüğe en önde, kalanlar alfabetik
    arv = sorted((r for r in refs if r.get("grup") != "bolge"), key=lambda r: -(r.get("arac") or 0))
    b["referans_kartlari"] = "\n".join(ref_kart(r) for r in arv)
    # Referanslar "Matrix" bandı: bölge referanslarımız + Arvento referansları; logolar sütunlarda aşağı akar,
    # arkada Aurora renkli karakter yağmuru (assets/app.js). data-doldur: logo azsa sütunlar kopyalarla doldurulur
    def mx_ogesi(r):
        logo = r.get("logo")
        ad = e(r["ad"])
        ic = (f'<img src="{kok}{e(logo)}" alt="{ad}"{boyut(logo)} loading="lazy" decoding="async">'
              if logo and (KOK / logo).exists() else f'<span>{e(r.get("kisa") or r["ad"])}</span>')
        return f'<li class="mx-kart" data-cat="{e(r["tur"])}" title="{ad}">{ic}</li>'
    bolge_mx = [r for r in refs if r.get("grup") == "bolge"]
    b["referans_matrix"] = f'''<section class="mx" id="referanslar" aria-label="Referanslar" data-mx>
<canvas class="mx-yagmur" aria-hidden="true"></canvas>
<div class="mx-blok" id="bolge-referanslari" data-doldur>
<div class="wrap mx-ust">
<div><p class="logo-ust">Referanslarımız</p>
<h2>Bölgemizde bizimle <span class="gt">çalışan kurumlar</span></h2>
<p class="mx-alt">Büyükşehir belediyeleri ve su idareleri, filolarını 3 Bay ile Arvento üzerinden yönetiyor.</p></div>
</div>
<div class="mx-sahne mx-kisa">
<ul class="mx-liste" aria-label="Bölge referanslarımız">{"".join(mx_ogesi(r) for r in bolge_mx)}</ul>
</div>
</div>
<div class="mx-blok" id="arvento-referanslari">
<div class="wrap mx-ust">
<div><p class="logo-ust">Arvento referansları</p>
<h2>1.000+ araçlı <span class="gt">Arvento referansları</span></h2>
<p class="mx-alt">Dünya genelinde 130.000'i aşkın müşteri ve 1.400.000'i aşkın araç Arvento ile takip ediliyor. Aşağıdaki {len(arv)} kurumun her biri Arvento ile 1.000'in üzerinde araç takip ediyor.</p></div>
<div class="chips mx-filtre" role="group" aria-label="Arvento referanslarını süz"><button class="chip" data-mx-filtre="Tümü" aria-pressed="true">Tümü</button><button class="chip" data-mx-filtre="Kamu" aria-pressed="false">Kamu</button><button class="chip" data-mx-filtre="Özel" aria-pressed="false">Özel</button></div>
</div>
<div class="mx-sahne">
<ul class="mx-liste" aria-label="Arvento referansları">{"".join(mx_ogesi(r) for r in arv)}</ul>
</div>
<p class="wrap mx-not">Rakamlar ve bu bölümdeki Arvento referansları Arvento beyanıdır.</p>
</div>
</section>'''
    def serit_ogesi(r, gizli=False):
        logo = r.get("logo")
        if logo and (KOK / logo).exists():
            ic = f'<img src="{kok}{e(logo)}" alt="{"" if gizli else e(r["ad"])}"{boyut(logo)} loading="lazy">'
        else:
            ic = f'<span>{e(r.get("kisa") or r["ad"])}</span>'
        return f'<li class="logo-kart"{" aria-hidden=\"true\"" if gizli else ""} title="{e(r["ad"])}">{ic}</li>'
    bolge = [r for r in refs if r.get("grup") == "bolge"]
    # Kesintisiz kayma için liste iki kez yazılır; ikinci kopya ekran okuyuculardan gizlenir
    b["referans_seridi"] = "".join(serit_ogesi(r) for r in bolge) + "".join(serit_ogesi(r, True) for r in bolge)
    return b


# Mevzuat uyum kontrolcüsü: content/uyum.json kurallarından etkileşimli araç (ana sayfa ve uyum-kontrol.html)
IKONLAR = {
    "otomobil": '<path d="M5 16v-3.5L7 7.5h10l2 5V16"/><path d="M3.5 16h17v2.5h-17z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/>',
    "taksi": '<path d="M10 4.5h4V7h-4z"/><path d="M5 16v-3.5L7 7.5h10l2 5V16"/><path d="M3.5 16h17v2.5h-17z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/>',
    "minibus": '<path d="M3 17V8.5C3 7.7 3.7 7 4.5 7H16l4.5 5v5z"/><path d="M3 12h17.5M8 7v5M13 7v5"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>',
    "otobus": '<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 11h16M8 3.5v7.5M16 3.5v7.5"/><path d="M7 17.5V20M17 17.5V20"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
    "servis": '<path d="M3 17V8.5C3 7.7 3.7 7 4.5 7H16l4.5 5v5z"/><path d="M3 12h17.5"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/><path d="M7 9.5h4"/>',
    "kamyon": '<path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3.5h-7.5"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
    "cop": '<path d="M2.5 8.5c0-1.7 1.3-3 3-3h8v11h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3.5h-7.5"/><path d="M6 8.5v5M9.5 8.5v5"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
    "kamyonet": '<path d="M3 16.5V9h10v7.5"/><path d="M13 11h4l3 3v2.5h-7"/><path d="M3 16.5h17"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>',
}


def ikon(ad):
    return (f'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IKONLAR.get(ad, IKONLAR["otomobil"])}</svg>')


def alt_yazi(t):
    return f'<small>{e(t["alt"])}</small>' if t.get("alt") else ""


def uyum_araci(kok, form_alanlari, form_adresi):
    u = oku_json("uyum.json")
    secenekler = "".join(
        f'<label class="uy-tip"><input type="radio" name="uy-tip" value="{e(t["id"])}"{" checked" if i == 0 else ""}>'
        f'<span class="uy-tip-kart">{ikon(t["ikon"])}<b>{e(t["ad"])}</b>{alt_yazi(t)}</span></label>'
        for i, t in enumerate(u["arac_tipleri"]))
    veri = json.dumps({k: v for k, v in u.items() if not k.startswith("_")}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<section class="uyum" id="uyum" aria-labelledby="uyum-baslik" data-uyum>
<div class="wrap">
<div class="uyum-ust"><p class="logo-ust">Mevzuat uyum testi · 30 saniye</p>
<h2 id="uyum-baslik">Aracınız <span class="gt">zorunluluklara</span> hazır mı?</h2>
<p class="sub">Araç tipini ve model yılını seçin; kamera, takip sistemi ve takograf zorunluluklarını, son tarihleri ve cezaları anında görün.</p></div>
<div class="uyum-izgara">
<form class="uyum-sorular" onsubmit="return false">
<fieldset><legend><span class="uy-no">1</span> Araç tipi</legend><div class="uy-tipler">{secenekler}</div></fieldset>
<fieldset><legend><span class="uy-no">2</span> Model yılı</legend>
<div class="uy-yil"><output class="uy-yil-deger" for="uy-yil">2022</output><input id="uy-yil" type="range" min="1985" max="2027" step="1" value="2022" aria-label="Model yılı"></div>
<div class="uy-yil-olcek" aria-hidden="true"><span>1985</span><span>2000</span><span>2015</span><span>2027</span></div></fieldset>
<fieldset class="uy-alan" data-soru="alan"><legend><span class="uy-no">3</span> Araç nerede çalışıyor?</legend>
<div class="uy-segment"><label><input type="radio" name="uy-alan" value="ic" checked><span>Şehir içi / belediye sınırları</span></label><label><input type="radio" name="uy-alan" value="dis"><span>Şehirlerarası</span></label></div></fieldset>
<fieldset class="uy-alan" data-soru="koltuk"><legend><span class="uy-no">4</span> Koltuk sayısı</legend>
<div class="uy-segment"><label><input type="radio" name="uy-koltuk" value="evet"><span>Sürücü dahil 17'den fazla</span></label><label><input type="radio" name="uy-koltuk" value="hayir" checked><span>17 ve altı</span></label></div></fieldset>
</form>
<div class="uyum-sonuc" aria-live="polite">
<div class="uy-ozet"><svg class="uy-halka" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="uy-halka-iz"/><circle cx="60" cy="60" r="52" class="uy-halka-dolu"/></svg>
<div class="uy-ozet-metin"><strong class="uy-sayi">0</strong><span class="uy-sayi-alt">gün</span></div>
<div class="uy-ozet-yazi"><p class="uy-durum-etiket"></p><h3 class="uy-hukum"></h3><p class="uy-hukum-alt"></p></div></div>
<div class="uy-kartlar"></div>
<div class="uy-cta">
<button type="button" class="btn flow uy-teklif-ac">Uyum teklifi al</button>
<a class="btn btn-ghost uy-gun" href="{kok}index.html#gun24">Bu aracın 24 saati ↓</a>
</div>
<div class="uy-form" hidden>
<form class="form" data-form data-alanlar="{form_alanlari}" action="{form_adresi}" method="post">
<input type="hidden" name="kaynak" value="Uyum testi">
<input type="hidden" name="konu" value="BİLGİ ALMA">
<div class="two"><label>Ad Soyad<input type="text" name="ad" required autocomplete="name"></label><label>Telefon<input type="tel" name="telefon" required autocomplete="tel" placeholder="05XX XXX XX XX"></label></div>
<label>Firma / kurum<input type="text" name="firma" autocomplete="organization"></label>
<label class="consent"><input type="checkbox" name="kvkk" required><span><a href="{kok}kvkk.html">KVKK Aydınlatma Metni</a>'ni okudum, onaylıyorum.</span></label>
<button class="btn flow" type="submit">Beni arayın</button>
</form><p class="form-msg" role="status" hidden></p></div>
<p class="uy-dipnot">Kaynak: Resmî Gazete 19.08.2025/32991 ve 27.02.2026/33181; Karayolu Taşıma Yönetmeliği md. 40 (U-ETDS). Bilgilendirme amaçlıdır; aracınızın durumunu muayene istasyonuyla teyit edin. Son kontrol: {e(u["son_kontrol"])}.</p>
</div>
</div>
</div>
<button type="button" class="uy-mini" hidden><span class="uy-mini-metin"></span><span aria-hidden="true">Sonuç ↓</span></button>
<script type="application/json" class="uy-veri">{veri}</script>
</section>'''


def kamera_konsol(kok):
    """Güvenli Sürüş girişindeki canlı izleme konsolu (örnek akış): content/kamera_konsol.json."""
    k = oku_json("kamera_konsol.json")
    O = k["olaylar"]; ilk = O[0]
    KANAL = {"ic": "İÇ KAMERA", "yol": "YOL KAMERASI"}
    def kat(o, i):
        x, y, w, h = o["kutu"]; fx, fy, z = o["odak"]
        return (f'<div class="kk-kat{" aktif" if i == 0 else ""}" data-i="{i}" style="--fx:{fx * 100}%;--fy:{fy * 100}%;--z:{z};--bx:{x}%;--by:{y}%;--bw:{w}%;--bh:{h}%">'
                f'<img src="{kok}assets/kamera/{e(o["gorsel"])}.webp" alt="" width="1280" height="720" decoding="async"{"" if i == 0 else " loading=\"lazy\""}>'
                f'<span class="kk-kutu" data-seviye="{e(o["seviye"])}"><i></i><i></i><i></i><i></i><b>{e(o["etiket"])}</b></span></div>')
    katlar = "".join(kat(o, i) for i, o in enumerate(O))
    pip = "".join(f'<img src="{kok}assets/kamera/{e(o["gorsel"])}.webp" alt="" width="1280" height="720" loading="lazy" decoding="async" data-i="{i}"{" class=\"aktif\"" if i == next(j for j, x in enumerate(O) if x["kanal"] != ilk["kanal"]) else ""}>' for i, o in enumerate(O))
    dugmeler = "".join(f'<button type="button" data-kk="{i}" aria-pressed="{"true" if i == 0 else "false"}"><span class="kk-d-nokta" data-seviye="{e(o["seviye"])}"></span>{e(o["dugme"])}</button>' for i, o in enumerate(O))
    adimlar = "".join(f'<li><span></span>{e(a)}</li>' for a in k["adimlar"])
    veri = json.dumps({"olaylar": O, "kanal": KANAL}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<div class="kk" data-kk-konsol>
<div class="kk-ust" aria-hidden="true"><span class="kk-rec"><i></i>CANLI</span><span class="kk-kanal">{KANAL[ilk["kanal"]]}</span><span class="kk-bilgi">ARAÇ 07 · <b class="kk-hiz">58</b> km/s · <b class="kk-saat">--:--:--</b></span><span class="kk-etiket">Örnek akış</span></div>
<div class="kk-govde">
<div class="kk-ekran" aria-hidden="true">
{katlar}
<div class="kk-tarama"></div>
<button type="button" class="kk-pip" tabindex="-1" aria-hidden="true"><span class="kk-pip-ad">{KANAL["yol" if ilk["kanal"] == "ic" else "ic"]}</span>{pip}</button>
<div class="kk-ses"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg><div><small>Araç içi sesli uyarı</small><p class="kk-ses-metin">“{e(ilk["ses"])}”</p></div><span class="kk-dalga"><i></i><i></i><i></i><i></i><i></i></span></div>
</div>
<aside class="kk-yan">
<div class="kk-olay" aria-live="polite"><small class="kk-olay-kanal">{KANAL[ilk["kanal"]]}</small><strong class="kk-olay-baslik">{e(ilk["baslik"])}</strong></div>
<ol class="kk-adimlar" aria-label="Olay anında sistemin adımları">{adimlar}</ol>
<div class="kk-puan"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="kk-puan-iz"/><circle cx="32" cy="32" r="27" class="kk-puan-dolu" pathLength="100"/></svg><div><b class="kk-puan-deger">100</b><small>Sürüş puanı<br>örnek veri</small></div></div>
<ul class="kk-gunluk" aria-label="Son olaylar"></ul>
</aside>
</div>
<div class="kk-secici" role="group" aria-label="Algılama örneğini seçin">{dugmeler}</div>
<script type="application/json" class="kk-veri">{veri}</script>
</div>'''


def arac3d_bolumu(kok):
    """Ana sayfadaki 3B araç keşfi: content/arac3d.json (araç modelleri ve noktalar); Three.js yalnızca bölüm görünürken yüklenir."""
    v = oku_json("arac3d.json")
    arac = v["araclar"][v["varsayilan"]]
    ids = arac["noktalar"]
    N = v["noktalar"]
    liste = "".join(
        f'<li><button type="button" data-a3="{e(i)}" aria-pressed="false"><span class="a3-no">{k + 1}</span>'
        f'<span><b>{e(N[i]["ad"])}</b><small>{e(N[i]["kisa"])}</small></span></button></li>' for k, i in enumerate(ids))
    secici = "".join(f'<button type="button" data-a3arac="{e(k)}" aria-pressed="{"true" if k == v["varsayilan"] else "false"}">{e(a["dugme"])}</button>' for k, a in v["araclar"].items())
    veri = json.dumps({k: v[k] for k in ("varsayilan", "eslesme", "araclar", "noktalar")}, ensure_ascii=False).replace("</", "<\\/")
    ilk = N[ids[0]]
    return f'''<section class="arac3d" id="arac3d" aria-labelledby="a3-baslik" data-arac3d data-arac="{e(v["varsayilan"])}" data-modul="{kok}assets/arac3d.js">
<div class="wrap">
<div class="row-head" style="align-items:flex-end"><div><p class="logo-ust">3B keşif</p>
<h2 id="a3-baslik"><span class="a3-ad">{e(arac["baslik"])}</span> <span class="gt">katman katman</span> keşfedin</h2>
<p class="sub" style="margin:10px 0 0">Aracınızı seçin, sürükleyerek döndürün, numaralara dokunun: hangi sensör ne yapıyor, Arvento hangi veriyi topluyor görün.</p>
<div class="a3-secici" role="group" aria-label="Araç tipini seçin">{secici}</div></div></div>
<div class="a3-izgara">
<div class="a3-sahne">
<canvas class="a3-tuval" aria-hidden="true"></canvas>
<div class="a3-noktalar" aria-hidden="true"></div>
<p class="a3-yukleniyor" aria-hidden="true"><span></span>3B model hazırlanıyor</p>
<p class="a3-ipucu" aria-hidden="true">↔ Sürükleyerek döndürün</p>
<div class="a3-panel" aria-live="polite"><p class="a3-panel-no">1 / {len(ids)}</p><h3>{e(ilk["ad"])}</h3><p>{e(ilk["metin"])}</p><a href="{kok}{e(ilk["baglanti"])}">Ayrıntılı bilgi →</a></div>
</div>
<ol class="a3-liste">{liste}</ol>
</div>
</div>
<script type="application/json" class="a3-veri">{veri}</script>
</section>'''

def gun24_bolumu(kok):
    """'24 saat' kaydırma hikâyesi (örnek senaryolar): content/gun24.json; araç tipi uyum testinden ya da düğmelerden seçilir."""
    import random
    g = oku_json("gun24.json")
    rnd = random.Random(24)
    binalar, pencereler, x = [], [], -10
    while x < 1210:
        w = rnd.randint(38, 92); h = rnd.randint(70, 250); y = 470 - h
        binalar.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h + 40}" rx="2"/>')
        for py in range(y + 14, 450, 22):
            for px in range(x + 8, x + w - 10, 16):
                if rnd.random() < 0.42:
                    pencereler.append(f'<rect x="{px}" y="{py}" width="7" height="9" class="p{rnd.randint(1, 3)}"/>')
        x += w + rnd.randint(4, 16)
    yildiz = "".join(f'<circle cx="{rnd.randint(0, 1200)}" cy="{rnd.randint(10, 260)}" r="{rnd.choice([0.8, 1, 1.4])}"/>' for _ in range(90))
    far = lambda fx, fy: f'<path class="g24-far-isik" d="M{fx} {fy} L{fx + 90} {fy - 20} L{fx + 90} {fy + 20} Z"/><circle cx="{fx}" cy="{fy}" r="2.2" class="g24-far"/>'
    teker = lambda *xs: "".join(f'<circle cx="{t}" cy="4" r="6" class="g24-teker"/>' for t in xs)
    ARACLAR = {
        "kamyon": far(31, -6) + '<rect x="-34" y="-26" width="44" height="24" rx="3" class="g24-kasa"/><rect x="-34" y="-28" width="44" height="4" rx="2" class="g24-serit"/><rect x="10" y="-22" width="20" height="20" rx="4" class="g24-kabin"/><rect x="20" y="-19" width="9" height="8" rx="1.5" class="g24-cam"/><rect x="-34" y="-3" width="64" height="5" rx="2" class="g24-sasi"/>' + teker(-22, -8, 20),
        "tir": far(33, -6) + '<rect x="-62" y="-30" width="68" height="28" rx="2" class="g24-kasa"/><rect x="-62" y="-30" width="68" height="4" class="g24-serit"/><rect x="8" y="-24" width="24" height="22" rx="4" class="g24-kabin"/><rect x="21" y="-20" width="10" height="9" rx="1.5" class="g24-cam"/><rect x="-62" y="-3" width="94" height="5" rx="2" class="g24-sasi"/>' + teker(-52, -40, -28, 14, 26),
        "otobus": far(41, -4) + '<rect x="-44" y="-30" width="86" height="30" rx="6" class="g24-kabin"/><rect x="-44" y="-6" width="86" height="4" class="g24-serit"/>' + "".join(f'<rect x="{-38 + i * 13}" y="-25" width="10" height="11" rx="1.5" class="g24-cam"/>' for i in range(6)) + '<rect x="36" y="-26" width="5" height="16" rx="1.5" class="g24-cam"/>' + teker(-28, 26),
        "minibus": far(31, -4) + '<path d="M-32 0 V-22 Q-32 -26 -28 -26 H18 L31 -14 V0 Z" class="g24-kabin"/><rect x="-32" y="-6" width="63" height="4" class="g24-serit"/>' + "".join(f'<rect x="{-27 + i * 12}" y="-22" width="9" height="9" rx="1.5" class="g24-cam"/>' for i in range(4)) + '<path d="M21 -22 L28 -14 H21 Z" class="g24-cam"/>' + teker(-20, 19),
        "kamyonet": far(27, -4) + '<path d="M-30 0 V-24 H12 L27 -12 V0 Z" class="g24-kasa"/><rect x="-30" y="-6" width="57" height="4" class="g24-serit"/><path d="M13 -21 L24 -12 H13 Z" class="g24-cam"/>' + teker(-18, 16),
        "taksi": far(27, -3) + '<path d="M-28 0 V-9 L-16 -11 L-8 -20 H10 L18 -11 L27 -9 V0 Z" class="g24-kabin"/><rect x="-5" y="-25" width="10" height="5" rx="1.5" fill="#FFB020"/><path d="M-6 -18 H1 V-12 H-13 Z M3 -18 H9 L15 -12 H3 Z" class="g24-cam"/><rect x="-28" y="-6" width="55" height="3" class="g24-serit"/>' + teker(-16, 16),
        "otomobil": far(27, -3) + '<path d="M-28 0 V-9 L-16 -11 L-8 -20 H10 L18 -11 L27 -9 V0 Z" class="g24-kabin"/><path d="M-6 -18 H1 V-12 H-13 Z M3 -18 H9 L15 -12 H3 Z" class="g24-cam"/><rect x="-28" y="-6" width="55" height="3" class="g24-serit"/>' + teker(-16, 16),
    }
    arac_g = "".join(f'<g class="g24-tip" data-tip="{k}"{"" if k == "kamyon" else " hidden"}>{v}</g>' for k, v in ARACLAR.items())
    v = g["senaryolar"][g["varsayilan"]]
    dugmeler = "".join(f'<button type="button" data-g24="{k}" aria-pressed="{"true" if k == g["varsayilan"] else "false"}">{e(sc["dugme"])}</button>' for k, sc in g["senaryolar"].items())
    olay_liste = "".join(
        f'<li>{int(o["saat"]) % 24:02d}:{int(round((o["saat"] % 1) * 60)) % 60:02d} · {e(o["baslik"])}: {e(o["metin"])}</li>' for o in v["olaylar"])
    veri = json.dumps({k: g[k] for k in ("varsayilan", "eslesme", "senaryolar")}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<section class="gun24" id="gun24" aria-labelledby="g24-baslik" data-gun24>
<div class="g24-yapis">
<div class="g24-gok" aria-hidden="true"></div>
<svg class="g24-sahne" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<g class="g24-yildizlar">{yildiz}</g>
<g class="g24-gunes"><circle r="34" class="g24-gunes-c"/><circle r="70" class="g24-gunes-hale"/></g>
<g class="g24-ay"><circle r="22"/><circle r="22" cx="9" cy="-6" class="g24-ay-golge"/></g>
<path class="g24-tepe" d="M0 430 C150 380 260 410 380 392 S620 350 760 386 S1020 360 1200 392 V600 H0Z"/>
<g class="g24-binalar">{"".join(binalar)}</g>
<g class="g24-pencereler">{"".join(pencereler)}</g>
<path class="g24-zemin" d="M0 470 H1200 V600 H0Z"/>
<path class="g24-yol" id="g24-yol" d="M-40 548 C120 500 230 570 380 528 S620 470 760 520 S980 572 1100 520 S1220 498 1260 506"/>
<path class="g24-yol-cizgi" d="M-40 548 C120 500 230 570 380 528 S620 470 760 520 S980 572 1100 520 S1220 498 1260 506"/>
<g class="g24-imler"></g>
<g class="g24-arac"><g class="g24-arac-ic">{arac_g}</g></g>
</svg>
<div class="wrap g24-ust">
<p class="logo-ust">Örnek senaryo · kaydırarak izleyin</p>
<h2 id="g24-baslik">Bir <span class="g24-ad">{e(v["ad"])}</span> <span class="g24-vurgu">24 saati</span></h2>
<div class="g24-secici" role="group" aria-label="Araç tipini seçin">{dugmeler}</div>
<div class="g24-saat"><output class="g24-saat-deger">06:00</output><span class="g24-dilim">Sabah</span></div>
</div>
<div class="g24-bildirimler" aria-hidden="true"></div>
<div class="g24-zaman" aria-hidden="true"><div class="g24-cubuk"><span class="g24-dolu"></span></div><div class="g24-etiketler"><span>06</span><span>09</span><span>12</span><span>15</span><span>18</span><span>21</span><span>00</span><span>03</span></div></div>
</div>
<ol class="sr-only g24-sr">{olay_liste}</ol>
<script type="application/json" class="g24-veri">{veri}</script>
</section>'''

def yapilandirici(kok, form_alanlari, form_adresi):
    """Filo yapılandırıcı: sektör, araç sayısı, öncelik ve yakıt giderinden paket, modül ve tasarruf önerisi."""
    y = oku_json("yapilandirici.json")
    sektorler = [k["ad"] for k in oku_json("sektorler.json")]
    paketler = [p["ad"] for p in oku_json("urunler.json")["paketler"]]
    sek = "".join(f'<label class="yp-sec"><input type="radio" name="yp-sektor" value="{e(a)}"{" checked" if i == 0 else ""}><span>{e(a)}</span></label>' for i, a in enumerate(sektorler))
    onc = "".join(f'<label class="yp-sec"><input type="checkbox" name="yp-oncelik" value="{e(o["id"])}"{" checked" if o["id"] in ("yakit", "guvenlik") else ""}><span>{e(o["ad"])}</span></label>' for o in y["oncelikler"])
    yak = "".join(f'<label class="yp-sec"><input type="radio" name="yp-yakit" value="{v}"{" checked" if v == 10000 else ""}><span>{v:,} ₺</span></label>'.replace(",", ".") for v in y["yakit_secenekleri"])
    veri = json.dumps({"ayar": {k: v for k, v in y.items() if not k.startswith("_")}, "paketler": paketler}, ensure_ascii=False).replace("</", "<\\/")
    return f'''<section class="yapi" id="yapilandirici" aria-labelledby="yp-baslik" data-yapi>
<div class="wrap">
<div class="row-head" style="align-items:flex-end"><div><p class="logo-ust">Filo yapılandırıcı</p>
<h2 id="yp-baslik">Filonuzu anlatın, <span class="gt">çözümünüz hazır olsun</span></h2>
<p class="sub" style="margin:10px 0 0">Dört soruda filonuza uygun paketi, ek modülleri ve tahmini yakıt tasarrufunuzu görün.</p></div></div>
<div class="yp-izgara">
<form class="yp-sorular" onsubmit="return false">
<fieldset><legend><span class="uy-no">1</span> Sektörünüz</legend><div class="yp-secenekler">{sek}</div></fieldset>
<fieldset><legend><span class="uy-no">2</span> Araç sayısı</legend>
<div class="yp-sayi"><button type="button" class="yp-azalt" aria-label="Araç sayısını azalt">−</button><input type="number" id="yp-arac" min="1" max="2000" value="25" inputmode="numeric" aria-label="Araç sayısı"><button type="button" class="yp-artir" aria-label="Araç sayısını artır">+</button>
<input type="range" id="yp-arac-kaydir" min="1" max="300" value="25" aria-label="Araç sayısı kaydırıcı"></div></fieldset>
<fieldset><legend><span class="uy-no">3</span> Önceliğiniz <small>(birden fazla)</small></legend><div class="yp-secenekler">{onc}</div></fieldset>
<fieldset><legend><span class="uy-no">4</span> Araç başı aylık yakıt</legend><div class="yp-secenekler yp-dort">{yak}</div></fieldset>
</form>
<div class="yp-sonuc" aria-live="polite">
<div class="yp-filo" aria-hidden="true"></div>
<p class="yp-filo-yazi"></p>
<div class="yp-paketler"></div>
<p class="yp-ara">Ek modüller</p>
<div class="yp-moduller"></div>
<div class="yp-tasarruf"><span>Tahmini yıllık yakıt tasarrufu</span><strong class="yp-tl">0 ₺</strong><small></small></div>
<div class="uy-cta"><button type="button" class="btn flow yp-teklif-ac">Bu yapılandırmayla teklif al</button><a class="btn btn-ghost" href="{kok}urunler.html#panel-demo">Panel demosunu dene</a></div>
<div class="uy-form yp-form" hidden>
<form class="form" data-form data-alanlar="{form_alanlari}" action="{form_adresi}" method="post">
<input type="hidden" name="kaynak" value="Filo yapılandırıcı"><input type="hidden" name="konu" value="DEMO TALEBİ">
<div class="two"><label>Ad Soyad<input type="text" name="ad" required autocomplete="name"></label><label>Telefon<input type="tel" name="telefon" required autocomplete="tel" placeholder="05XX XXX XX XX"></label></div>
<label>Firma / kurum<input type="text" name="firma" autocomplete="organization"></label>
<label class="consent"><input type="checkbox" name="kvkk" required><span><a href="{kok}kvkk.html">KVKK Aydınlatma Metni</a>'ni okudum, onaylıyorum.</span></label>
<button class="btn flow" type="submit">Beni arayın</button>
</form><p class="form-msg" role="status" hidden></p></div>
</div>
</div>
</div>
<script type="application/json" class="yp-veri">{veri}</script>
</section>'''


def panel_demo(kok):
    """Denenebilir panel demosu (örnek veri; gerçek Arvento paneli değildir)."""
    yollar = []
    for x in range(40, 600, 80):
        yollar.append(f'<path d="M{x} 0 V400"/>')
    for y in range(40, 400, 80):
        yollar.append(f'<path d="M0 {y} H600"/>')
    return f'''<section class="demo" id="panel-demo" aria-labelledby="demo-baslik" data-demo>
<div class="wrap">
<div class="row-head" style="align-items:flex-end"><div><p class="logo-ust">Panel demosu · örnek veri</p>
<h2 id="demo-baslik">Filo panelini <span class="gt">kendiniz deneyin</span></h2>
<p class="sub" style="margin:10px 0 0">Bir aracı seçin, alarm senaryolarını tetikleyin; panelin size neyi, ne zaman bildirdiğini görün. Bu ekran tanıtım amaçlı bir canlandırmadır, gerçek Arvento paneli değildir.</p></div></div>
<div class="demo-cerceve">
<div class="demo-ust"><span class="demo-noktalar" aria-hidden="true"><i></i><i></i><i></i></span><strong>Filo Paneli</strong><span class="demo-etiket">DEMO · örnek veri</span><span class="demo-saat" aria-hidden="true"></span></div>
<div class="demo-govde">
<div class="demo-araclar" role="listbox" aria-label="Araçlar"></div>
<div class="demo-harita"><svg viewBox="0 0 600 400" aria-hidden="true"><rect width="600" height="400" class="demo-zemin"/><g class="demo-bloklar"></g><g class="demo-yollar">{"".join(yollar)}</g><polygon class="demo-bolge" points="360,200 520,200 520,360 360,360"/><text x="368" y="222" class="demo-bolge-yazi">Döküm sahası</text><g class="demo-noktalar-g"></g></svg>
<div class="demo-toast" role="status" aria-live="polite"></div></div>
<div class="demo-yan">
<div class="demo-kpi"><div><b data-kpi="hareket">0</b><span>Hareket</span></div><div><b data-kpi="rolanti">0</b><span>Rölanti</span></div><div><b data-kpi="park">0</b><span>Park</span></div></div>
<div class="demo-detay" aria-live="polite"></div>
<p class="demo-baslik-kucuk">Olay akışı</p>
<ol class="demo-akis" aria-live="polite"></ol>
</div>
</div>
<div class="demo-senaryolar"><span>Senaryo tetikle:</span>
<button type="button" data-senaryo="hiz">Hız ihlali</button><button type="button" data-senaryo="yakit">Yakıt deposu alarmı</button><button type="button" data-senaryo="dokum">Kaçak döküm</button><button type="button" data-senaryo="kamera">Telefon kullanımı</button><button type="button" data-senaryo="durdur">Aracı uzaktan durdur</button>
</div>
</div>
</div>
</section>'''


def cta(baslik, metin, kok):
    return f'''<section class="wrap" style="padding-bottom:96px"><div class="cta"><div class="blob b" style="width:380px;height:380px;right:-60px;top:-140px"></div><div class="blob a" style="width:320px;height:320px;left:-80px;bottom:-180px"></div>
<div><h2>{baslik}</h2><p>{metin}</p></div><a class="btn btn-white" href="{kok}iletisim.html">Ücretsiz demo iste</a></div></section>'''


# ---------- Blog ----------
def yazilar():
    liste = []
    for dosya in sorted((ICERIK / "blog").glob("*.md")):
        meta, govde = on_bilgi(dosya.read_text(encoding="utf-8"))
        if meta.get("taslak", "hayır").lower() in ("evet", "true", "1"):
            continue
        meta["slug"] = dosya.stem
        meta["govde"] = govde
        liste.append(meta)
    return sorted(liste, key=lambda m: m.get("tarih", ""), reverse=True)


AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]


def tarih_tr(t):
    try:
        d = datetime.date.fromisoformat(t)
        return f"{d.day} {AYLAR[d.month - 1]} {d.year}"
    except ValueError:
        return t


GRADS = ["linear-gradient(135deg,#7B3BFF,#3D6BFF)", "linear-gradient(135deg,#3D6BFF,#13BFD9)",
         "linear-gradient(135deg,#150A3D,#7B3BFF)", "linear-gradient(135deg,#13BFD9,#7B3BFF)"]


def blog_bloklari(liste, kok):
    if not liste:
        return {"blog_filtreleri": "", "blog_kartlari": '<p class="sub" style="grid-column:1/-1">İlk yazılarımız çok yakında burada. Bu arada bizi sosyal medyada takip edin.</p>'}
    kats = ["Tümü"] + sorted({y.get("kategori", "Genel") for y in liste})
    filtre = "\n".join(f'<button class="chip" data-value="{e(k)}" aria-pressed="{"true" if k == "Tümü" else "false"}">{e(k)}</button>' for k in kats)
    kartlar = "\n".join(f'''<a class="post" data-cat="{e(y.get("kategori", "Genel"))}" href="{kok}blog/{y["slug"]}.html">
<div class="thumb" style="background:{GRADS[i % len(GRADS)]}"><span>{e(y.get("kategori", "Genel"))}</span></div>
<div class="body"><h3>{e(y.get("baslik", ""))}</h3><p>{e(y.get("ozet", ""))}</p><small>{e(tarih_tr(y.get("tarih", "")))}</small></div></a>''' for i, y in enumerate(liste))
    return {"blog_filtreleri": f'<div class="chips" data-filter="yazilar" style="margin-bottom:24px">{filtre}</div>', "blog_kartlari": kartlar}


# ---------- Rakam bandı (Arvento altyapısı) ----------
def rakam_bolumu(kok, baglanti=True):
    rakamlar = oku_json("rakamlar.json")
    kartlar = "\n".join(
        f'''<div class="rakam"><span class="donem">{e(r["donem"])}</span><strong><span data-sayac="{r["deger"]}" data-ondalik="{r.get("ondalik", 0)}">{str(r["deger"]).replace(".", ",")}</span> {e(r["birim"])}</strong><span>{e(r["aciklama"])}</span></div>'''
        for r in rakamlar)
    noktalar = "".join(f'<button type="button" aria-label="{i + 1}. rakam"></button>' for i in range(len(rakamlar)))
    link = f'<a class="btn btn-white" href="{kok}teknoloji.html">Teknolojiyi keşfet</a>' if baglanti else ""
    return f'''<section class="hero rakam-bandi" data-rakamlar>
<div class="blob a" style="width:460px;height:460px;left:-140px;top:-200px"></div>
<div class="blob c" style="width:400px;height:400px;right:-80px;bottom:-220px"></div>
<div class="wrap" style="padding-top:72px;padding-bottom:64px">
<div class="row-head"><h2 style="font-size:clamp(28px,3.4vw,40px);font-weight:800;margin:0">Arvento altyapısı <span class="gl">rakamlarla</span></h2>{link}</div>
<div class="rakam-iz" tabindex="0" role="region" aria-label="Arvento altyapı rakamları">{kartlar}</div>
<div class="noktalar">{noktalar}</div>
<p class="note-light" style="margin-top:14px">Rakamlar Arvento beyanıdır. 3 Bay Teknoloji, Arvento Kurumsal İş Ortağıdır.</p>
</div>
</section>'''


# ---------- Yapısal veri ----------
def ld(veri):
    return f'<script type="application/ld+json">{json.dumps(veri, ensure_ascii=False)}</script>'


def yerel_isletme(site, s):
    taban = site["site_url"].rstrip("/")
    adres = {"@type": "PostalAddress", "streetAddress": s["sokak"], "addressLocality": s["ilce"],
             "addressRegion": s["il"], "addressCountry": "TR"}
    if s.get("posta_kodu"):
        adres["postalCode"] = s["posta_kodu"]
    return {"@context": "https://schema.org", "@type": "LocalBusiness",
            "@id": f'{taban}/{s["sayfa"]}#isletme',
            "name": f'{site["kisa_ad"]} {s["kisa"]}', "legalName": site["firma"],
            "description": f'{s["il"]} Arvento araç takip sistemi, araç kamerası ve filo yönetimi. {site["unvan"]}.',
            "url": f'{taban}/{s["sayfa"]}', "telephone": "+90" + re.sub(r"\D", "", s["telefon"]).lstrip("0"),
            "image": f"{taban}/assets/logo/3bay-logo-unvan.svg", "logo": f"{taban}/assets/logo/3bay-logo-unvan.svg",
            "address": adres, "areaServed": {"@type": "AdministrativeArea", "name": s["il"]},
            "openingHoursSpecification": [{"@type": "OpeningHoursSpecification",
                "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "09:00", "closes": "18:00"}],
            "sameAs": [u for u in site["sosyal"].values() if u],
            "parentOrganization": {"@type": "Organization", "name": site["firma"], "url": taban + "/"}}


def Image_boyut(yol):
    """WebP/PNG görselin genişlik ve yüksekliğini okur (yalnızca standart kütüphane)."""
    b = Path(yol).read_bytes()[:40]
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        k = b[12:16]
        if k == b"VP8 ":
            return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF
        if k == b"VP8L":
            v = int.from_bytes(b[21:25], "little")
            return (v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1
        if k == b"VP8X":
            return int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    raise ValueError("bilinmeyen biçim")


def kisalt(m, n=158):
    """Meta açıklamayı arama sonucunda kesilmeyecek uzunluğa indirir (kelime sınırında)."""
    m = " ".join(m.split())
    return m if len(m) <= n else m[:n].rsplit(" ", 1)[0].rstrip(",;:") + "…"


def tr_buyuk(m):
    return m.replace("i", "İ").replace("ı", "I").upper()


IL_DE = {"Hatay": "Hatay'da", "Gaziantep": "Gaziantep'te", "Malatya": "Malatya'da"}


def sehir_sayfalari(site, ortak, adresler):
    sablon = (KOK / "sablonlar/sehir.html").read_text(encoding="utf-8")
    sehirler = oku_json("sehirler.json")
    subeler = {s["kisa"]: s for s in site["subeler"]}
    taban = site["site_url"].rstrip("/")
    for c in sehirler:
        s = subeler[c["sube"]]
        q = e(s.get("adres", "")).replace(" ", "+")
        il_de = e(c.get("il_de") or IL_DE.get(s["il"], s["il"] + "'de"))
        if s.get("adres"):
            ikinci = f'<a class="btn btn-ghost" href="{tel_link(s["telefon"])}">{e(s["telefon"])}</a>'
            ofis = f'''<section class="section tint">
<div class="wrap">
<h2>{e(s["il"])} ofisimiz</h2>
<div class="branch">
<div class="info"><h3 style="font-size:28px">3 Bay Teknoloji {e(s["ad"])}</h3>
<p style="color:var(--muted);line-height:1.6">{e(s["adres"])}</p>
<a class="tel gt" href="{tel_link(s["telefon"])}">{e(s["telefon"])}</a>
<span class="placeholder">Çalışma saatleri: {e(site.get("calisma_saatleri", ""))}</span>
<a class="btn btn-deep" style="align-self:flex-start" href="https://www.google.com/maps/search/?api=1&amp;query={q}" rel="noopener" target="_blank">Yol tarifi al</a></div>
<iframe title="3 Bay Teknoloji {e(s["il"])} ofisi haritası" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={q}&amp;output=embed"></iframe>
</div>
</div>
</section>'''
            veri = yerel_isletme(site, s)
        else:
            ikinci = '<a class="btn btn-ghost" href="urunler.html">Paketleri gör</a>'
            ofis = f'''<section class="section tint">
<div class="wrap" style="max-width:860px">
<h2>{il_de} keşif ve kurulum</h2>
<p class="sub">{e(s["il"])} genelinde filonuzu yerinde inceliyor, kurulumu ve kullanım eğitimini araçlarınızın bulunduğu yerde yapıyoruz. Keşif ve demo için formu doldurun, ekibimiz sizi arasın.</p>
<a class="btn btn-deep" href="iletisim.html">İletişim formuna git →</a>
</div>
</section>'''
            veri = {"@context": "https://schema.org", "@type": "Service", "@id": f'{taban}/{s["sayfa"]}#hizmet',
                    "name": f'{s["il"]} araç takip ve araç içi kamera', "serviceType": "Araç takip sistemi ve araç içi kamera",
                    "description": c["aciklama"], "url": f'{taban}/{s["sayfa"]}',
                    "areaServed": {"@type": "AdministrativeArea", "name": s["il"]},
                    "provider": {"@type": "Organization", "name": site["firma"], "url": taban + "/"}}
        diger = " · ".join(f'<a href="{o["sayfa"]}">{e(o["il"])} araç takip</a>' for o in site["subeler"] if o is not s)
        degerler = dict(ortak)
        degerler.update({
            "il": e(s["il"]), "il_de": il_de, "ikinci_buton": ikinci, "ofis_bolumu": ofis,
            "sehir_baslik": e(c["baslik"]), "giris_1": e(c["giris"][0]), "giris_2": e(c["giris"][1]),
            "sektor_kartlari": "\n".join(f'<div class="card"><h3>{e(k["baslik"])}</h3><p>{e(k["aciklama"])}</p></div>' for k in c["sektorler"]),
            "sss": "\n".join(f'<details class="sss"><summary>{e(x["soru"])}</summary><div>{e(x["cevap"])}</div></details>' for x in c["sss"]),
            "diger_iller": diger,
        })
        govde = doldur(sablon, degerler)
        yolu = [{"@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": taban + "/"},
                {"@type": "ListItem", "position": 2, "name": c["baslik"], "item": f'{taban}/{s["sayfa"]}'}]
        meta = {"baslik": c["seo_baslik"], "aciklama": c["aciklama"],
                "yapisal_veri": ld(veri) + ld({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": yolu})}
        sayfa_yaz(CIKTI / s["sayfa"], govde, meta, site, ortak, "")
        adresler.append(s["sayfa"])


# ---------- Derleme ----------
def doldur(sablon, degerler):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: degerler.get(m.group(1), m.group(0)), sablon)


def sayfa_yaz(yol, govde, meta, site, ortak, kok=""):
    layout = (KOK / "sablonlar/layout.html").read_text(encoding="utf-8")
    menu = "\n".join(
        f'<a href="{kok}{f}"{" aria-current=\"page\"" if yol.name == f else ""}>{l}</a>' for f, l in MENU)
    degerler = dict(ortak)
    degerler.update(bloklar(site, kok))
    degerler.update({
        "kok": kok,
        "menu": menu,
        "baslik": e(meta.get("baslik", site["kisa_ad"])),
        "aciklama": e(kisalt(meta.get("aciklama", ""))),
        "canonical": site["site_url"].rstrip("/") + "/" + str(yol.relative_to(CIKTI)).replace("index.html", ""),
        "yapisal_veri": meta.get("yapisal_veri", ""),
    })
    degerler["icerik"] = doldur(govde, degerler)
    sss = re.findall(r'<details class="sss"><summary>(.*?)</summary><div>(.*?)</div></details>', degerler["icerik"], re.S)
    if sss:
        temiz = lambda t: html.unescape(re.sub(r"<[^>]+>", "", t)).strip()
        faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": temiz(q), "acceptedAnswer": {"@type": "Answer", "text": temiz(a)}} for q, a in sss]}
        degerler["yapisal_veri"] += ld(faq)
    yol.parent.mkdir(parents=True, exist_ok=True)
    yol.write_text(doldur(layout, degerler), encoding="utf-8")


def main():
    if CIKTI.exists():
        shutil.rmtree(CIKTI)
    CIKTI.mkdir()
    shutil.copytree(KOK / "assets", CIKTI / "assets")
    site = oku_json("site.json")
    liste = yazilar()
    bugun = datetime.date.today()
    ortak = {
        "firma": e(site["firma"]), "kisa_ad": e(site["kisa_ad"]), "unvan": e(site["unvan"]),
        "yil": str(bugun.year), "surum": bugun.strftime("%Y%m%d%H%M"),
        "site_url": e(site["site_url"].rstrip("/")),
    }
    org = {"@context": "https://schema.org", "@type": "Organization", "name": site["firma"], "url": site["site_url"],
           "logo": site["site_url"].rstrip("/") + "/assets/logo/3bay-logo-unvan.svg",
           "areaServed": [{"@type": "AdministrativeArea", "name": s["il"]} for s in site["subeler"]],
           "sameAs": [u for u in site["sosyal"].values() if u],
           "contactPoint": [{"@type": "ContactPoint", "telephone": "+90" + re.sub(r"\D", "", s["telefon"]).lstrip("0"),
                             "contactType": "sales", "areaServed": "TR", "availableLanguage": "Turkish"} for s in site["subeler"] if s.get("telefon")]}
    org_json = f'<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>'

    adresler = []
    for sablon in sorted((KOK / "sayfalar").glob("*.html")):
        meta, govde = on_bilgi(sablon.read_text(encoding="utf-8"))
        kok = ""
        ortak_s = dict(ortak)
        ortak_s.update(blog_bloklari(liste, kok))
        ortak_s["rakam_bolumu"] = rakam_bolumu(kok)
        ortak_s["rakam_bolumu_sade"] = rakam_bolumu(kok, baglanti=False)
        ortak_s["cta_genel"] = cta("Filonuz için ücretsiz demo", "Filonuzu birlikte inceleyelim, size özel öneriyi hazırlayalım.", kok)
        if sablon.stem == "index":
            meta["yapisal_veri"] = org_json
        if sablon.stem == "iletisim":
            meta["yapisal_veri"] = "".join(ld(yerel_isletme(site, s)) for s in site["subeler"] if s.get("adres"))
        sayfa_yaz(CIKTI / sablon.name, govde, meta, site, ortak_s, kok)
        adresler.append(sablon.name)

    ortak_sehir = dict(ortak)
    ortak_sehir["cta_genel"] = cta("Filonuz için ücretsiz keşif", "Ofisimize gelin ya da sizi ziyaret edelim; filonuza uygun çözümü birlikte belirleyelim.", "")
    sehir_sayfalari(site, ortak_sehir, adresler)

    for y in liste:
        kok = "../"
        govde = f'''<section class="hero"><div class="blob a" style="width:460px;height:460px;left:-140px;top:-200px"></div><div class="blob b" style="width:400px;height:400px;right:-60px;top:20px"></div>
<div class="wrap"><a class="kicker" href="{kok}blog.html">← Blog · {e(y.get("kategori", "Genel"))}</a><h1>{e(y.get("baslik", ""))}</h1><p class="lead">{e(tarih_tr(y.get("tarih", "")))}</p></div></section>
<article class="article">{markdown(y["govde"])}</article>
{cta("Yazıda anlatılanları filonuzda görün", "Ücretsiz demo için bize ulaşın.", kok)}'''
        bb = y.get("baslik", "")
        meta = {"baslik": bb if len(bb) + len(site["kisa_ad"]) + 3 > 65 else f'{bb} | {site["kisa_ad"]}', "aciklama": y.get("ozet", "")}
        sayfa_yaz(CIKTI / "blog" / f'{y["slug"]}.html', govde, meta, site, ortak, kok)
        adresler.append(f'blog/{y["slug"]}.html')

    # sitemap & robots
    taban = site["site_url"].rstrip("/")
    urls = "\n".join(f"<url><loc>{taban}/{'' if a == 'index.html' else a}</loc></url>" for a in adresler if a != "404.html")
    (CIKTI / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n', encoding="utf-8")
    (CIKTI / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {taban}/sitemap.xml\n", encoding="utf-8")
    alan = taban.split("//", 1)[-1]
    if (KOK / "CNAME").exists():
        shutil.copy(KOK / "CNAME", CIKTI / "CNAME")
    (CIKTI / ".nojekyll").write_text("")
    print(f"Derlendi: {len(adresler)} sayfa → {CIKTI}  ({alan})")

    kalan = sorted({m for f in CIKTI.rglob("*.html") for m in re.findall(r"\{\{(\w+)\}\}", f.read_text(encoding="utf-8"))})
    if kalan:
        raise SystemExit(f"Doldurulmamış alanlar: {kalan}")


if __name__ == "__main__":
    main()
