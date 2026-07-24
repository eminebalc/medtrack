// MedTrack OHS System - Server Entry Point
// Deployment trigger for Azure Web App
const express = require('express');
const path = require('path');
const fs = require('fs');
const sql = require('mssql');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 8080;

// Formlardan gelen verileri okuyabilmek için
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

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
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/patients', (req, res) => res.sendFile(path.join(__dirname, 'public', 'patients.html')));
app.get('/examinations', (req, res) => res.sendFile(path.join(__dirname, 'public', 'new-examination.html')));
app.get('/new-examination', (req, res) => res.sendFile(path.join(__dirname, 'public', 'new-examination.html')));
app.get('/vaccinations', (req, res) => res.sendFile(path.join(__dirname, 'public', 'vaccinations.html')));
app.get('/referrals', (req, res) => res.sendFile(path.join(__dirname, 'public', 'referrals.html')));

// public klasöründeki statik dosyaları (HTML, CSS, JS) dışarı servis et
app.use(express.static(path.join(__dirname, 'public')));

// Azure SQL Bağlantı Ayarları
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    connectionTimeout: 30000,
    requestTimeout: 30000,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

// SQL Bağlantı Havuzu
let poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(async pool => {
        console.log('⚡ [medtrack] Azure SQL Veritabanı bağlantısı başarıyla kuruldu!');
        try {
            await pool.request().query(`
                IF OBJECT_ID('med.Vaccinations', 'U') IS NULL
                BEGIN
                    CREATE TABLE med.Vaccinations (
                        VaccinationId INT IDENTITY(1,1) PRIMARY KEY,
                        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
                        VaccineName NVARCHAR(100) NOT NULL,
                        DoseNumber INT NULL,
                        AdministeredDate DATE NULL,
                        NextDoseDate DATE NULL,
                        CreatedAt DATETIME DEFAULT GETDATE()
                    );
                END

                IF OBJECT_ID('med.Referrals', 'U') IS NULL
                BEGIN
                    CREATE TABLE med.Referrals (
                        ReferralID INT IDENTITY(1,1) PRIMARY KEY,
                        PatientID INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
                        ExaminationID INT NULL FOREIGN KEY REFERENCES med.Examinations(ExaminationId),
                        DoctorUserId INT NULL FOREIGN KEY REFERENCES med.Users(UserId),
                        ReferredHospital NVARCHAR(150) NULL,
                        DepartmentSpecialty NVARCHAR(100) NULL,
                        Reason NVARCHAR(MAX) NULL,
                        UrgencyLevel NVARCHAR(50) NULL DEFAULT 'Normal',
                        Status NVARCHAR(50) NULL DEFAULT 'Aktif',
                        ReferralDate DATETIME DEFAULT GETDATE(),
                        Notes NVARCHAR(MAX) NULL
                    );
                END

                -- Sütunların dinamik kontrolleri (Eski veritabanı şemalarını otomatik güncelleme)
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferredHospital')
                    EXEC('ALTER TABLE med.Referrals ADD ReferredHospital NVARCHAR(150) NULL;');
                IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralDestination')
                    EXEC('ALTER TABLE med.Referrals ALTER COLUMN ReferralDestination NVARCHAR(150) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'Reason')
                    EXEC('ALTER TABLE med.Referrals ADD Reason NVARCHAR(MAX) NULL;');
                IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralReason')
                    EXEC('ALTER TABLE med.Referrals ALTER COLUMN ReferralReason NVARCHAR(MAX) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'DoctorUserId')
                    EXEC('ALTER TABLE med.Referrals ADD DoctorUserId INT NULL FOREIGN KEY REFERENCES med.Users(UserId);');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'DepartmentSpecialty')
                    EXEC('ALTER TABLE med.Referrals ADD DepartmentSpecialty NVARCHAR(100) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'UrgencyLevel')
                    EXEC('ALTER TABLE med.Referrals ADD UrgencyLevel NVARCHAR(50) NULL DEFAULT ''Normal'';');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'Status')
                    EXEC('ALTER TABLE med.Referrals ADD Status NVARCHAR(50) NULL DEFAULT ''Aktif'';');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'Notes')
                    EXEC('ALTER TABLE med.Referrals ADD Notes NVARCHAR(MAX) NULL;');

                -- Geri Bildirim ve Evrak Takibi Sütunları
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'FeedbackDocumentStatus')
                    EXEC('ALTER TABLE med.Referrals ADD FeedbackDocumentStatus NVARCHAR(50) NULL DEFAULT ''Evrak Bekleniyor'';');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'HospitalDiagnosis')
                    EXEC('ALTER TABLE med.Referrals ADD HospitalDiagnosis NVARCHAR(MAX) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'WorkFitnessStatus')
                    EXEC('ALTER TABLE med.Referrals ADD WorkFitnessStatus NVARCHAR(100) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'DocumentFileName')
                    EXEC('ALTER TABLE med.Referrals ADD DocumentFileName NVARCHAR(255) NULL;');
                IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'FeedbackDate')
                    EXEC('ALTER TABLE med.Referrals ADD FeedbackDate DATETIME NULL;');
            `);

            const checkVac = await pool.request().query("SELECT COUNT(*) AS total FROM med.Vaccinations");
            if (checkVac.recordset[0].total === 0) {
                await pool.request().query(`
                    INSERT INTO med.Vaccinations (PatientId, VaccineName, DoseNumber, AdministeredDate, NextDoseDate)
                    VALUES 
                    (1, N'Tetanos', 2, '2024-01-12', '2025-01-12'),
                    (2, N'Hepatit B', 3, '2025-08-15', NULL),
                    (1, N'Grip (İnfluenza)', 1, '2025-07-01', '2026-08-01');
                `);
                console.log('💉 [medtrack] med.Vaccinations tablosu otomatik örnek verilerle dolduruldu.');
            }

            const checkRef = await pool.request().query("SELECT COUNT(*) AS total FROM med.Referrals");
            if (checkRef.recordset[0].total === 0) {
                const getPatients = await pool.request().query("SELECT TOP 2 PatientId FROM med.Patients ORDER BY PatientId ASC");
                if (getPatients.recordset.length > 0) {
                    const pid1 = getPatients.recordset[0].PatientId;
                    const pid2 = getPatients.recordset.length > 1 ? getPatients.recordset[1].PatientId : pid1;

                    const hasDestCol = await pool.request().query("SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralDestination'");
                    const hasReasonCol = await pool.request().query("SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralReason'");
                    
                    let insertQuery = '';
                    if (hasDestCol.recordset.length > 0 && hasReasonCol.recordset.length > 0) {
                        insertQuery = `
                            INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, ReferralDestination, DepartmentSpecialty, Reason, ReferralReason, UrgencyLevel, Status, ReferralDate)
                            VALUES 
                            (${pid1}, 1, N'Ankara Şehir Hastanesi', N'Ankara Şehir Hastanesi', N'Kardiyoloji Polikliniği', N'Eforlu EKG sonrası ileri tetkik ve değerlendirme amacıyla sevk edilmiştir.', N'Eforlu EKG sonrası ileri tetkik ve değerlendirme amacıyla sevk edilmiştir.', N'Normal', N'Aktif', GETDATE()),
                            (${pid2}, 1, N'Hacettepe Üniversitesi Hastanesi', N'Hacettepe Üniversitesi Hastanesi', N'Göz Hastalıkları', N'Periyodik görme alanı testi sonrası ileri muayene.', N'Periyodik görme alanı testi sonrası ileri muayene.', N'Normal', N'Aktif', GETDATE());
                        `;
                    } else if (hasDestCol.recordset.length > 0) {
                        insertQuery = `
                            INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, ReferralDestination, DepartmentSpecialty, Reason, UrgencyLevel, Status, ReferralDate)
                            VALUES 
                            (${pid1}, 1, N'Ankara Şehir Hastanesi', N'Ankara Şehir Hastanesi', N'Kardiyoloji Polikliniği', N'Eforlu EKG sonrası ileri tetkik ve değerlendirme amacıyla sevk edilmiştir.', N'Normal', N'Aktif', GETDATE()),
                            (${pid2}, 1, N'Hacettepe Üniversitesi Hastanesi', N'Hacettepe Üniversitesi Hastanesi', N'Göz Hastalıkları', N'Periyodik görme alanı testi sonrası ileri muayene.', N'Normal', N'Aktif', GETDATE());
                        `;
                    } else {
                        insertQuery = `
                            INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, DepartmentSpecialty, Reason, UrgencyLevel, Status, ReferralDate)
                            VALUES 
                            (${pid1}, 1, N'Ankara Şehir Hastanesi', N'Kardiyoloji Polikliniği', N'Eforlu EKG sonrası ileri tetkik ve değerlendirme amacıyla sevk edilmiştir.', N'Normal', N'Aktif', GETDATE()),
                            (${pid2}, 1, N'Hacettepe Üniversitesi Hastanesi', N'Göz Hastalıkları', N'Periyodik görme alanı testi sonrası ileri muayene.', N'Normal', N'Aktif', GETDATE());
                        `;
                    }
                    await pool.request().query(insertQuery);
                    console.log('🏥 [medtrack] med.Referrals tablosu otomatik örnek verilerle dolduruldu.');
                }
            }
        } catch (e) {
            console.log('Aşı / Sevk veritabanı otomatik kurulum uyarısı:', e.message);
        }
        return pool;
    })
    .catch(err => {
        console.error('❌ Veritabanı bağlantı hatası:', err.message);
        return null;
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
                (SELECT COUNT(*) FROM med.Examinations) AS toplamMuayene,
                (SELECT COUNT(*) FROM med.Examinations WHERE ResultStatus = N'Yaklaşan' OR (NextExaminationDate IS NOT NULL AND NextExaminationDate >= CAST(GETDATE() AS DATE) AND NextExaminationDate <= DATEADD(day, 30, CAST(GETDATE() AS DATE)))) AS yaklasanSayisi,
                (SELECT COUNT(*) FROM med.Examinations WHERE ResultStatus = N'Süresi Geçen' OR (NextExaminationDate IS NOT NULL AND NextExaminationDate < CAST(GETDATE() AS DATE))) AS suresiGecenSayisi,
                (SELECT COUNT(*) FROM med.OccupationalDiseases) AS meslekHastaligiSayisi,
                (SELECT COUNT(*) FROM med.Referrals WHERE Status = N'Aktif' OR Status IS NULL OR Status = N'BEKLİYOR') AS aktifSevkSayisi,
                (SELECT COUNT(*) FROM med.Referrals WHERE MONTH(ReferralDate) = MONTH(GETDATE()) AND YEAR(ReferralDate) = YEAR(GETDATE())) AS buAykiSevkSayisi,
                (SELECT COUNT(*) FROM med.Referrals WHERE FeedbackDocumentStatus = N'Evrak Bekleniyor' OR FeedbackDocumentStatus IS NULL) AS evrakBekleyenSayisi;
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
                ISNULL(e.ResultStatus, CASE WHEN e.NextExaminationDate < GETDATE() THEN N'Süresi Geçen' ELSE N'Yaklaşan' END) AS durum,
                CAST(CASE WHEN EXISTS (SELECT 1 FROM med.OccupationalDiseases od WHERE od.PatientId = e.PatientId) THEN 1 ELSE 0 END AS BIT) AS meslekHastaligiMi,
                p.FirstName + ' ' + p.LastName AS hastaAdSoyad,
                ISNULL(u.Title + ' ', '') + u.FirstName + ' ' + u.LastName AS doktorAdSoyad
            FROM med.Examinations e
            INNER JOIN med.Patients p ON e.PatientId = p.PatientId
            LEFT JOIN med.Users u ON e.DoctorUserId = u.UserId
            ORDER BY e.NextExaminationDate ASC;
        `;

        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (error) {
        console.error("Muayene listesi çekilemedi:", error.message);
        res.status(500).json({ error: "Muayene verileri alınamadı." });
    }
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

// 📌 Hasta Listesi API (Departman, Son Muayene, Gelecek Muayene, Aşı ve Sevk Durumları İle)
app.get('/api/hastalar', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            SELECT 
                p.PatientId,
                p.IdentityNumber,
                p.FirstName,
                p.LastName,
                ISNULL(p.Department, N'Belirtilmedi') AS Department,
                p.JobTitle,
                p.Phone,
                p.Email,
                ISNULL(CONVERT(VARCHAR(10), e.LastExamDate, 104), N'-') AS lastExam,
                ISNULL(CONVERT(VARCHAR(10), e.NextExamDate, 104), N'-') AS nextExam,
                CASE 
                    WHEN e.NextExamDate IS NULL THEN N'GÜNCEL'
                    WHEN e.NextExamDate < CAST(GETDATE() AS DATE) THEN N'SÜRESİ GEÇMİŞ'
                    WHEN e.NextExamDate >= CAST(GETDATE() AS DATE) AND e.NextExamDate <= DATEADD(day, 30, CAST(GETDATE() AS DATE)) THEN N'YAKLAŞAN'
                    ELSE N'GÜNCEL'
                END AS durum,
                CASE WHEN v.PendingCount > 0 THEN 1 ELSE 0 END AS hasPendingVaccine,
                CASE WHEN r.PatientId IS NOT NULL THEN 1 ELSE 0 END AS hasActiveReferral,
                r.ReferredHospital AS referralHospital,
                r.DepartmentSpecialty AS referralSpecialty,
                r.Reason AS referralReason,
                r.UrgencyLevel AS referralUrgency,
                ISNULL(CONVERT(VARCHAR(10), r.ReferralDate, 104), N'-') AS referralDate
            FROM med.Patients p
            LEFT JOIN (
                SELECT 
                    PatientId,
                    MAX(ExaminationDate) AS LastExamDate,
                    MAX(NextExaminationDate) AS NextExamDate
                FROM med.Examinations
                GROUP BY PatientId
            ) e ON p.PatientId = e.PatientId
            LEFT JOIN (
                SELECT PatientId, COUNT(*) AS PendingCount
                FROM med.Vaccinations
                WHERE NextDoseDate IS NOT NULL AND NextDoseDate <= DATEADD(day, 30, CAST(GETDATE() AS DATE))
                GROUP BY PatientId
            ) v ON p.PatientId = v.PatientId
            LEFT JOIN (
                SELECT 
                    PatientId,
                    ISNULL(ReferredHospital, ReferralDestination) AS ReferredHospital,
                    DepartmentSpecialty,
                    Reason,
                    UrgencyLevel,
                    ReferralDate,
                    ROW_NUMBER() OVER (PARTITION BY PatientId ORDER BY ReferralID DESC) AS rn
                FROM med.Referrals
                WHERE Status = N'Aktif' OR Status IS NULL
            ) r ON p.PatientId = r.PatientId AND r.rn = 1
            ORDER BY p.PatientId DESC
        `;
        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (error) {
        console.error("Hasta verileri çekilemedi:", error.message);
        res.status(500).json({ error: "Veritabanından veriler alınamadı." });
    }
});

// 📌 Sevk Listesi API Endpoint'i (GET)
app.get('/api/referrals', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            SELECT 
                r.ReferralID,
                r.PatientID,
                p.IdentityNumber,
                p.FirstName,
                p.LastName,
                ISNULL(p.Department, N'Belirtilmedi') AS Department,
                p.JobTitle,
                ISNULL(r.ReferredHospital, r.ReferralDestination) AS ReferredHospital,
                r.DepartmentSpecialty,
                r.Reason,
                r.UrgencyLevel,
                r.Status,
                ISNULL(r.FeedbackDocumentStatus, N'Evrak Bekleniyor') AS FeedbackDocumentStatus,
                r.HospitalDiagnosis,
                r.WorkFitnessStatus,
                r.DocumentFileName,
                ISNULL(CONVERT(VARCHAR(10), r.FeedbackDate, 104), N'-') AS FeedbackDate,
                ISNULL(CONVERT(VARCHAR(10), r.ReferralDate, 104), N'-') AS ReferralDate,
                ISNULL(u.Title + ' ', '') + u.FirstName + ' ' + u.LastName AS DoctorName
            FROM med.Referrals r
            INNER JOIN med.Patients p ON r.PatientID = p.PatientId
            LEFT JOIN med.Users u ON r.DoctorUserId = u.UserId
            ORDER BY r.ReferralID DESC
        `;
        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (error) {
        console.error("Sevk verileri çekilemedi:", error.message);
        res.status(500).json({ error: "Sevk verileri alınamadı." });
    }
});

// 📌 Sevk Geri Bildirim ve Evrak Yükleme API Endpoint'i (POST)
app.post('/api/referrals/:id/feedback', async (req, res) => {
    const referralId = req.params.id;
    const { FeedbackDocumentStatus, HospitalDiagnosis, WorkFitnessStatus, DocumentFileName } = req.body;

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            UPDATE med.Referrals
            SET 
                FeedbackDocumentStatus = @feedbackDocumentStatus,
                HospitalDiagnosis = @hospitalDiagnosis,
                WorkFitnessStatus = @workFitnessStatus,
                DocumentFileName = @documentFileName,
                FeedbackDate = GETDATE(),
                Status = CASE WHEN @feedbackDocumentStatus = N'Evrak Yüklendi' THEN N'TAMAMLANDI' ELSE Status END
            WHERE ReferralID = @referralId
        `;

        await pool.request()
            .input('referralId', sql.Int, referralId)
            .input('feedbackDocumentStatus', sql.NVarChar, FeedbackDocumentStatus || 'Evrak Yüklendi')
            .input('hospitalDiagnosis', sql.NVarChar, HospitalDiagnosis || '')
            .input('workFitnessStatus', sql.NVarChar, WorkFitnessStatus || 'İşe Başlayabilir')
            .input('documentFileName', sql.NVarChar, DocumentFileName || 'sevk_sonuc_belgesi.pdf')
            .query(query);

        res.json({ message: "Sevk geri bildirim ve evrak bilgisi başarıyla kaydedildi." });
    } catch (error) {
        console.error("Sevk geri bildirimi kaydedilemedi:", error.message);
        res.status(500).json({ error: "Geri bildirim kaydedilemedi: " + error.message });
    }
});

// 📌 Yeni Sevk Kaydı Ekleme API Endpoint'i (POST)
app.post('/api/referrals', async (req, res) => {
    const { PatientId, ReferredHospital, DepartmentSpecialty, Reason, UrgencyLevel, DoctorUserId } = req.body;

    if (!PatientId || !ReferredHospital) {
        return res.status(400).json({ error: "Hasta seçimi ve Sevk Edilecek Hastane zorunludur." });
    }

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const hasDest = await pool.request().query("SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralDestination'");
        const hasReasonCol = await pool.request().query("SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('med.Referrals') AND name = 'ReferralReason'");

        let query = '';
        if (hasDest.recordset.length > 0 && hasReasonCol.recordset.length > 0) {
            query = `
                INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, ReferralDestination, DepartmentSpecialty, Reason, ReferralReason, UrgencyLevel, Status, ReferralDate)
                OUTPUT INSERTED.ReferralID
                VALUES (@patientId, @doctorId, @referredHospital, @referredHospital, @departmentSpecialty, @reason, @reason, @urgencyLevel, N'Aktif', GETDATE())
            `;
        } else if (hasDest.recordset.length > 0) {
            query = `
                INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, ReferralDestination, DepartmentSpecialty, Reason, UrgencyLevel, Status, ReferralDate)
                OUTPUT INSERTED.ReferralID
                VALUES (@patientId, @doctorId, @referredHospital, @referredHospital, @departmentSpecialty, @reason, @urgencyLevel, N'Aktif', GETDATE())
            `;
        } else {
            query = `
                INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, DepartmentSpecialty, Reason, UrgencyLevel, Status, ReferralDate)
                OUTPUT INSERTED.ReferralID
                VALUES (@patientId, @doctorId, @referredHospital, @departmentSpecialty, @reason, @urgencyLevel, N'Aktif', GETDATE())
            `;
        }

        const result = await pool.request()
            .input('patientId', sql.Int, PatientId)
            .input('doctorId', sql.Int, DoctorUserId || 1)
            .input('referredHospital', sql.NVarChar, ReferredHospital)
            .input('departmentSpecialty', sql.NVarChar, DepartmentSpecialty || '')
            .input('reason', sql.NVarChar, Reason || '')
            .input('urgencyLevel', sql.NVarChar, UrgencyLevel || 'Normal')
            .query(query);

        res.status(201).json({ 
            message: "Sevk kaydı başarıyla oluşturuldu.",
            referralId: result.recordset[0].ReferralID
        });
    } catch (error) {
        console.error("Sevk kaydı eklenirken hata oluştu:", error.message);
        res.status(500).json({ error: "Sevk kaydı oluşturulamadı: " + error.message });
    }
});


// 📌 Aşı Listesi API Endpoint'i (GET)
app.get('/api/vaccinations', async (req, res) => {
    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            SELECT 
                v.VaccinationId,
                v.PatientId,
                p.IdentityNumber,
                p.FirstName,
                p.LastName,
                ISNULL(p.Department, N'Belirtilmedi') AS Department,
                p.JobTitle,
                v.VaccineName,
                v.DoseNumber,
                ISNULL(CONVERT(VARCHAR(10), v.AdministeredDate, 104), N'-') AS AdministeredDate,
                ISNULL(CONVERT(VARCHAR(10), v.NextDoseDate, 104), N'-') AS NextDoseDate,
                CASE 
                    WHEN v.NextDoseDate IS NULL THEN N'TAMAMLANDI'
                    WHEN v.NextDoseDate < CAST(GETDATE() AS DATE) THEN N'SÜRESİ GEÇMİŞ DOZ'
                    WHEN v.NextDoseDate >= CAST(GETDATE() AS DATE) AND v.NextDoseDate <= DATEADD(day, 30, CAST(GETDATE() AS DATE)) THEN N'YAKLAŞAN DOZ'
                    ELSE N'TAMAMLANDI'
                END AS durum
            FROM med.Vaccinations v
            INNER JOIN med.Patients p ON v.PatientId = p.PatientId
            ORDER BY v.VaccinationId DESC
        `;
        const result = await pool.request().query(query);
        res.json(result.recordset);
    } catch (error) {
        console.error("Aşı verileri çekilemedi:", error.message);
        res.status(500).json({ error: "Aşı verileri alınamadı." });
    }
});

// 📌 Yeni Aşı Kaydı Ekleme API Endpoint'i (POST)
app.post('/api/vaccinations', async (req, res) => {
    const { PatientId, VaccineName, DoseNumber, AdministeredDate, NextDoseDate } = req.body;

    if (!PatientId || !VaccineName) {
        return res.status(400).json({ error: "Hasta seçimi ve Aşı Adı zorunludur." });
    }

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            INSERT INTO med.Vaccinations (PatientId, VaccineName, DoseNumber, AdministeredDate, NextDoseDate)
            VALUES (@patientId, @vaccineName, @doseNumber, @administeredDate, @nextDoseDate)
        `;

        await pool.request()
            .input('patientId', sql.Int, PatientId)
            .input('vaccineName', sql.NVarChar, VaccineName)
            .input('doseNumber', sql.Int, DoseNumber || 1)
            .input('administeredDate', sql.Date, AdministeredDate || null)
            .input('nextDoseDate', sql.Date, NextDoseDate || null)
            .query(query);

        res.status(201).json({ message: "Aşı kaydı başarıyla eklendi." });
    } catch (error) {
        console.error("Aşı kaydı eklenirken hata oluştu:", error.message);
        res.status(500).json({ error: "Aşı kaydı eklenemedi." });
    }
});

// 📌 Yeni Hasta Ekleme API Endpoint'i
app.post('/api/hastalar', async (req, res) => {
    const { IdentityNumber, FirstName, LastName, Department, JobTitle, Phone, Email } = req.body;

    if (!FirstName || !LastName) {
        return res.status(400).json({ error: "Hasta adı ve soyadı zorunludur." });
    }

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            INSERT INTO med.Patients (IdentityNumber, FirstName, LastName, Department, JobTitle, Phone, Email)
            VALUES (@tc, @firstName, @lastName, @dept, @jobTitle, @phone, @email)
        `;

        await pool.request()
            .input('tc', sql.VarChar, IdentityNumber || '')
            .input('firstName', sql.NVarChar, FirstName || '')
            .input('lastName', sql.NVarChar, LastName || '')
            .input('dept', sql.NVarChar, Department || '')
            .input('jobTitle', sql.NVarChar, JobTitle || '')
            .input('phone', sql.VarChar, Phone || '')
            .input('email', sql.NVarChar, Email || '')
            .query(query);

        res.status(201).json({ message: "Hasta kaydı başarıyla oluşturuldu." });
    } catch (error) {
        console.error("Hasta ekleme hatası:", error.message);
        res.status(500).json({ error: "Hasta kaydı oluşturulamadı: " + error.message });
    }
});

// 📌 4. Yeni Muayene Kaydı Ekleme API Endpoint'i
app.post('/api/examinations', async (req, res) => {
    const { PatientId, DoctorUserId, ExaminationType, ExaminationDate, NextExaminationDate, WorkRestrictions, FitnessStatus, ResultStatus } = req.body;

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).json({ error: "Veritabanı bağlantısı henüz hazır değil." });
        }

        const query = `
            INSERT INTO med.Examinations (PatientId, DoctorUserId, ExaminationType, ExaminationDate, NextExaminationDate, WorkRestrictions, FitnessStatus, ResultStatus)
            VALUES (@patientId, @doctorId, @examType, @examDate, @nextExamDate, @workRestrictions, @fitnessStatus, @resultStatus)
        `;

        await pool.request()
            .input('patientId', sql.Int, PatientId || 1)
            .input('doctorId', sql.Int, DoctorUserId || 1)
            .input('examType', sql.NVarChar, ExaminationType || 'Periyodik Muayene')
            .input('examDate', sql.DateTime, ExaminationDate || new Date())
            .input('nextExamDate', sql.DateTime, NextExaminationDate || null)
            .input('workRestrictions', sql.NVarChar, WorkRestrictions || '')
            .input('fitnessStatus', sql.NVarChar, FitnessStatus || 'Elverişlidir')
            .input('resultStatus', sql.NVarChar, ResultStatus || 'Tamamlandı')
            .query(query);

        res.status(201).json({ message: "Muayene kaydı başarıyla oluşturuldu." });
    } catch (error) {
        console.error("Muayene kaydı ekleme hatası:", error.message);
        res.status(500).json({ error: "Muayene kaydı oluşturulamadı." });
    }
});

// 📌 Kayıt Olma Mantığı
app.post('/register', async (req, res) => {
    const { fullName, email, title, password, passwordConfirm } = req.body;

    console.log("👉 Kayıt Denemesi - E-posta:", email);

    if (!fullName || !email || !title || !password || !passwordConfirm) {
        return res.status(400).send(`
            <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                <h3 style="color: #e74c3c;">Kayıt Başarısız!</h3>
                <p>Lütfen tüm alanları doldurun.</p>
                <a href="/register" style="color: #3498db; text-decoration: none; font-weight: bold;">Kayıt Ekranına Dön</a>
            </div>
        `);
    }

    if (password !== passwordConfirm) {
        return res.status(400).send(`
            <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                <h3 style="color: #e74c3c;">Kayıt Başarısız!</h3>
                <p>Şifreler eşleşmiyor.</p>
                <a href="/register" style="color: #3498db; text-decoration: none; font-weight: bold;">Kayıt Ekranına Dön</a>
            </div>
        `);
    }

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).send("Veritabanı bağlantısı şu anda hazır değil.");
        }

        // E-posta önceden kayıtlı mı kontrol et
        const checkUser = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .query('SELECT UserId FROM med.Users WHERE Email = @eposta_input OR Username = @eposta_input');

        if (checkUser.recordset.length > 0) {
            return res.status(409).send(`
                <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                    <h3 style="color: #e74c3c;">Kayıt Başarısız!</h3>
                    <p>Bu e-posta adresi zaten kayıtlı.</p>
                    <a href="/register" style="color: #3498db; text-decoration: none; font-weight: bold;">Kayıt Ekranına Dön</a>
                </div>
            `);
        }

        // Ad Soyad Ayrıştırma
        const nameParts = fullName.trim().split(' ');
        const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0];
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
        const username = email.split('@')[0];

        await pool.request()
            .input('username', sql.NVarChar, username)
            .input('passwordHash', sql.NVarChar, password)
            .input('firstName', sql.NVarChar, firstName)
            .input('lastName', sql.NVarChar, lastName)
            .input('role', sql.NVarChar, title)
            .input('title', sql.NVarChar, title)
            .input('email', sql.NVarChar, email)
            .query(`
                INSERT INTO med.Users (Username, PasswordHash, FirstName, LastName, Role, Title, Email, IsActive, CreatedAt)
                VALUES (@username, @passwordHash, @firstName, @lastName, @role, @title, @email, 1, GETDATE())
            `);

        console.log(`✅ Kayıt Başarılı: ${email}`);
        return res.redirect('/?registered=true');

    } catch (error) {
        console.error("Kayıt hatası:", error.message);
        res.status(500).send("Veritabanı kaydı sırasında bir hata oluştu.");
    }
});

// 📌 Giriş Doğrulama Mantığı
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    console.log("👉 Giriş Denemesi - E-posta/Kullanıcı Adı:", email);

    try {
        const pool = await poolPromise;
        if (!pool) {
            return res.status(503).send("Veritabanı bağlantısı şu anda hazır değil.");
        }

        const result = await pool.request()
            .input('eposta_input', sql.NVarChar, email)
            .input('sifre_input', sql.NVarChar, password)
            .query('SELECT * FROM med.Users WHERE (Email = @eposta_input OR Username = @eposta_input) AND PasswordHash = @sifre_input');

        if (result.recordset.length > 0) {
            console.log(`✅ Giriş Başarılı!`);
            return res.redirect("/dashboard");
        } else {
            console.log("❌ Hatalı e-posta/kullanıcı adı veya şifre denemesi.");
            return res.status(401).send(`
                <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                    <h3 style="color: #e74c3c;">Giriş Başarısız!</h3>
                    <p>E-posta adresi / kullanıcı adı veya şifre hatalı.</p>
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