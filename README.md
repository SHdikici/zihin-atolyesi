# ZihinAtölyesi

**ZihinAtölyesi**, `seyyah/challenge1` reposundaki **49.703** gerçek Lumosity kullanıcı yorumunun analizine dayanarak geliştirilen ücretsiz, reklamsız ve çevrimdışı çalışan bir bilişsel egzersiz web uygulamasıdır.

## Ödev Bağlamı
- **Ders:** YZM301 — Yazılım Gerçekleme ve Test (Ödev 2: Lumosity)
- **Geliştirici:** Şener Hamza Dikici (Bireysel)
- **Kaynak veri:** `https://github.com/seyyah/challenge1` (`lumosity-feedbacks.md`)

## Geri Bildirim Analizi (Özet)
Toplam **49.703** yorum incelendi (`8.727` adet 1–3★):
- **5★:** 32.595 (%65,6) · **4★:** 8.381 (%16,9) · **3★:** 2.938 (%5,9) · **2★:** 1.640 (%3,3) · **1★:** 4.149 (%8,3)

Düşük puanlı (1–3★) yorumlarda öne çıkan başlıklar:
1. **Ücret / paywall / abonelik:** 3.765 (%43,1)
2. **Hesap / giriş / ilerleme kaybı:** 1.068 (%12,2)
3. **Oyun çeşitliliği / değiştirememe:** 854 (%9,8)
4. **Hata / donma / yavaşlık:** 737 (%8,4)
5. **Arayüz / süre / zorluk:** 361 (%4,1)
6. **Çevrimdışı / internet gereksinimi:** 309 (%3,5)

## Özellikler
- **5 ücretsiz ve kilitsiz oyun:** Renk Tuzağı (Esneklik), Desen Hafızası (Hafıza), Hız Aritmetiği (Sayısal), Sıralı Sayılar (Dikkat), Tepki Refleksi (İşlem Hızı).
- **Oyun değiştirme:** Sabit günlük 3 oyun dayatması yoktur; rastgele 3'lü öneri veya doğrudan seçim yapılabilir.
- **Hesap yok, veri kaybı yok:** Tüm ilerleme `localStorage`'da tutulur; JSON yedek dışa/içe aktarma desteklenir.
- **Hafif ve çevrimdışı:** Sıfır dış kütüphane, saf HTML/CSS/ES Modules JS.

## Çalıştırma ve Test
```bash
node tests/smoke.mjs
```
Tarayıcıda çalıştırmak için `index.html` dosyasını açmanız veya herhangi bir statik sunucuyla yayınlamanız yeterlidir.
