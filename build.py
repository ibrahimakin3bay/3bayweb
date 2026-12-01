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
    b["sube_sekmeleri"] = "\n".join(
        f'<button class="chip" role="tab" data-tab="s{i}" aria-selected="{"true" if i == 0 else "false"}">{e(s["kisa"])}</button>'
        for i, s in enumerate(subeler))
    paneller = []
    for i, s in enumerate(subeler):
        q = e(s["adres"]).replace(" ", "+")
        saat = f'<span class="placeholder">Çalışma saatleri: {e(site["calisma_saatleri"])}</span>' if site.get("calisma_saatleri") else ""
        paneller.append(f'''<div class="branch" data-panel-of="sube" data-panel="s{i}"{"" if i == 0 else " hidden"}>
<div class="info"><h3 style="font-size:28px">{e(s["ad"])}</h3><p style="color:var(--muted);line-height:1.6">{e(s["adres"])}</p>
<a class="tel gt" href="{tel_link(s["telefon"])}">{e(s["telefon"])}</a>{saat}
<a class="btn btn-deep" style="align-self:flex-start" href="https://www.google.com/maps/search/?api=1&amp;query={q}" rel="noopener" target="_blank">Yol tarifi al</a></div>
<iframe title="{e(s["ad"])} haritası" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={q}&amp;output=embed"></iframe>
</div>''')
    b["sube_panelleri"] = "\n".join(paneller)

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
    refs = oku_json("referanslar.json")
    b["referans_kartlari"] = "\n".join(f'<div class="ref" data-cat="{e(r["tur"])}">{e(r["ad"])}<small>{e(r["tur"])}</small></div>' for r in refs)
    b["referans_seridi"] = "\n".join(f"<span>{e(r['ad'])}</span>" for r in refs[:7])
    return b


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
        "aciklama": e(meta.get("aciklama", "")),
        "canonical": site["site_url"].rstrip("/") + "/" + str(yol.relative_to(CIKTI)).replace("index.html", ""),
        "yapisal_veri": meta.get("yapisal_veri", ""),
    })
    degerler["icerik"] = doldur(govde, degerler)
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
           "sameAs": [u for u in site["sosyal"].values() if u],
           "contactPoint": [{"@type": "ContactPoint", "telephone": "+90" + re.sub(r"\D", "", s["telefon"]).lstrip("0"),
                             "contactType": "sales", "areaServed": "TR", "availableLanguage": "Turkish"} for s in site["subeler"]]}
    org_json = f'<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>'

    adresler = []
    for sablon in sorted((KOK / "sayfalar").glob("*.html")):
        meta, govde = on_bilgi(sablon.read_text(encoding="utf-8"))
        kok = ""
        ortak_s = dict(ortak)
        ortak_s.update(blog_bloklari(liste, kok))
        ortak_s["cta_genel"] = cta("Filonuz için ücretsiz demo", "Filonuzu birlikte inceleyelim, size özel öneriyi hazırlayalım.", kok)
        if sablon.stem == "index":
            meta["yapisal_veri"] = org_json
        sayfa_yaz(CIKTI / sablon.name, govde, meta, site, ortak_s, kok)
        adresler.append(sablon.name)

    for y in liste:
        kok = "../"
        govde = f'''<section class="hero"><div class="blob a" style="width:460px;height:460px;left:-140px;top:-200px"></div><div class="blob b" style="width:400px;height:400px;right:-60px;top:20px"></div>
<div class="wrap"><a class="kicker" href="{kok}blog.html">← Blog · {e(y.get("kategori", "Genel"))}</a><h1>{e(y.get("baslik", ""))}</h1><p class="lead">{e(tarih_tr(y.get("tarih", "")))}</p></div></section>
<article class="article">{markdown(y["govde"])}</article>
{cta("Yazıda anlatılanları filonuzda görün", "Ücretsiz demo için bize ulaşın.", kok)}'''
        meta = {"baslik": f'{y.get("baslik", "")} | {site["kisa_ad"]}', "aciklama": y.get("ozet", "")}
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
