-- ====================================================
-- MedTrack Database Schema (Azure SQL)
-- 16 Tablolu Tam Şema
-- ====================================================

-- ŞEMA OLUŞTURMA
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'med')
BEGIN
    EXEC('CREATE SCHEMA [med]');
END
GO

-- 1. COMPANIES (Firmalar)
IF OBJECT_ID('med.Companies', 'U') IS NULL
BEGIN
    CREATE TABLE med.Companies (
        CompanyID INT IDENTITY(1,1) PRIMARY KEY,
        CompanyName NVARCHAR(200) NOT NULL,
        TaxNumber VARCHAR(20) NULL,
        HazardClass NVARCHAR(50) NULL,
        Address NVARCHAR(500) NULL,
        Phone VARCHAR(20) NULL,
        IsActive BIT DEFAULT 1,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- 2. DEPARTMENTS (Departmanlar)
IF OBJECT_ID('med.Departments', 'U') IS NULL
BEGIN
    CREATE TABLE med.Departments (
        DepartmentID INT IDENTITY(1,1) PRIMARY KEY,
        CompanyID INT NOT NULL FOREIGN KEY REFERENCES med.Companies(CompanyID),
        DepartmentName NVARCHAR(150) NOT NULL,
        IsActive BIT DEFAULT 1
    );
END
GO

-- 3. USERS (Kullanıcılar / Hekimler)
IF OBJECT_ID('med.Users', 'U') IS NULL
BEGIN
    CREATE TABLE med.Users (
        UserId INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(50) NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        FirstName NVARCHAR(50) NOT NULL,
        LastName NVARCHAR(50) NOT NULL,
        Role NVARCHAR(50) NULL,
        Title NVARCHAR(100) NULL,
        DiplomaNo VARCHAR(50) NULL,
        Email NVARCHAR(100) NULL,
        Phone VARCHAR(20) NULL,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 4. PATIENTS (Hastalar / Çalışanlar)
IF OBJECT_ID('med.Patients', 'U') IS NULL
BEGIN
    CREATE TABLE med.Patients (
        PatientId INT IDENTITY(1,1) PRIMARY KEY,
        DepartmentID INT NULL FOREIGN KEY REFERENCES med.Departments(DepartmentID),
        IdentityNumber VARCHAR(11) NOT NULL,
        FirstName NVARCHAR(50) NOT NULL,
        LastName NVARCHAR(50) NOT NULL,
        BirthDate DATE NULL,
        Gender CHAR(1) NULL,
        BloodType VARCHAR(10) NULL,
        JobTitle NVARCHAR(100) NULL,
        HazardClass NVARCHAR(50) NULL,
        StartDate DATE NULL,
        Phone VARCHAR(20) NULL,
        Email NVARCHAR(100) NULL,
        Address NVARCHAR(500) NULL,
        Department NVARCHAR(100) NULL,
        IsActive BIT DEFAULT 1,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 5. EXAMINATIONS (Muayeneler)
IF OBJECT_ID('med.Examinations', 'U') IS NULL
BEGIN
    CREATE TABLE med.Examinations (
        ExaminationId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        DoctorUserId INT NULL FOREIGN KEY REFERENCES med.Users(UserId),
        ExaminationType NVARCHAR(100) NULL,
        ExaminationDate DATETIME DEFAULT GETDATE(),
        NextExaminationDate DATE NULL,
        Height DECIMAL(5,2) NULL,
        Weight DECIMAL(5,2) NULL,
        BMI DECIMAL(4,2) NULL,
        SystolicBP INT NULL,
        DiastolicBP INT NULL,
        Pulse INT NULL,
        ResultStatus NVARCHAR(50) NULL,
        WorkRestrictions NVARCHAR(MAX) NULL,
        FitnessStatus NVARCHAR(100) NULL,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 6. MEDICALHISTORY (Tıbbi Özgeçmiş)
IF OBJECT_ID('med.MedicalHistory', 'U') IS NULL
BEGIN
    CREATE TABLE med.MedicalHistory (
        HistoryId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        HasDiabetes BIT DEFAULT 0,
        HasHypertension BIT DEFAULT 0,
        HasCardiovascular BIT DEFAULT 0,
        HasAsthmaCOPD BIT DEFAULT 0,
        HasKidneyDisease BIT DEFAULT 0,
        HasEpilepsy BIT DEFAULT 0,
        HasMusculoskeletal BIT DEFAULT 0,
        HasPsychiatric BIT DEFAULT 0,
        HasDisability BIT DEFAULT 0,
        SmokerStatus NVARCHAR(100) NULL,
        AlcoholStatus NVARCHAR(100) NULL,
        Allergies NVARCHAR(MAX) NULL,
        RegularMedications NVARCHAR(MAX) NULL,
        UpdatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 7. VACCINATIONS (Aşı Takibi)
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
GO

-- 8. MEDICINES (İlaçlar)
IF OBJECT_ID('med.Medicines', 'U') IS NULL
BEGIN
    CREATE TABLE med.Medicines (
        MedicineID INT IDENTITY(1,1) PRIMARY KEY,
        MedicineName NVARCHAR(150) NOT NULL,
        Barcode VARCHAR(50) NULL
    );
END
GO

-- 9. PRESCRIPTIONS (Reçeteler)
IF OBJECT_ID('med.Prescriptions', 'U') IS NULL
BEGIN
    CREATE TABLE med.Prescriptions (
        PrescriptionId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        DoctorUserId INT NULL FOREIGN KEY REFERENCES med.Users(UserId),
        VisitDate DATETIME DEFAULT GETDATE(),
        Complaint NVARCHAR(MAX) NULL,
        Treatment NVARCHAR(MAX) NULL,
        RestDays INT DEFAULT 0
    );
END
GO

-- 10. PRESCRIPTIONDETAILS (Reçete Detayları)
IF OBJECT_ID('med.PrescriptionDetails', 'U') IS NULL
BEGIN
    CREATE TABLE med.PrescriptionDetails (
        PrescriptionDetailID INT IDENTITY(1,1) PRIMARY KEY,
        PrescriptionID INT NOT NULL FOREIGN KEY REFERENCES med.Prescriptions(PrescriptionId),
        MedicineID INT NOT NULL FOREIGN KEY REFERENCES med.Medicines(MedicineID),
        Dosage NVARCHAR(50) NULL,
        UsageInstructions NVARCHAR(250) NULL
    );
END
GO

-- 11. WORKACCIDENTS (İş Kazaları)
IF OBJECT_ID('med.WorkAccidents', 'U') IS NULL
BEGIN
    CREATE TABLE med.WorkAccidents (
        AccidentId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        AccidentDate DATETIME NOT NULL,
        Description NVARCHAR(MAX) NULL,
        SeverityLevel NVARCHAR(50) NULL
    );
END
GO

-- 12. OCCUPATIONALDISEASES (Meslek Hastalıkları)
IF OBJECT_ID('med.OccupationalDiseases', 'U') IS NULL
BEGIN
    CREATE TABLE med.OccupationalDiseases (
        DiseaseId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        DiseaseName NVARCHAR(150) NOT NULL,
        DiagnosisDate DATE NULL
    );
END
GO

-- 13. PATIENTDOCUMENTS (Hasta Dokümanları)
IF OBJECT_ID('med.PatientDocuments', 'U') IS NULL
BEGIN
    CREATE TABLE med.PatientDocuments (
        DocumentId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        ExaminationId INT NULL FOREIGN KEY REFERENCES med.Examinations(ExaminationId),
        DocumentName NVARCHAR(150) NOT NULL,
        FilePath NVARCHAR(500) NULL,
        UploadedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- 14. LABRESULTS (Laboratuvar Sonuçları)
IF OBJECT_ID('med.LabResults', 'U') IS NULL
BEGIN
    CREATE TABLE med.LabResults (
        LabResultID INT IDENTITY(1,1) PRIMARY KEY,
        ExaminationID INT NOT NULL FOREIGN KEY REFERENCES med.Examinations(ExaminationId),
        TestName NVARCHAR(100) NOT NULL,
        ResultValue NVARCHAR(100) NULL,
        TestDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- 15. REFERRALS (Sevkler)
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
        Notes NVARCHAR(MAX) NULL,
        FeedbackDocumentStatus NVARCHAR(50) NULL DEFAULT 'Evrak Bekleniyor',
        HospitalDiagnosis NVARCHAR(MAX) NULL,
        WorkFitnessStatus NVARCHAR(100) NULL,
        DocumentFileName NVARCHAR(255) NULL,
        FeedbackDate DATETIME NULL
    );
END
GO

-- 16. NOTIFICATIONS (Bildirimler)
IF OBJECT_ID('med.Notifications', 'U') IS NULL
BEGIN
    CREATE TABLE med.Notifications (
        NotificationId INT IDENTITY(1,1) PRIMARY KEY,
        PatientId INT NOT NULL FOREIGN KEY REFERENCES med.Patients(PatientId),
        Message NVARCHAR(MAX) NOT NULL,
        IsRead BIT DEFAULT 0,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- ====================================================
-- ÖRNEK TEST VERİLERİ (TEST DATA)
-- ====================================================

-- 1. Örnek Kullanıcı (Doktor) - Giriş için: admin@medtrack.com veya admin / 123456
IF NOT EXISTS (SELECT 1 FROM med.Users WHERE Email = 'admin@medtrack.com' OR Username = 'admin')
BEGIN
    INSERT INTO med.Users (Username, PasswordHash, FirstName, LastName, Role, Title, Email)
    VALUES ('admin', '123456', 'Ahmet', 'Yılmaz', 'Hekim', 'Dr.', 'admin@medtrack.com');
END;

-- 2. Örnek Hasta
IF NOT EXISTS (SELECT 1 FROM med.Patients WHERE IdentityNumber = '12345678901')
BEGIN
    INSERT INTO med.Patients (IdentityNumber, FirstName, LastName, Department, JobTitle)
    VALUES 
    ('12345678901', 'Mehmet', 'Kaya', 'Üretim', 'Teknisyen'),
    ('98765432109', 'Ayşe', 'Demir', 'Lojistik', 'Sürücü');
END;

-- 3. Örnek Muayene
IF NOT EXISTS (SELECT 1 FROM med.Examinations)
BEGIN
    INSERT INTO med.Examinations (PatientId, DoctorUserId, ExaminationDate, NextExaminationDate, ResultStatus)
    VALUES 
    (1, 1, '2025-01-15', '2026-01-15', N'Süresi Geçen'),
    (2, 1, '2025-07-20', '2026-07-30', N'Yaklaşan');
END;

-- 4. Örnek Aşı Kaydı (Aşı Takibi)
IF NOT EXISTS (SELECT 1 FROM med.Vaccinations)
BEGIN
    INSERT INTO med.Vaccinations (PatientId, VaccineName, DoseNumber, AdministeredDate, NextDoseDate)
    VALUES 
    (1, N'Tetanos', 2, '2024-01-12', '2025-01-12'),
    (2, N'Hepatit B', 3, '2025-08-15', NULL),
    (1, N'Grip (İnfluenza)', 1, '2025-07-01', '2026-08-01');
END;

-- 5. Örnek Sevk Kaydı
IF NOT EXISTS (SELECT 1 FROM med.Referrals)
BEGIN
    INSERT INTO med.Referrals (PatientID, DoctorUserId, ReferredHospital, DepartmentSpecialty, Reason, UrgencyLevel, Status, ReferralDate)
    VALUES 
    (1, 1, N'Ankara Şehir Hastanesi', N'Kardiyoloji Polikliniği', N'Eforlu EKG sonrası ileri tetkik ve değerlendirme amacıyla sevk edilmiştir.', N'Normal', N'Aktif', GETDATE()),
    (2, 1, N'Hacettepe Üniversitesi Hastanesi', N'Göz Hastalıkları', N'Periyodik görme alanı testi sonrası ileri muayene.', N'Normal', N'Aktif', GETDATE());
END;
GO

