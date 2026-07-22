const express = require('express');
const path = require('path');
const sql = require('mssql');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Formlardan gelen verileri okuyabilmek için
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// public klasöründeki statik dosyaları (HTML, CSS, JS) dışarı servis et
app.use(express.static(path.join(__dirname, 'public')));

// Azure SQL Bağlantı Ayarları
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

// SQL Bağlantı Havuzu
let poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('⚡ [medtrack] Azure SQL Veritabanı bağlantısı başarıyla kuruldu!');
        return pool;
    })
    .catch(err => {
        console.error('❌ Veritabanı bağlantı hatası:', err.message);
        return null;
    });

// ---------------------- ROTALAR (ROUTES) ----------------------

// Ana Sayfa Giriş Rotası
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Kayıt Ol Sayfası Rotası
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Kontrol Paneli Rotası
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// ---------------------- API ENDPOINTS ----------------------

// 📌 1. Dashboard Özet İstatistik Kartları API
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            SELECT 
                COUNT(*) AS toplamMuayene,
                SUM(CASE WHEN Status = N'Yaklaşan' THEN 1 ELSE 0 END) AS yaklasanSayisi,
                SUM(CASE WHEN Status = N'Süresi Geçen' THEN 1 ELSE 0 END) AS suresiGecenSayisi,
                SUM(CASE WHEN IsOccupationalDisease = 1 THEN 1 ELSE 0 END) AS meslekHastaligiSayisi
            FROM med.Examinations;
        `;

        const result = await pool.request().query(query);
        res.json(result.recordset[0]);
    } catch (error) {
        console.error("Dashboard istatistik hatası:", error.message);
        res.status(500).json({ error: "İstatistik verileri alınamadı." });
    }
});

// 📌 2. Dashboard Yaklaşan/Son Muayeneler Listesi API
app.get('/api/dashboard/upcoming', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            SELECT TOP 10 
                e.ExaminationId AS id,
                e.ExaminationDate AS muayeneTarihi,
                e.NextExaminationDate AS sonrakiMuayeneTarihi,
                e.Status AS durum,
                e.IsOccupationalDisease AS meslekHastaligiMi,
                p.FirstName + ' ' + p.LastName AS hastaAdSoyad,
                ISNULL(u.Title + ' ', '') + u.FirstName + ' ' + u.LastName AS doktorAdSoyad
            FROM med.Examinations e
            INNER JOIN med.Patients p ON e.PatientId = p.PatientId
            INNER JOIN med.Users u ON e.DoctorId = u.UserId
            ORDER BY e.NextExaminationDate ASC;
        `;

        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (error) {
        console.error("Muayene listesi çekilemedi:", error.message);
        res.status(500).json({ error: "Muayene verileri alınamadı." });
    }
});

// 📌 Eski Hasta Listesi API (İhtiyaç olursa)
app.get('/api/hastalar', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const result = await pool.request().query('SELECT * FROM med.Patients');
        res.json(result.recordset);
    } catch (error) {
        console.error("Hasta verileri çekilemedi:", error.message);
        res.status(500).json({ error: "Veritabanından veriler alınamadı." });
    }
});

// 📌 Giriş Doğrulama Mantığı
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log("👉 Giriş Denemesi - E-posta:", email);

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).send("Veritabanı bağlantısı şu anda hazır değil.");
        }

        const result = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .input('sifre_input', sql.NVarChar, password)
            .query('SELECT * FROM med.Users WHERE Email = @eposta_input AND PasswordHash = @sifre_input');

        if (result.recordset.length > 0) {
            console.log(`✅ Giriş Başarılı!`);
            return res.redirect("/dashboard");
        } else {
            console.log("❌ Hatalı e-posta veya şifre denemesi.");
            return res.status(401).send(`
                <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                    <h3 style="color: #e74c3c;">Giriş Başarısız!</h3>
                    <p>E-posta adresi veya şifre hatalı.</p>
                    <a href="/" style="color: #3498db; text-decoration: none; font-weight: bold;">Giriş Ekranına Dön</a>
                </div>
            `);
        }
    } catch (error) {
        console.error("Sorgu hatası:", error.message);
        res.status(500).send("Veritabanı sorgusu sırasında bir hata oluştu.");
    }
});

// Sunucuyu Başlat
app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} portunda yerel olarak başlatıldı.`);
});