# 3 Bay Teknoloji — web sitesi

Arvento Kurumsal İş Ortağı 3 Bay Teknoloji'nin tanıtım sitesi.

- **Yayın:** `main` dalına yapılan her değişiklik GitHub Actions ile otomatik derlenir ve GitHub Pages'te yayınlanır.
- **İçerik:** Metinlerin çoğu `content/` klasöründedir (iletişim bilgileri, çözümler, ürünler, referanslar, blog).
- **Claude ile düzenleme:** Talimatlar `CLAUDE.md` dosyasındadır. Claude'a "Hatay şubesinin telefonunu değiştir" ya da "güvenli sürüş üzerine bir blog yazısı ekle" gibi istekler verebilirsiniz.

## İlk kurulum (bir kez)

1. **Settings → Pages → Build and deployment → Source:** "GitHub Actions" seçin.
2. Sitenin adresi: `https://ibrahimakin3bay.github.io/3bayweb/`

## İletişim formu

Sitedeki formlar bir Google Form'a bağlanır; yanıtlar Google Formlar'da toplanır, e-posta bildirimi Formlar'ın **Yanıtlar → ⋮ → Yeni yanıtlar için e-posta bildirimi al** ayarından açılır. Bağlantı bilgileri `content/site.json` → `google_form` içindedir (ayrıntı: `CLAUDE.md`).

## Yerelde derleme

```
python3 build.py      # çıktı: _site/
```
