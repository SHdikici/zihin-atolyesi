Yazılım Gerçekleme ve Test dersinde hocamız Dr. Öğr. Üyesi Nurettin Şenyer'in verdiği ikinci ödevde, seyyah/challenge1 reposundaki 49.703 Lumosity kullanıcı yorumunu inceledim. Düşük puanlı (1–3 yıldız) 8.727 yorumda sorunların çok net tekrarlandığını gördüm: %43,1'i ücret ve paywall duvarından, %12,2'si hesap ve ilerleme kaybından, %9,8'i ise oyunları değiştirememekten şikâyet ediyor.

Bu şikâyetlere doğrudan karşılık veren sade bir web uygulaması geliştirdim: ZihinAtölyesi.

Uygulamada beş farklı bilişsel oyun var: Renk Tuzağı, Desen Hafızası, Hız Aritmetiği, Sıralı Sayılar ve Tepki Refleksi. Hiçbiri kilitli değil; kullanıcı istediği oyunu seçip değiştirebiliyor. Hesap zorunluluğu ve reklam yok, skorlar tarayıcının localStorage belleğinde tutuluyor ve JSON olarak yedeklenebiliyor. Dış kütüphane kullanmadığım için hafif çalışıyor ve internet olmadan da açılıyor.

Projeyi Antigravity ile geliştirdim, temel arayüz ve oyun tanımı kontrollerini tests/smoke.mjs ile doğruladım. Benim için en öğretici kısım, doğrudan özellik eklemek yerine önce gerçek kullanıcı yorumlarını sayılara döküp hangi problemi çözeceğime karar vermek oldu.

Tanıtım videosu: https://youtube.com/shorts/LFyDi4Mzj9g
Kaynak kod: https://github.com/SHdikici/zihin-atolyesi
Canlı demo: https://zihin-atolyesi.vercel.app
