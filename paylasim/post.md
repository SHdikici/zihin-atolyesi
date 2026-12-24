Yazılım Gerçekleme ve Test dersinde hocamız Dr. Öğr. Üyesi Nurettin Şenyer'in verdiği Ödev 2 kapsamında, seyyah/challenge1 reposundaki 49.703 gerçek Lumosity kullanıcı yorumunu analiz ettim ve düşük puanlı (1–3★) 8.727 yorumdaki en sık şikâyetlere çözüm üreten bir uygulama geliştirdim: ZihinAtölyesi 🧠

📊 Analizden öne çıkanlar:
• %43,1 (3.765 yorum) ücret / paywall / abonelik
• %12,2 (1.068 yorum) hesap / giriş / ilerleme kaybı
• %9,8 (854 yorum) oyun çeşitliliği / değiştirememe
• %8,4 (737 yorum) hata / donma / yavaşlık
• %3,5 (309 yorum) çevrimdışı kullanım eksikliği

🎯 Geliştirdiğim çözüm (ZihinAtölyesi):
✅ 5 ücretsiz ve kilitsiz bilişsel oyun: Renk Tuzağı (Esneklik), Desen Hafızası (Hafıza), Hız Aritmetiği (Sayısal), Sıralı Sayılar (Dikkat), Tepki Refleksi (İşlem Hızı)
🔄 Oyun değiştirme özgürlüğü: Sabit günlük 3 oyun dayatması yerine tüm oyunlar anında seçilebilir
💾 Hesap yok, veri kaybı yok: İlerleme tarayıcıda (localStorage) tutuluyor, JSON yedek dışa/içe aktarılabiliyor
⚡ Hafif ve çevrimdışı: Sıfır dış kütüphane, reklamsız, internetsiz çalışıyor

Projeyi Antigravity ile geliştirdim ve temel DOM/veri/oyun doğrulamasını tests/smoke.mjs ile yaptım.

💻 Kaynak kod: https://github.com/SHdikici/zihin-atolyesi
🌐 Hemen dene: https://zihin-atolyesi.vercel.app
