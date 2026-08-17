// MedTrack OHS System - Server Entry Point
// Deployment trigger for Azure Web App
const express = require('express');
const path = require('path');
const fs = require('fs');

const mongoose = require('mongoose');
const models = require('./src/models');
const multer = require('multer');
const { BlobServiceClient } = require('@azure/storage-blob');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const xlsx = require('xlsx');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 8080;

// Uploads klasörü ve Multer Yapılandırması
const uploadsDir = path.join(__dirname, 'public', 'uploads', 'documents');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Azure Blob Storage Ayarları
let blobServiceClient;
let containerClient;
try {
    if (process.env.AZURE_STORAGE_CONNECTION_STRING) {
        blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING);
        const containerName = process.env.AZURE_CONTAINER_NAME || 'pdf';
        containerClient = blobServiceClient.getContainerClient(containerName);
        console.log(`☁️ Azure Blob Storage bağlandı. Container: ${containerName}`);
    }
} catch (error) {
    console.error('❌ Azure Blob Storage bağlantı hatası:', error.message);
}

// Dosya yükleme ve kaydetme yardımcısı
async function uploadFileToStorage(file) {
    const documentName = file.originalname;
    if (containerClient) {
        try {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(documentName);
            const blobName = `${uniqueSuffix}${ext}`;
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);
            
            await blockBlobClient.uploadData(file.buffer, {
                blobHTTPHeaders: { blobContentType: file.mimetype }
            });
            return blockBlobClient.url;
        } catch (error) {
            console.error('Azure yükleme hatası, yerele dönülüyor:', error.message);
        }
    }
    
    // Yerel Fallback
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(documentName);
    const originalNameSanitized = path.basename(documentName, ext).replace(/[^a-zA-Z0-9_\\-]/g, '_');
    const localFileName = `${uniqueSuffix}_${originalNameSanitized}${ext}`;
    const fullLocalPath = path.join(uploadsDir, localFileName);
    
    fs.writeFileSync(fullLocalPath, file.buffer);
    return '/uploads/documents/' + localFileName;
}

const storage = multer.memoryStorage();
const upload = multer({ storage });

// Dosya goruntuleme proxy (Azure Private Blob cozumu)
app.get('/api/debug-db', async (req, res) => {
  const { LabResult, Examination, PatientDocument } = require('./src/models');
  const latestLab = await LabResult.findOne({ AttachmentPath: { $ne: null } }).sort({ _id: -1 });
  let exam = null;
  if (latestLab) exam = await Examination.findOne({ _id: latestLab.ExaminationID });
  const latestDoc = await PatientDocument.findOne().sort({ _id: -1 });
  res.json({ latestLab, exam, latestDoc });
});

app.get('/api/documents/view', async (req, res) => {
    const fileUrl = req.query.url;
    if (!fileUrl) return res.status(400).send("Dosya URL'si eksik.");

    try {
        if (fileUrl.includes('.blob.core.windows.net') && containerClient) {
            const urlObj = new URL(fileUrl);
            const blobName = decodeURIComponent(urlObj.pathname.split('/').pop());
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);
            
            const downloadBlockBlobResponse = await blockBlobClient.download(0);
            res.setHeader('Content-Type', downloadBlockBlobResponse.contentType);
            downloadBlockBlobResponse.readableStreamBody.pipe(res);
        } else {
            // Local file fallback
            res.redirect(fileUrl);
        }
    } catch (error) {
        console.error("Dosya goruntuleme hatasi:", error.message);
        res.status(500).send("Dosya goruntulenemedi.");
    }
});

// Formlardan gelen verileri okuyabilmek için
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/", require("./src/routes/authRoutes"));
app.use("/", require("./src/routes/patientRoutes"));
app.use("/", require("./src/routes/medicalRoutes"));
app.use("/", require("./src/routes/incidentsRoutes"));
app.use("/", require("./src/routes/otherRoutes"));

// ---------------------- ROTALAR (ROUTES) ----------------------
app.get('/', (req, res) => {
    const publicIndex = path.join(__dirname, 'public', 'index.html');
    const rootIndex = path.join(__dirname, 'index.html');
    if (fs.existsSync(publicIndex)) {
        res.sendFile(publicIndex);
    } else if (fs.existsSync(rootIndex)) {
        res.sendFile(rootIndex);
    } else {
        res.redirect('/dashboard');
    }
});
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/doctor-register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'doctor-register.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/patients', (req, res) => res.sendFile(path.join(__dirname, 'public', 'patients.html')));
app.get('/examinations', (req, res) => res.sendFile(path.join(__dirname, 'public', 'new-examination.html')));
app.get('/new-examination', (req, res) => res.sendFile(path.join(__dirname, 'public', 'new-examination.html')));
app.get('/vaccinations', (req, res) => res.sendFile(path.join(__dirname, 'public', 'vaccinations.html')));
app.get('/referrals', (req, res) => res.sendFile(path.join(__dirname, 'public', 'referrals.html')));
app.get('/lab-results', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-results.html')));
app.get('/medicines', (req, res) => res.sendFile(path.join(__dirname, 'public', 'medicines.html')));
app.get('/occupational-diseases', (req, res) => res.sendFile(path.join(__dirname, 'public', 'occupational-diseases.html')));
app.get('/medical-supplies', (req, res) => res.sendFile(path.join(__dirname, 'public', 'medical-supplies.html')));
app.get('/supplies', (req, res) => res.sendFile(path.join(__dirname, 'public', 'medical-supplies.html')));
app.get('/infirmary-visits', (req, res) => res.sendFile(path.join(__dirname, 'public', 'infirmary-visits.html')));
app.get('/revir', (req, res) => res.sendFile(path.join(__dirname, 'public', 'infirmary-visits.html')));
app.get('/clinic-visits', (req, res) => res.sendFile(path.join(__dirname, 'public', 'infirmary-visits.html')));
app.get('/work-accidents', (req, res) => res.sendFile(path.join(__dirname, 'public', 'work-accidents.html')));
app.get('/accidents', (req, res) => res.sendFile(path.join(__dirname, 'public', 'work-accidents.html')));
app.get('/kaza', (req, res) => res.sendFile(path.join(__dirname, 'public', 'work-accidents.html')));
app.get('/notifications', (req, res) => res.sendFile(path.join(__dirname, 'public', 'notifications.html')));

// Tarayıcı & CDN Önbelleğini Devre Dışı Bırak (Canlıda Anında Güncellenme İçin)
app.use((req, res, next) => {
    res.header('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    res.header('Expires', '-1');
    res.header('Pragma', 'no-cache');
    next();
});

// public klasöründeki statik dosyaları (HTML, CSS, JS) önbelleksiz servis et
app.use(express.static(path.join(__dirname, 'public'), { etag: false, maxAge: 0 }));

// ---------------------- ROTALAR (ROUTES) ----------------------

// Ana Sayfa Giriş Rotası
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Kayıt Ol Sayfası Rotası
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Doktor Kayıt Ol Sayfası Rotası
app.get('/doctor-register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'doctor-register.html'));
});

// Kontrol Paneli Rotası
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Hastalar Sayfası Rotası
app.get('/patients', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'patients.html'));
});

// Muayene Oluştur Sayfası Rotası
app.get('/examinations', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'new-examination.html'));
});

app.get('/new-examination', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'new-examination.html'));
});

// Aşı Takibi Sayfası Rotası
app.get('/vaccinations', (req, res) => {
    const pagePath = path.join(__dirname, 'public', 'vaccinations.html');
    if (fs.existsSync(pagePath)) {
        res.sendFile(pagePath);
    } else {
        res.sendFile(path.join(__dirname, 'vaccinations.html'));
    }
});

// 📋 Sevk İşlemleri Sayfası Rotası
app.get('/referrals', (req, res) => {
    const pagePath = path.join(__dirname, 'public', 'referrals.html');
    if (fs.existsSync(pagePath)) {
        res.sendFile(pagePath);
    } else {
        res.sendFile(path.join(__dirname, 'referrals.html'));
    }
});

// ---------------------- API ENDPOINTS ----------------------

// 📌 1. Dashboard Özet İstatistik Kartları API

// 📌 2. Dashboard Yaklaşan/Son Muayeneler Listesi API

// 📌 Departman Listesi API

// 📌 Hasta Listesi API (Departman, Son Muayene, Gelecek Muayene, Aşı ve Sevk Durumları İle)

// 📌 Yeni Hasta Ekleme API Endpoint'i (POST /api/hastalar)

// 📌 Hasta Durumu (Aktif/Pasif) Güncelleme API Endpoint'i

// -------------------------------------------------------------
// 📌 HASTA DETAY, TIBBİ GEÇMİŞ (MEDICAL HISTORY) VE DOKÜMAN APILERI
// -------------------------------------------------------------

// 📌 1. Tek Hasta Detay Verisi GET (/api/hastalar/:id)

// 📌 2. Hasta Genel Bilgilerini Güncelle PUT (/api/hastalar/:id)

// 📌 3. Tıbbi Geçmiş (Medical History) GET (/api/hastalar/:id/medical-history)

// 📌 4. Tıbbi Geçmiş Kaydet / Güncelle POST (/api/hastalar/:id/medical-history)

// 📌 5. Hastaya Ait Muayeneler GET (/api/hastalar/:id/examinations)

// 📌 6. Hasta Dokümanları GET (/api/hastalar/:id/documents)

// 📌 7. Hasta Dokümanı Yükleme POST (/api/hastalar/:id/documents)

// 📌 8. Hasta Dokümanı Silme DELETE (/api/documents/:id)
// 📌 Tetkik Durumunu Güncelleme API Endpoint'i (PUT)


// 📌 Sevk Listesi API Endpoint'i (GET)



// 📋 Sevk Durumu Güncelleme API Endpoint'i (PATCH)
app.patch('/api/referrals/:id', async (req, res) => {
    const { id } = req.params;
    const { Status } = req.body;

    const allowed = ['Beklemede', 'Kabul Edildi', 'Tamamlandı', 'İptal Edildi'];
    if (!Status || !allowed.includes(Status)) {
        return res.status(400).json({ error: "Geçersiz durum değeri." });
    }

    try {
        await models.Referral.findOneAndUpdate({ ReferralID: id }, { Status });
        res.json({ message: "Sevk durumu güncellendi." });
    } catch (error) {
        console.error("Sevk güncelleme hatası:", error.message);
        res.status(500).json({ error: "Sevk güncellenemedi." });
    }
});


// 📌 3. Yeni Hasta Ekleme API Endpoint'i (POST)

// 📌 4. Yeni Muayene Kaydı Ekleme API Endpoint'i

// 📌 Tetkikler / Laboratuvar Sonuçları API
const getLabResultsHandler = async (req, res) => {
    try {
        const results = await models.LabResult.find().lean();
        return res.json(results);
    } catch (error) {
        console.error("Lab sonuçları getirme genel hatası:", error.message);
        return res.json([]);
    }
};
app.get('/api/lab-results', getLabResultsHandler);
app.get('/api/tests', getLabResultsHandler);



app.get('/lab-results', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'lab-results.html'));
});

// 📌 Kayıt Olma Mantığı

app.post('/doctor-register', async (req, res) => {
    const { fullName, email, sicilNo, password, passwordConfirm } = req.body;
    if (!fullName || !email || !sicilNo || !password || !passwordConfirm || password !== passwordConfirm) {
        return res.status(400).send('Kayıt Başarısız.');
    }
    try {
        const existing = await models.User.findOne({ $or: [{ Email: email }, { Username: email.split('@')[0] }] });
        if (existing) return res.status(409).send('Zaten kayıtlı.');
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const username = email.split('@')[0];
        const nameParts = fullName.trim().split(' ');
        
        await models.User.create({
            Username: username,
            Email: email,
            PasswordHash: hashedPassword,
            FirstName: nameParts[0],
            LastName: nameParts.slice(1).join(' '),
            Role: 'DOCTOR_ADMIN',
            Title: 'Doktor',
            SicilNo: sicilNo
        });
        return res.redirect('/doctor-register?success=true');
    } catch (e) {
        res.status(500).send("Veritabanı hatası.");
    }
});

// 📌 Nodemailer Yapılandırması (E-posta Gönderimi)
let transporter;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_PORT == 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
    console.log("📧 Nodemailer E-posta servisi yapılandırıldı.");
} else {
    console.warn("⚠️ E-posta ayarları eksik. Gönderim işlemleri atlanacak.");
}

// 📌 E-Posta Gönderme API Endpoint'i

// 📌 Şifre Değiştirme (Password Update)

// 📌 Giriş Doğrulama Mantığı

// 📌 Kullanıcı Yönetimi API'leri (register.html için eksik backend uçları)

// 1. Tüm Kullanıcıları Listele (GET /api/users)

// 2. Kullanıcı Sil (DELETE /api/users/:id)

// 3. Kullanıcı Yetkilerini Düzenle (PUT /api/users/:id/permissions)

// 4. Yeni Kullanıcı Ekle (POST /api/register)

// 📌 Excel İle Hasta İçe Aktarma API Endpoint'i (POST /api/patients/import/excel)

// 📌 SAP İle Hasta İçe Aktarma API Endpoint'i (POST /api/patients/import/sap)

// Sunucuyu Başlat
mongoose.connect(process.env.MONGODB_URI).then(() => console.log("MongoDB connected!")).catch(err => console.error("MongoDB error:", err));
app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} portunda yerel olarak başlatıldı.`);
});
