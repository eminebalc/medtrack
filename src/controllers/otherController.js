const { uploadFileToStorage } = require('../utils/storage');
const { Referral, Notification, Department, Company } = require('../models');

// Referrals
exports.getReferrals = async (req, res) => {
    try {
        const refs = await Referral.find().populate('PatientID').populate('DoctorUserId');
        const formatted = refs.map(r => {
            const p = r.PatientID || {};
            const formatD = (dt) => dt ? new Date(dt).toLocaleDateString('tr-TR') : '-';
            return {
                ...r._doc,
                ReferralID: r._id,
                PatientID: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                ReferralDateDisplay: formatD(r.ReferralDate),
                CreatedAt: formatD(r.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Sevkler alınamadı." });
    }
};


exports.getNotifications = async (req, res) => {
    try {
        const { Patient, Examination } = require('../models');
        const now = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(now.getDate() + 30);

        // Fetch all active patients
        const patients = await Patient.find({ IsActive: { $ne: false } }).lean();
        const patientIds = patients.map(p => p._id);

        // Fetch last examination for each patient
        const exams = await Examination.aggregate([
            { $match: { PatientId: { $in: patientIds } } },
            { $sort: { ExaminationDate: -1 } },
            { $group: { _id: "$PatientId", lastExam: { $first: "$$ROOT" } } }
        ]);

        const examMap = new Map(exams.map(e => [e._id, e.lastExam]));

        const results = [];

        patients.forEach(p => {
            const lastExam = examMap.get(p._id);
            let diffDays = 0;
            let status = 'GUNCEL';
            let nextDate = null;

            if (!lastExam || !lastExam.NextExaminationDate) {
                // SÜRESİ GEÇMİŞ (Hiç muayene olmamış veya sonraki tarih yok)
                status = 'Gecikmis';
                // Tahmini gecikme hesapla (örneğin sisteme kayıt tarihinden itibaren)
                const baseDate = p.CreatedAt ? new Date(p.CreatedAt) : new Date(2025, 0, 1);
                diffDays = Math.ceil((baseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                if (diffDays > 0) diffDays = -1; // En az -1 diyelim
            } else {
                nextDate = new Date(lastExam.NextExaminationDate);
                const diffMs = nextDate.getTime() - now.getTime();
                diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

                if (diffDays < 0) {
                    status = 'Gecikmis';
                } else if (diffDays <= 30) {
                    status = 'Yaklasan';
                } else {
                    status = 'GUNCEL';
                }
            }

            if (status !== 'GUNCEL') {
                results.push({
                    PatientId: p._id,
                    FullName: `${p.FirstName || ''} ${p.LastName || ''}`.trim(),
                    Department: p.Department || 'Belirtilmedi',
                    Email: p.Email || '',
                    Phone: p.Phone || '',
                    NextExaminationDate: nextDate,
                    DaysDiff: diffDays,
                    Status: status
                });
            }
        });

        // En çok gecikenler en üstte
        results.sort((a, b) => a.DaysDiff - b.DaysDiff);

        res.json(results);
    } catch (err) {
        console.error('Bildirimler alınamadı:', err);
        res.status(500).json({ error: 'Bildirimler alınamadı.' });
    }
};

exports.sendEmailNotification = async (req, res) => {
    try {
        const { patientIds, subject, message } = req.body;
        if (!patientIds || patientIds.length === 0) {
            return res.status(400).json({ error: 'Hasta seçilmedi.' });
        }

        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        if (!RESEND_API_KEY) {
            return res.status(503).json({ error: 'RESEND_API_KEY .env dosyasında tanımlı değil.' });
        }

        const { Resend } = require('resend');
        const resend = new Resend(RESEND_API_KEY);

        const { Patient } = require('../models');
        const patients = await Patient.find({ _id: { $in: patientIds.map(Number) } });

        const recipients = patients.filter(p => p.Email);
        if (recipients.length === 0) {
            return res.status(400).json({ error: 'Seçili hastalarda geçerli e-posta adresi bulunamadı.' });
        }

        const emailAddresses = recipients.map(p => p.Email);

        const senderEmail = process.env.RESEND_FROM_EMAIL || 'MedTrack <onboarding@resend.dev>';

        // Send email using Resend
        const { data, error } = await resend.emails.send({
            from: senderEmail, 
            to: emailAddresses,
            subject: subject || 'MedTrack Bildirimi',
            html: `<p>${message || 'Yeni bir bildiriminiz var.'}</p>`
        });

        if (error) {
            console.error('Resend Error:', error);
            return res.status(500).json({ error: 'E-posta gönderimi başarısız oldu.' });
        }

        res.json({ message: `${recipients.length} kişiye e-posta başarıyla gönderildi.`, data });
    } catch (err) {
        console.error('E-Posta gönderme hatası:', err);
        res.status(500).json({ error: 'E-Posta gönderme işlemi sırasında hata oluştu.' });
    }
};

exports.createReferral = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await Referral.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newRef = new Referral({ _id: newId, ...data });
        await newRef.save();
        res.status(201).json({ message: "Sevk eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Sevk eklenemedi." });
    }
};

exports.updateReferralFeedback = async (req, res) => {
    try {
        const referralId = req.params.id;
        const { FeedbackDocumentStatus, HospitalDiagnosis, IsSickLeave, SickLeaveDays } = req.body;
        let DocumentFileName = req.body.DocumentFileName;
        let DocumentFilePath = null;

        if (req.file) {
            DocumentFileName = req.file.originalname;
            DocumentFilePath = await uploadFileToStorage(req.file);
        }

        let status = 'Aktif';
        if (FeedbackDocumentStatus === 'Evrak Yüklendi') status = 'TAMAMLANDI';
        else if (FeedbackDocumentStatus === 'Evrak Getirmedi') status = 'EVRAK GETİRMEDİ';
        else if (FeedbackDocumentStatus === 'Gerekli Değil') status = 'TAMAMLANDI';
        
        const updateData = {
            FeedbackDocumentStatus: FeedbackDocumentStatus,
            HospitalDiagnosis: HospitalDiagnosis,
            IsSickLeave: IsSickLeave === 'true' || IsSickLeave === true,
            SickLeaveDays: parseInt(SickLeaveDays) || 0,
            FeedbackDate: new Date(),
            Status: status
        };

        if (DocumentFileName) updateData.DocumentFileName = DocumentFileName;
        if (DocumentFilePath) updateData.DocumentFilePath = DocumentFilePath;

        const updated = await Referral.findOneAndUpdate(
            { _id: Number(referralId) },
            { $set: updateData },
            { new: true }
        );

        if (updated) {
            return res.json({ message: "Sevk evrak durumu başarıyla güncellendi." });
        }
        res.status(404).json({ error: "Sevk bulunamadı." });
    } catch (error) {
        console.error("Geri bildirim güncellenemedi:", error.message);
        res.status(500).json({ error: "Geri bildirim güncellenemedi." });
    }
};

exports.deleteReferralDocument = async (req, res) => {
    try {
        await Referral.findByIdAndUpdate(req.params.id, { FeedbackDocumentStatus: 'Evrak Bekleniyor', DocumentFileName: null });
        res.json({ message: "Belge silindi." });
    } catch (err) {
        res.status(500).json({ error: "Belge silinemedi." });
    }
};

// Notifications
exports.getDashboardStats = async (req, res) => {
    res.json({ totalPatients: 0, activeReferrals: 0, upcomingExaminations: 0, openAccidents: 0 });
};

exports.getUpcomingExaminations = async (req, res) => {
    res.json([]);
};

exports.getDepartments = async (req, res) => {
    try {
        const db = require('mongoose').connection.db;
        const depts = await db.collection('departments').find({ IsActive: { $ne: false } }).sort({ _id: 1 }).toArray();
        res.json(depts.map(d => ({ DepartmentId: d._id, Department: d.DepartmentName })));
    } catch (err) {
        res.status(500).json({ error: "Departmanlar alınamadı." });
    }
};
