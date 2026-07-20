const express = require('express');
const path = require('path');
const sql = require('mssql');
require('dotenv').config({ path: path.join(__dirname, '.env'), override: true });

const app = express();
const appRoot = path.join(__dirname, 'nodejs-test', 'nodejs-test');
const port = process.env.PORT || 3000;

// Formdan gelen verileri okuyabilmek için:
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// --- AZURE SQL VERİTABANI BAĞLANTI AYARLARI ---
const requiredDbSettings = ['DB_USER', 'DB_PASSWORD', 'DB_SERVER', 'DB_NAME'];
const missingDbSettings = requiredDbSettings.filter(name => !process.env[name]);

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

// Veritabanı bağlantı havuzunu başlatıyoruz
let poolPromise = null;

if (missingDbSettings.length > 0) {
    console.error(`❌ Eksik veritabanı ayarları: ${missingDbSettings.join(', ')}`);
} else {
    poolPromise = new sql.ConnectionPool(dbConfig)
        .connect()
        .then(pool => {
            console.log('⚡ [medtrack] Azure SQL Veritabanı bağlantısı başarıyla kuruldu!');
            return pool;
        })
        .catch(err => {
            const troubleshootingHint = [
                'Azure SQL sunucusunda SQL Authentication açık mı kontrol et.',
                'Kullanıcı adı ve şifrenin doğru olduğundan emin ol.',
                'Azure SQL firewall ayarlarında bu bilgisayarın IP adresine izin verildiğini kontrol et.',
                'Sunucu adı biçimi genelde <sunucu>.database.windows.net olmalı.'
            ].join(' ');

            console.error('❌ Veritabanı bağlantı hatası:', err.message);
            console.error('ℹ️ Kontrol etmen gerekenler:', troubleshootingHint);
            return null;
        });
}

// Tarayıcı localhost:3000 adresine girdiğinde index.html sayfasını gösterelim
app.get('/', (req, res) => {
    res.sendFile(path.join(appRoot, 'index.html'));
});

// Dashboard (Kontrol Paneli) sayfası
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(appRoot, 'dashboard.html'));  
});

// Giriş işlemi
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log("Sunucuya Gelen Bilgiler:");
    console.log("E-posta:", email);
    console.log("Şifre:", password);

    try {
        if (!poolPromise) {
            return res.status(503).json({
                message: 'Veritabanı bağlantısı kurulmadı.',
                error: 'DB_USER, DB_PASSWORD, DB_SERVER ve DB_NAME ayarlarını kontrol et.'
            });
        }

        const pool = await poolPromise;

        if (!pool) {
            return res.status(503).json({
                message: 'Veritabanı bağlantısı şu anda kullanılamıyor.',
                error: 'Azure SQL kimlik bilgilerini ve firewall ayarlarını kontrol et.'
            });
        }
        
        const result = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .input('sifre_input', sql.NVarChar, password)
            .query('SELECT * FROM Kullanicilar WHERE Eposta = @eposta_input AND Sifre = @sifre_input');

        if (result.recordset.length > 0) {
            const kullanici = result.recordset[0];
            console.log(`Giriş başarılı! Hoş geldiniz: ${kullanici.AdSoyad}`);
            return res.redirect("/dashboard");
        } else {
            console.log("Hatalı giriş denemesi.");
            return res.status(401).send(`
                <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                    <h3 style="color: #e74c3c;">Giriş Başarısız!</h3>
                    <p>E-posta adresi veya şifre hatalı.</p>
                    <a href="/" style="color: #3498db; text-decoration: none; font-weight: bold;">Giriş Ekranına Dön</a>
                </div>
            `);
        }

    } catch (error) {
        console.error("Giriş sorgusu çalışırken veritabanı hatası oluştu:", error.message);
        res.status(500).json({ 
            message: "Sunucu hatası oluştu.", 
            error: error.message 
        });
    }
});

// Sunucuyu başlatıyoruz
app.listen(port, '0.0.0.0', () => {
    console.log(`Sunucu http://0.0.0.0:${port} adresinde çalışıyor...`);
});