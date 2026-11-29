# Roof Lounge Cafe Alanya — QR Menü

**Canlı site:** https://rooflounge.cafe/

- `index.html` — karşılama ekranı (arka planda Roof genel videosu, **Menüyü Görüntüle**, WhatsApp / Wi-Fi / Instagram / Konum) → **Menüyü Görüntüle** ile üç dikey menü paneli açılır: **Bar**, **Mutfak**, **Nargile** (her biri kendi videosuyla)
- `menu.html?s=bar|kitchen|hookah` — seçilen menü: üstte bölüm videosu, 3 dilli ürün listesi (TR / EN / RU), fiyat, ortalama kalori, porsiyon, 14 AB alerjeni, etiketler, arama ve alerjen filtresi
- `admin/` — menü yönetim paneli

Site tamamen statiktir ve GitHub Pages üzerinde ücretsiz çalışır.

## Panel nasıl çalışır?

Panel: **https://rooflounge.cafe/admin/**

- **Personel ve yöneticiler** kullanıcı adı + şifre ile girer; GitHub hesabı gerekmez.
- **İlk kurulum (bir kez):** yönetici, giriş ekranındaki *Yönetici: GitHub anahtarı ile giriş* bağlantısıyla GitHub erişim anahtarını (token) girer, ardından **Ayarlar → Kullanıcılar** bölümünden önce kendine bir yönetici kullanıcısı, sonra personel kullanıcıları oluşturur.
- GitHub anahtarı `data/access.json` içinde her kullanıcının şifresiyle şifrelenmiş olarak saklanır (AES-256-GCM, PBKDF2-SHA256 600.000 tur). Kullanıcılar anahtarı hiç görmez.
- **Personel** ürün, fiyat, fotoğraf ve kategorileri düzenleyip yayınlayabilir; ayarlar, videolar, toplu fiyat ve kullanıcılar yalnızca **Yönetici**'ye açıktır.
- Anahtarın süresi dolunca: GitHub'da yeni anahtar oluşturup **Ayarlar → Bağlantı**'dan güncelleyin; kullanıcı şifreleri değişmez.
- Biri ayrıldığında kullanıcısını silin. O kişi kendi cihazında *beni hatırla* ile girmişse, tam güvenlik için anahtarı da yenileyin.

Değişiklikler önce panelde birikir; **Değişiklikleri Yayınla** ile `data/menu.json` depoya kaydedilir ve site yaklaşık 1 dakikada güncellenir. Fotoğraflar seçildiği anda `uploads/` klasörüne yüklenir.

### Erişim anahtarı oluşturma (yalnızca yönetici, ilk kurulum ve yenilemede)
1. https://github.com/settings/personal-access-tokens/new
2. **Repository access:** *Only select repositories* → `roof-lounge-menu`
3. **Permissions → Contents:** *Read and write*
4. Oluşturun ve panele girin.

### Panelde yapılabilenler
| Bölüm | Neler yapılır |
|---|---|
| Ürünler | Yeni ürün, düzenleme, silme; fotoğraf yükleme/kaldırma, listeden hızlı fiyat değiştirme, gizle/göster, “Tükendi”, sıralama |
| Ürün formu | TR/EN/RU ad ve açıklama, kategori, fiyat, kalori, porsiyon, alerjenler, etiketler, seçenekler (Tek/Duble, 35–70–100 cl, Normal/Ekstra Kafa) |
| Kategoriler | 3 dilde ad, ikon, bölüm, sıralama, gizleme |
| Toplu Fiyat | Tüm menüye / bölüme / kategoriye % zam veya indirim |
| QR Kod | Baskı kalitesinde QR PNG indirme |
| Videolar | Karşılama ve Bar / Mutfak / Nargile videolarını panelden değiştirme (MP4, en fazla 25 MB; kapak görseli otomatik oluşturulur) |
| Ayarlar | WhatsApp, Wi-Fi, Instagram, Google Maps, telefon, adres, saatler, slogan ve notlar (3 dil), yedek indirme |

## Bilgisayarda önizleme

```bash
node dev-server.js
```
→ http://localhost:8080

## Dosyalar

- `data/menu.json` — tüm menü verisi
- `uploads/` — ürün fotoğrafları
- `assets/video/` — karşılama (welcome) ve bölüm (bar, kitchen, hookah) videoları + kapak görselleri
- `tools/` — eski adisyonix menüsünden aktarım betikleri (`build-seed.js` çalıştırılırsa menüyü sıfırdan üretir ve paneldeki değişikliklerin üzerine yazar)

> Kalori değerleri ortalama tahminlerdir. Alerjenler tipik tariflere göre girilmiştir; mutfağın gerçek tarif ve tedarikçi bilgilerine göre panelden kontrol edilmesi önerilir.
