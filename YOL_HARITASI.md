# MedTrack — Proje Analizi ve Yol Haritası

> **Hedef kitle:** Stajyer geliştirici  
> **Kalan süre:** ~10 gün  
> **Son güncelleme:** 21 Temmuz 2026

---

## 1. Proje Ne İşe Yarıyor?

**MedTrack**, işyeri hekimleri ve İSG (İş Sağlığı ve Güvenliği) uzmanlarının **periyodik sağlık muayenelerini** dijital ortamda takip etmesi için tasarlanmış bir web uygulamasıdır.

### Çözdüğü problem

Türkiye'de işyerlerinde çalışanların yasal periyodik muayeneleri (6331 sayılı kanun kapsamı) Excel/defter ile takip edildiğinde:

- Süresi geçen muayeneler gözden kaçabiliyor
- İSG uyumluluk oranı hesaplanamıyor
- Çalışan bazlı sağlık geçmişi dağınık kalıyor
- İşyeri hekimi operasyonel yük altında kalıyor

### MedTrack'in vaat ettiği değer

| Süreç | MedTrack ile |
|-------|--------------|
| Çalışan kaydı | Merkezi veritabanı (`Calisanlar`) |
| Muayene planlama | Takvim + gelecek tarih takibi (`Muayeneler`) |
| Uyumluluk izleme | Dashboard metrikleri (güncel / yakın / geçmiş) |
| Kullanıcı yönetimi | İşyeri hekimi, ISG uzmanı, yönetici rolleri (`Kullanicilar`) |
| Raporlama | Uyumluluk yüzdesi, departman bazlı özet |

### Hedef kullanıcılar

- **Hekim** — muayene kaydı, çalışan takibi
- **ISG Uzmanı** — uyumluluk raporları, geciken muayeneler
- **Yönetici** — genel bakış, operasyonel karar

---

## 2. Mevcut Durum (Gap Analizi)

### Tamamlanan ✅

| Bileşen | Durum |
|---------|-------|
| Azure Web App deploy | Canlı (`medtrack-*.azurewebsites.net`) |
| GitHub Actions CI/CD | `main` push → otomatik deploy |
| Proje yapısı | `src/` katmanlı mimari (routes, services, controllers) |
| Giriş sayfası | `/` — Stitch UI |
| Üye ol | `/register` — bcrypt hash, rol seçimi |
| Login API | `POST /login` → `Kullanicilar` tablosu |
| Register API | `POST /register` → `Kullanicilar` tablosu |
| Dashboard UI | `/dashboard` — Stitch tasarım (sadece görsel) |
| Azure SQL bağlantısı | `mssql` pool, env tabanlı config |
| Health check | `GET /health` |

### Eksik / Dummy ❌

| Bileşen | Sorun |
|---------|-------|
| **Dashboard verileri** | 1.240 hasta, 85 muayene vb. — HTML'e gömülü sahte veri |
| **Hasta tablosu** | Murat Erdoğan, Ayşe Yılmaz — statik satırlar |
| **Grafik (78% uyumluluk)** | Sabit SVG, DB'den hesaplanmıyor |
| **Sidebar linkleri** | Panel, Hastalar, Takvim, Raporlar → `href="#"` |
| **Arama kutusu** | Çalışmıyor |
| **Muayene Planla / Yeni Kayıt** | Butonlar işlevsiz |
| **Oturum (session)** | `/dashboard` korumasız — URL ile herkes girebilir |
| **Calisanlar tablosu** | Backend bağlantısı yok |
| **Muayeneler tablosu** | Backend bağlantısı yok |
| **Çalışan listesi sayfası** | Yok |
| **Muayene takvimi sayfası** | Yok |
| **Raporlar sayfası** | Yok |
| **CRUD işlemleri** | Hiçbiri yok |
| **Kullanıcı adı header'da** | Sabit "Dr. Ahmet" |

### Veritabanı (Azure SQL)

Mevcut tablolar (SSMS'te görüldü):

```
dbo.Kullanicilar   ← auth bağlı ✅
dbo.Calisanlar     ← henüz kod yok ❌
dbo.Muayeneler     ← henüz kod yok ❌
```

**Kullanicilar** (doğrulanmış):

| Kolon | Açıklama |
|-------|----------|
| KullaniciID | PK, identity |
| AdSoyad | Tam ad |
| Eposta | Benzersiz |
| Sifre | bcrypt hash |
| Rol | Hekim / ISG Uzmanı / Yönetici |
| OlusturmaTarihi | Kayıt zamanı |

Şema dosyası: `sql/schema.sql` (sıfırdan kurulum).

| Tablo | Ana kolonlar |
|-------|----------------|
| `Kullanicilar` | KullaniciID, AdSoyad, Eposta, Sifre, Rol, OlusturmaTarihi |
| `Calisanlar` | CalisanID, TCKimlikNo, AdSoyad, Departman, SonMuayeneTarihi, GelecekMuayeneTarihi, Aktif |
| `Muayeneler` | MuayeneID, CalisanID, KullaniciID, MuayeneTarihi, SonrakiMuayeneTarihi, Notlar |

> Durum (Güncel / Yakın / Geçmiş) tabloda tutulmaz; `GelecekMuayeneTarihi`'nden uygulamada hesaplanır.

---

## 3. 10 Günlük MVP Hedefi

10 günde README'deki tüm özellikleri bitirmek gerçekçi değil. Staj sunumu için **çalışan uçtan uca demo** yeterli:

### MVP tanımı (sunulabilir minimum)

1. Kullanıcı giriş yapar (gerçek DB)
2. Dashboard **gerçek sayıları** gösterir (Calisanlar + Muayeneler'den)
3. Çalışan listesi sayfası — listele, ekle, düzenle
4. Muayene kaydı ekleme — çalışana muayene atar, sonraki tarihi günceller
5. Durum otomatik hesaplanır: **Güncel / Yakın (7 gün) / Süresi Geçmiş**
6. `/dashboard` oturum korumalı

### Bilinçli olarak kapsam dışı (10 gün)

- E-posta bildirimleri
- PDF/Excel export
- Gelişmiş takvim UI (FullCalendar vb.)
- Rol bazlı yetkilendirme (sadece login yeterli)
- Mobil uygulama
- Unit test suite

---

## 4. Günlük Plan

### Gün 1 — Altyapı ve şema netleştirme

- [ ] `Calisanlar` ve `Muayeneler` tablo şemasını SSMS'ten dokümante et
- [ ] Eksik kolon varsa SQL ile ekle (ör. `GelecekMuayeneTarihi`)
- [ ] 10–15 adet örnek çalışan + muayene seed verisi ekle
- [ ] `express-session` ile oturum yönetimi ekle
- [ ] `/dashboard` ve alt sayfaları login olmadan kapat (`requireAuth` middleware)

**Çıktı:** Giriş yapmadan dashboard'a gidilemez.

---

### Gün 2 — Dashboard API

- [ ] `src/services/dashboard.service.js` oluştur
- [ ] SQL sorguları:
  - Toplam çalışan sayısı
  - Bu ay yapılan muayene sayısı
  - Süresi geçen (GelecekMuayeneTarihi < bugün)
  - Yaklaşan 7 gün içindekiler
  - Uyumluluk yüzdesi (güncel / toplam)
- [ ] `GET /api/dashboard/stats` endpoint
- [ ] `GET /api/dashboard/recent-employees?limit=5` endpoint

**Çıktı:** Dashboard sayıları API'den gelir.

---

### Gün 3 — Dashboard frontend bağlama

- [ ] `dashboard.html` içindeki statik sayıları kaldır
- [ ] `fetch('/api/dashboard/stats')` ile doldur
- [ ] Hasta tablosunu API'den doldur
- [ ] Header'da giriş yapan kullanıcının adını göster (`/api/auth/me`)
- [ ] Sidebar linklerini gerçek URL'lere bağla

**Çıktı:** Dashboard tamamen canlı veri gösterir.

---

### Gün 4 — Çalışan listesi (Read)

- [ ] `public/employees.html` — Stitch tasarımına uygun liste sayfası
- [ ] `GET /employees` route + `GET /api/employees` API
- [ ] Tablo: TC, Ad Soyad, Departman, Son/Gelecek muayene, Durum badge
- [ ] Basit arama: `?q=isim veya tc`

**Çıktı:** Çalışanlar DB'den listelenir.

---

### Gün 5 — Çalışan ekleme / düzenleme (Create + Update)

- [ ] `POST /api/employees` — yeni çalışan
- [ ] `PUT /api/employees/:id` — güncelleme
- [ ] Modal veya ayrı form sayfası
- [ ] TC kimlik no validasyonu (11 hane)

**Çıktı:** CRUD'un C ve U kısmı çalışır.

---

### Gün 6 — Muayene kaydı

- [ ] `src/services/examination.service.js`
- [ ] `POST /api/examinations` — muayene ekle
  - CalisanID, MuayeneTarihi, SonrakiMuayeneTarihi, Notlar
  - Calisanlar.SonMuayeneTarihi ve GelecekMuayeneTarihi güncelle
- [ ] Dashboard'daki "+ Yeni Muayene Kaydı Ekle" butonunu forma bağla
- [ ] Muayene geçmişi: `GET /api/employees/:id/examinations`

**Çıktı:** Muayene kaydedilince dashboard metrikleri güncellenir.

---

### Gün 7 — Durum hesaplama ve filtreleme

- [ ] `src/utils/examinationStatus.js` — merkezi durum mantığı:

```js
function getExaminationStatus(nextDate) {
  const today = new Date();
  const next = new Date(nextDate);
  const diffDays = (next - today) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return 'expired';      // Süresi Geçmiş
  if (diffDays <= 7) return 'upcoming';    // Yakın
  return 'current';                         // Güncel
}
```

- [ ] Çalışan listesinde duruma göre filtre (tümü / geçmiş / yakın / güncel)
- [ ] Dashboard doughnut chart'ı gerçek oranlarla güncelle

**Çıktı:** Tüm durum badge'leri tutarlı ve otomatik.

---

### Gün 8 — Muayene takvimi (basit)

- [ ] `public/calendar.html` — aylık liste görünümü (FullCalendar şart değil)
- [ ] `GET /api/examinations?month=2026-07` — ay bazlı muayeneler
- [ ] Geciken muayeneleri kırmızı, yaklaşanları sarı göster
- [ ] Sidebar "Muayene Takvimi" linkini bağla

**Çıktı:** Takvim sayfası demo edilebilir.

---

### Gün 9 — Basit raporlar + çıkış

- [ ] `public/reports.html` — uyumluluk özeti kartları
- [ ] Departman bazlı muayene durumu (`GROUP BY Departman`)
- [ ] `POST /logout` — session temizle
- [ ] Çıkış Yap linkini `/logout`'a bağla

**Çıktı:** 4 ana sayfa (Dashboard, Çalışanlar, Takvim, Raporlar) çalışır.

---

### Gün 10 — Test, deploy, sunum hazırlığı

- [ ] Azure'da smoke test (login → dashboard → çalışan ekle → muayene → rapor)
- [ ] Dummy veri kalmadığından emin ol
- [ ] Log stream'de hata kontrolü
- [ ] README güncelle (kurulum + demo adımları)
- [ ] Sunum demo script'i hazırla (aşağıdaki bölüm)

**Çıktı:** Canlı demo + GitHub repo temiz.

---

## 5. Önerilen Dosya Genişlemesi

```
src/
├── middleware/
│   └── requireAuth.js          ← Gün 1
├── services/
│   ├── dashboard.service.js    ← Gün 2
│   ├── employee.service.js     ← Gün 4-5
│   └── examination.service.js  ← Gün 6
├── controllers/
│   ├── dashboard.controller.js
│   ├── employee.controller.js
│   └── examination.controller.js
├── routes/
│   ├── api.routes.js           ← tüm /api/* mount
│   └── pages.routes.js         ← yeni HTML sayfaları
└── utils/
    └── examinationStatus.js    ← Gün 7

public/
├── dashboard.html              ← API'ye bağlanacak (Gün 3)
├── employees.html              ← Gün 4
├── calendar.html               ← Gün 8
└── reports.html                ← Gün 9
```

---

## 6. Demo Senaryosu (Sunum Günü)

**Süre:** ~5 dakika

1. **Giriş** — `hekim@firma.com` ile login
2. **Dashboard** — "Toplam 12 çalışan, 3'ünün muayenesi geçmiş" (canlı sayılar)
3. **Çalışanlar** — Listeyi göster, TC ile ara
4. **Yeni çalışan ekle** — "Test Kullanıcı" ekle
5. **Muayene kaydı** — Bugün muayene yap, sonraki tarih 1 yıl sonra
6. **Dashboard'a dön** — Sayıların güncellendiğini göster
7. **Takvim** — Bu ayın muayenelerini göster
8. **Raporlar** — Uyumluluk yüzdesini göster
9. **Çıkış**

---

## 7. Teknik Borçlar (Staj Sonrası)

| Konu | Öncelik | Not |
|------|---------|-----|
| Session → JWT veya Azure AD | Orta | Kurumsal entegrasyon için |
| Rol bazlı erişim | Orta | Hekim sadece kendi muayeneleri |
| Şifre sıfırlama | Düşük | E-posta servisi gerekir |
| HTML → EJS/Handlebars template | Düşük | Tekrarlayan sidebar/header |
| Pagination | Orta | 100+ çalışan için |
| Input sanitization | Yüksek | SQL injection zaten parametreli; XSS için |
| `Sifre` kolon genişliği | Kontrol | bcrypt hash ~60 karakter |

---

## 8. Riskler ve Önlemler

| Risk | Önlem |
|------|-------|
| Tablo şeması tahminle uyuşmaz | **Gün 1'de** SSMS'ten kolonları doğrula |
| Azure Free SQL uyku modu | İlk istek yavaş — demo öncesi warmup yap |
| 10 gün yetmez | Gün 8-9 (takvim/rapor) basitleştir, MVP'ye odaklan |
| Encoding bozulması | HTML dosyalarını UTF-8 without BOM kaydet |
| Eski cleartext şifreli kullanıcılar | DB'den sil veya yeniden kayıt |

---

## 9. Başarı Kriterleri (Staj Bitimi)

- [ ] Tüm dashboard metrikleri Azure SQL'den geliyor
- [ ] En az 1 çalışan CRUD akışı çalışıyor
- [ ] Muayene kaydı eklenebiliyor ve durum otomatik hesaplanıyor
- [ ] Login olmadan iç sayfalara erişilemiyor
- [ ] Canlı Azure URL'de demo yapılabiliyor
- [ ] GitHub'da temiz commit geçmişi var

---

## 10. Hızlı Referans

| URL | Açıklama |
|-----|----------|
| `/` | Giriş |
| `/register` | Üye ol |
| `/dashboard` | Ana panel (oturum gerekli) |
| `/employees` | Çalışan listesi (planlanıyor) |
| `/calendar` | Muayene takvimi (planlanıyor) |
| `/reports` | Raporlar (planlanıyor) |
| `/health` | Azure health check |
| `/api/dashboard/stats` | Dashboard metrikleri (planlanıyor) |

**Canlı site:** https://medtrack-b0asbxa2fpgkfea7.germanywestcentral-01.azurewebsites.net

**Repo:** https://github.com/eminebalc/medtrack
