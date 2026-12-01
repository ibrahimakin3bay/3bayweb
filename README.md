# 3 Bay Teknoloji — web sitesi

Arvento Kurumsal İş Ortağı 3 Bay Teknoloji'nin tanıtım sitesi.

- **Yayın:** `main` dalına yapılan her değişiklik GitHub Actions ile otomatik derlenir ve GitHub Pages'te yayınlanır.
- **İçerik:** Metinlerin çoğu `content/` klasöründedir (iletişim bilgileri, çözümler, ürünler, referanslar, blog).
- **Claude ile düzenleme:** Talimatlar `CLAUDE.md` dosyasındadır. Claude'a "Hatay şubesinin telefonunu değiştir" ya da "güvenli sürüş üzerine bir blog yazısı ekle" gibi istekler verebilirsiniz.

## İlk kurulum (bir kez)

1. **Settings → Pages → Build and deployment → Source:** "GitHub Actions" seçin.
2. Sitenin adresi: `https://ibrahimakin3bay.github.io/3bayweb/`

## Formu e-postaya bağlama

İletişim formları statik sitede kendi başına e-posta gönderemez. Ücretsiz bir form hizmeti (ör. Formspree) hesabı açıp size verilen adresi `content/site.json` içindeki `form_adresi` alanına yazın. Boş kalırsa form, ziyaretçiye telefonla ulaşmasını söyler.

## Yerelde derleme

```
python3 build.py      # çıktı: _site/
```
