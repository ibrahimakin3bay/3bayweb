# 3 Bay Teknoloji web sitesi — Claude için çalışma talimatları

Bu depo 3 Bay Teknoloji'nin (Arvento Kurumsal İş Ortağı) tanıtım sitesidir.
`main` dalına yapılan her push, GitHub Actions ile siteyi derleyip Firebase Hosting'e (https://3bayteknoloji.com) yayınlar.
Site Türkçedir; tüm metinleri Türkçe ve kurumsal ama sade bir dille yaz.

## Yapı

| Yol | Ne içerir | Ne zaman düzenlenir |
|---|---|---|
| `content/site.json` | Firma adı, telefonlar, şubeler, sosyal medya, WhatsApp, çalışma saatleri, Google Form bağlantısı, site adresi. `adres`/`telefon` girilmeyen il (şu an Hatay) ofissiz hizmet bölgesi sayılır: İletişim sekmelerinde çıkmaz, şehir sayfasında ofis yerine keşif bölümü ve LocalBusiness yerine Service yapısal verisi üretilir | İletişim bilgisi değişince |
| `content/cozumler.json` | Çözümler (kategori: Güvenli, Kârlı, Verimli, Yasal, Kamu; isteğe bağlı `baglanti`: kartın gideceği sayfa, yoksa İletişim) | Çözüm ekleme/çıkarma |
| `content/urunler.json` | Araç takip paketleri ve nesne takibi ürünleri | Paket içeriği değişince |
| `content/referanslar.json` | Referanslar. `grup: bolge` = 3 Bay'in bölge referansları (Kurumsal sayfasında ve ana sayfa şeridinde en önde), diğerleri Arvento referansları. `logo`: `assets/referans/` içindeki dosya; dosya yoksa kurum adı metin olarak gösterilir. Bölge referansları Türkçe alfabe sırasıyla dizilir. Arvento referanslarında `arac` (araç sayısı) girilirse büyükten küçüğe sıralanır, girilmeyenler alfabetik kalır; araç sayısı sitede gösterilmez. Arvento listesinin kaynağı arvento.com/referanslar (1.000+ araçlı referanslar). Arvento referansları ana sayfada ve Kurumsal'da `{{referans_matrix}}` ile "Matrix" akışı olarak gösterilir: logolar sütunlarda aşağı akar (her sütunda en az 5 farklı logo), arkada marka renklerinde isim yağmuru (canvas: her damla, yanından geçtiği logo sütunundaki firmaların adını harf harf yukarıdan aşağı yazar), Kamu/Özel süzgeci eşleşmeyenleri soluklaştırır | Yeni referans ya da logo |
| `content/sektorler.json` | Sektör mozaiği verisi (11 sektör; 21.12.2026'da kullanıcı isteğiyle ana sayfadan kaldırıldı, `{{sektor_karolari}}` ile yeniden eklenebilir): ad, görsel (`assets/sektor/<gorsel>.webp`, Arvento sektör görselleri), `boyut` (buyuk/genis/uzun, boşsa küçük karo), özet ve öne çıkan çözümler | Sektör ekleme/çıkarma |
| `content/uyum.json` | Mevzuat uyum testi kuralları (araç tipleri, kamera ve takograf takvimleri, U-ETDS kuralı, yaptırımlar). U-ETDS kartı `uetds: true` olan araçlarda (otobüs, minibüs) 'Şehirlerarası' seçilince çıkar. Ana sayfa ve `uyum-kontrol.html`. Mevzuat sayfalarıyla birlikte güncellenir | Mevzuat değişince |
| `content/arac3d.json` | Ana sayfadaki 3B araç keşfi: 8 araç modeli (belediye, taksi, otobüs, minibüs, okul servisi, tır, kamyonet, otomobil), her birinin sensör noktaları ve nokta metinleri. `eslesme`, uyum testindeki araç tipini modele bağlar; uyum testinde araç seçilince 3B model de o araca döner. Modeller ve noktaların 3B konumları `assets/arac3d.js` içinde (Three.js `assets/three/`, yalnızca bölüm görünürken yüklenir). Noktalar yalnızca Çözümler'de karşılığı olan Arvento özelliklerini anlatır | Sensör/araç değişince |
| `content/kamera_konsol.json` | Güvenli Sürüş sayfası girişindeki canlı izleme konsolu: 6 algılama olayı (görsel `assets/kamera/`, algılama çerçevesi, sesli uyarı cümlesi, örnek puan etkisi) ve olay adımları. sesli uyarı cümleleri cihazın gerçek uyarılarıdır (3 Bay teyitli); sürüş puanı temsilîdir, 'Örnek akış' etiketi kaldırılmaz | Kamera olayı değişince |
| `content/gun24.json` | Ana sayfadaki '24 saat' kaydırmalı hikâyesi: araç tipine göre 7 senaryo (belediye, taksi, otobüs, okul servisi, tır, dağıtım, şirket aracı). `eslesme`, uyum testindeki araç tipini senaryoya bağlar; uyum testinde araç seçilince hikâye de o araca döner. ÖRNEK SENARYODUR, sitede öyle etiketlenir | Senaryo değişince |
| `content/yapilandirici.json` | Filo yapılandırıcı (ana sayfa ve Ürünler): öncelikler, sektör modülleri, tasarruf varsayımı (%10), `uetds` (Yolcu Taşımacılığı seçilince çıkan U-ETDS kutusu). Paket adları `urunler.json` ile aynı olmalı | Paket/modül değişince |
| `content/rakamlar.json` | Ana sayfa ve Teknoloji sayfasındaki Arvento altyapı rakamları (sayarak artan slayt bandı). Rakamlar Arvento beyanıdır; kaynağı arvento.com/teknoloji | Arvento rakamları güncellenince |
| `content/sehirler.json` | Şehir sayfaları (Hatay, Gaziantep, Malatya): başlık, SEO başlığı, giriş metinleri, sektörler, SSS. Şablon: `sablonlar/sehir.html` | Yerel içerik güncellenince |
| `content/blog/*.md` | Blog yazıları | Yeni yazı |
| `sayfalar/*.html` | Sayfa şablonları (her sayfanın düzeni ve sabit metinleri) | Sayfa metni/düzeni değişince |
| `sablonlar/layout.html` | Tüm sayfalarda ortak üst menü, alt bilgi, `<head>` | Ortak öğe değişince |
| `assets/style.css`, `assets/app.js` | Tasarım (marka kiti renkleri, Sora) ve etkileşimler | Görsel/etkileşim değişince |
| `build.py` | Derleyici (yalnızca Python standart kütüphanesi) | Nadiren |

`_site/` derleme çıktısıdır; depoya eklenmez, elle düzenlenmez.

## Çalışma kuralları

1. Değişiklikten sonra mutlaka `python3 build.py` çalıştır. Hata verirse (ör. "Doldurulmamış alanlar") düzelt, sonra commit et.
2. İçerik değişikliklerini önce `content/` dosyalarında yap; aynı bilgiyi şablonlara elle kopyalama.
3. Şablonlarda `{{alan_adi}}` yer tutucuları `build.py` tarafından doldurulur. Yeni bir yer tutucu eklersen `build.py`'de karşılığını da ekle.
4. Doğrulanmamış rakam, ödül, müşteri adı veya iddia ekleme. Panel demosu (Ürünler, `panel_demo` build.py), 24 saat hikâyesi ve Güvenli Sürüş konsolu örnek veridir; 'örnek veri/örnek senaryo' etiketleri kaldırılmaz. Arvento'ya ait rakamları "Arvento beyanı" diye belirt.
5. Tasarım dili: şirketin marka kiti ("Bay OS marka kiti", 26.12.2026'dan beri): mor #6B3BFF → mavi #1F5BFF → turkuaz #00C6D8 geçişi, koyu zemin gece mavisi #0A0F2C, açık zemin #F4F6FD, yazı tipi Sora. Sitede logo 3 Bay Teknoloji logosudur (Bay OS logosu kullanılmaz). Yeni renk ekleme; `style.css`'teki sınıfları (`.card`, `.chip`, `.btn`, `.hero`, `.section`, `.flow`, `.gt`) kullan.
6. Commit mesajları Türkçe ve kısa olsun (ör. "Hatay şubesi telefonu güncellendi").
7. Kişisel veri, şifre ya da API anahtarı depoya yazma.

## İletişim formu (Google Form)

Sitedeki formlar, `content/site.json` → `google_form` ayarındaki Google Form'a arka planda gönderilir; yanıtlar Google Formlar'da (ve bağlı E-Tablo'da) toplanır.
- `adres`: Formun `.../formResponse` adresi (`/viewform` verilirse derleyici kendisi çevirir).
- `alanlar`: Sitedeki alan adlarının (`ad`, `firma`, `telefon`, `eposta`, `konu`, `mesaj`, `kaynak`) Google Form'daki `entry.123456789` kimlikleri. Kimlikler, formun "Önceden doldurulmuş bağlantı" adresinden okunur.
- Formda `firma` sorusu yoksa firma adı, `ad` alanına parantez içinde eklenir; `kaynak` sorusu yoksa kaynak, mesajın başına `[...]` olarak yazılır.
- `konu` Google Form'da tek seçimli sorudur; sitedeki konu butonlarının `data-value` değerleri formdaki seçeneklerle birebir aynı olmalı (DEMO TALEBİ, CİHAZ TALEBİ, BİLGİ ALMA, GÖRÜŞ VE ÖNERİ). Ana sayfa formu konu olarak DEMO TALEBİ gönderir.
- `adres`, `ad` ve `telefon` dolu değilse form çalışmaz; ziyaretçiye telefonla ulaşmasını söyler.

## SEO kuralları

- Her sayfanın `baslik` (title) ve `aciklama` (meta description) satırı anahtar kelime içerir: "Arvento", "araç takip", "araç kamerası", şehir adları. Başlık en fazla ~65, açıklama ~160 karakter olsun.
- Sayfada tek `<h1>` olur. Görsel slogan `<p class="display">`, anahtar kelimeli başlık `<h1 class="kicker">` olarak yazılır.
- Şehir sayfalarının metinleri birbirinin kopyası olmamalı; her il için özgün içerik yaz.
- `<details class="sss"><summary>Soru</summary><div>Cevap</div></details>` biçimindeki SSS'lerden FAQPage yapısal verisi otomatik üretilir; şehir sayfaları ve İletişim için LocalBusiness verisi `site.json` şubelerinden üretilir.
- Mevzuat sayfaları (`arac-kamerasi-zorunlulugu.html`, `takograf-zorunlulugu.html`, `uetds-zorunlulugu.html`) resmi kaynağa dayanır; değişiklik varsa kaynağını doğrulamadan güncelleme ve "Son kontrol" tarihini yenile.

## Blog yazısı ekleme

`content/blog/` içine `kisa-baslik.md` adıyla dosya oluştur:

```
---
baslik: Yazının başlığı
tarih: 2026-12-15
kategori: Güvenli Sürüş
ozet: Listede görünecek bir-iki cümlelik özet.
taslak: hayır
---
Paragraf metni...

## Ara başlık

- madde
```

`taslak: evet` olan yazılar yayınlanmaz. Kategoriler: Güvenli Sürüş, Yakıt, Mevzuat, Kamu, Sektör, Sahadan (gerekirse yenisi açılabilir). Başka sitelerin haberlerinden yazı hazırlarken metni kopyalama; kendi cümlelerinle özetle, filo yönetimi açısından yorum ekle ve sonuna `Kaynak: [Başlık](adres)` satırı koy.
Desteklenen biçim: `## başlık`, `- liste`, `**kalın**`, `[metin](adres)` ve paragraflar.

## Yayın adresi ve hosting

Site 26.12.2026'dan beri **https://3bayteknoloji.com** adresinde, Google Cloud projesindeki **Firebase Hosting**'te (`bayteknoloji-web`). DNS **Cloudflare**'de. GitHub Pages yayını kapatıldı. Adımların kaydı "3bayteknoloji.com Google Cloud'a taşıma yol haritası" dokümanındadır.
- `content/site.json` → `site_url` = `https://3bayteknoloji.com` (site haritası, robots.txt ve kanonik adresler buradan üretilir).
- `firebase.json`: `public: _site`, 404, eski site adreslerinin 301 yönlendirmeleri, önbellek. Deneme adresi: https://bayteknoloji-web.web.app
- `.github/workflows/yayinla.yml` her push'ta derleyip Firebase'e yükler. Giriş anahtarsızdır (Workload Identity Federation, yalnızca bu depo; hizmet hesabı `github-3bayweb`): GitHub Secrets'ta anahtar yoktur, JSON anahtar oluşturulmaz.
- Cloudflare: A `@` → 199.36.158.100 ve CNAME `www` → bayteknoloji-web.web.app, gri bulut (DNS only); TXT `hosting-site=bayteknoloji-web` (@ ve www) , `_acme-challenge` Search Console doğrulaması (`google-site-verification=…`, @) ve Bing doğrulaması (CNAME `36223772b681a3d53999818534c3a123` → verify.bing.com) silinmez. Bing Webmaster Tools'ta site doğrulandı, site haritası gönderildi. Search Console alan adı mülkü: sc-domain:3bayteknoloji.com, site haritası gönderildi. www de siteyi doğrudan sunar (yönlendirme yok: eski site kökü www'ye kalıcı yönlendiriyordu, tarayıcı önbelleğinde döngü olmasın diye). Kanonik adres kök adrestir.
