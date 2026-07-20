const express = require('express');
const path = require('path');
const sql = require('mssql');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// --- EN GARANTİ PARAMETRİK BAĞLANTI AYARI ---
const dbConfig = {
    user: 'medtrackadm',
    password: 'Dbmed2026', // Sıfırladığın en güncel şifreni buraya yaz
    server: 'medtrack.database.windows.net',
    database: 'free-sql-db-2166674', // Eksik olan 6 rakamı düzeltildi
    port: 1433,
    options: {
        encrypt: true,
        trustServerCertificate: false
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Global pool değişkeni
let pool;

// Bağlantıyı uygulamanın başında tek seferde ve asenkron olarak güvenle açıyoruz
async function connectDatabase() {
    try {
        pool = await sql.connect(dbConfig);
        console.log('⚡ [medtrack] Azure SQL Veritabanı bağlantısı başarıyla kuruldu!');
    } catch (err) {
        console.error('❌ Veritabanı bağlantı hatası: ', err.message);
    }
}
connectDatabase();

// Tarayıcı localhost:3000 adresine girdiğinde index.html sayfasını gösterelim
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Dashboard (Kontrol Paneli) sayfası
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));  
});

// Giriş işlemi
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log("Sunucuya Gelen Bilgiler:");
    console.log("E-posta:", email);
    console.log("Şifre:", password);

    try {
        // Eğer havuz henüz hazır değilse veya koptuysa yeniden bağlanmayı dener
        if (!pool) {
            pool = await sql.connect(dbConfig);
        }
        
        const result = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .input('sifre_input', sql.NVarChar, password)
            .query('SELECT * FROM dbo.Kullanicilar WHERE Eposta = @eposta_input AND Sifre = @sifre_input');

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
app.listen(3000, () => {
    console.log("Sunucu http://localhost:3000 adresinde çalışıyor...");
});