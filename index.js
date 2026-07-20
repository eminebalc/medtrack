require('dotenv').config();
const express = require('express');
const sql = require('mssql');

const app = express();
const PORT = process.env.PORT || 8080;

// Gelen JSON ve Form verilerini okuyabilmek için middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// .env dosyasından veri tabanı bilgilerini alıyoruz
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true, // Azure SQL için zorunlu
        trustServerCertificate: false
    }
};

// Test Rotası: Sunucu çalışıyor mu kontrol etmek için
app.get('/', (req, res) => {
    res.send('MedTrack Backend Sunucusu Başarıyla Çalışıyor!');
});

// Veri tabanı bağlantısını test eden bir rota
app.get('/test-db', async (req, res) => {
    try {
        let pool = await sql.connect(dbConfig);
        res.json({ status: "Başarılı", message: "Azure MSSQL Veri Tabanına Bağlantı Sağlandı!" });
    } catch (err) {
        res.status(500).json({ status: "Hata", error: err.message });
    }
});

// Sunucuyu başlatıyoruz
app.listen(PORT, () => {
    console.log(`Sunucu ${PORT} portunda yerel olarak başlatıldı.`);
});