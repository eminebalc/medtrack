const express = require('express');
const path = require('path');
const sql = require('mssql');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Formlardan gelen verileri okuyabilmek için
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 📌 YENİ EKLENDİ: public klasöründeki statik dosyaları (HTML, CSS, JS) dışarı servis et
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

// Ana Sayfa Giriş Rotası
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 📌 YENİ EKLENDİ: Kayıt Ol Sayfası Rotası (public/register.html dosyasını sunar)
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Kontrol Paneli Rotası
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// 📌 Dashboard'daki Tabloya Veri Gönderen API
app.get('/api/hastalar', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const result = await pool.request().query('SELECT * FROM Hastalar');
        res.json(result.recordset);
    } catch (error) {
        console.error("Hasta verileri çekilemedi:", error.message);
        res.status(500).json({ error: "Veritabanından veriler alınamadı." });
    }
});

// Stitch Giriş Doğrulama Mantığı
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log("👉 Giriş Denemesi - E-posta:", email);

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).send("Veritabanı bağlantısı şu anda hazır değil.");
        }

        // Stitch'teki Kullanicilar tablosu sorgusu
        const result = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .input('sifre_input', sql.NVarChar, password)
            .query('SELECT * FROM Kullanicilar WHERE Eposta = @eposta_input AND Sifre = @sifre_input');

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