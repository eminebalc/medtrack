web application/stitch/projects/4341104573625930760/screens/24218b82e6554943bd0d0c39504245d1
# MedTrack - Periyodik Muayene Takip Platformu

MedTrack OHS, işyeri hekimleri ve İSG profesyonellerinin periyodik sağlık muayenelerini uçtan uca yönetebilmeleri için tasarlanmış modern bir dijital sağlık platformudur. Yasal uyumluluğu kolaylaştırırken çalışan sağlığını veri odaklı kararlarla korumayı hedefler.

## 🚀 Temel Özellikler

- **Merkezi Dashboard:** Toplam çalışan, aylık muayene hedefleri ve süresi geçen kontrollerin anlık takibi.
- **Akıllı Muayene Planlama:** Takvim üzerinden muayene randevularının yönetimi ve otomatik gecikme bildirimleri.
- **Kapsamlı Çalışan Kaydı:** Her çalışanın tıbbi geçmişi, gelecek muayene tarihleri ve departman bazlı sağlık durumu yönetimi.
- **Gelişmiş Analiz ve Raporlama:** İSG uyumluluk oranları ve sağlık bulgularının görselleştirilmiş raporları.
- **Toplu Bildirim Sistemi:** Süresi yaklaşan veya geçen muayeneler için çalışanlara ve yöneticilere hızlı aksiyon listeleri.

## 🎨 Tasarım Sistemi: Clinical Precision

Proje, **"Clinical Precision"** adını verdiğimiz özel bir tasarım dili üzerine inşa edilmiştir.

- **Renk Paleti:** Tıbbi güven ve profesyonelliği yansıtan Medikal Mavi (#005eb8) birincil renk olarak seçilmiştir.
- **Tipografi:** Yüksek okunabilirlik için modern ve temiz bir font olan 'Inter' tercih edilmiştir.
- **Görsel Dil:** Temiz arayüzler, belirgin hiyerarşi ve kullanıcıyı yormayan yumuşatılmış köşe yapıları (Round 8).

## 🖥️ Ekranlar

1.  **Dashboard:** Operasyonel genel bakış ve kritik metrikler.
2.  **Çalışan Listesi:** Detaylı filtreleme ve sağlık durumu takibi.
3.  **Muayene Planlama:** Randevu takvimi ve bekleyen listesi.
4.  **Analizler:** Veri odaklı sağlık raporları.

## Proje Yapısı

```
medtrack/
├── public/              # Statik arayüz dosyaları (HTML)
├── src/
│   ├── config/          # Ortam değişkenleri ve veritabanı bağlantısı
│   ├── controllers/     # HTTP istek yönetimi
│   ├── middleware/      # Hata yakalama ve ortak middleware
│   ├── routes/          # URL yönlendirmeleri
│   ├── services/        # İş mantığı ve veritabanı sorguları
│   ├── app.js           # Express uygulama kurulumu
│   └── server.js        # Giriş noktası
├── .github/workflows/   # CI/CD (Azure deploy)
├── .env.example         # Ortam değişkeni şablonu
└── package.json
```

## Yerel Geliştirme

```bash
cp .env.example .env   # değerleri doldur
npm install
npm run dev            # geliştirme (hot reload)
npm start              # production modu
```

---
*Bu proje, işyeri sağlığı süreçlerini dijitalleştirerek hata payını azaltmak ve iş güvenliği standartlarını yükseltmek amacıyla tasarlanmıştır.*

## Yeni alan eklendi