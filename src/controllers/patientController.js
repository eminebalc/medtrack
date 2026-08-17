const { Patient, Examination, MedicalHistory, PatientDocument, Vaccination, Referral } = require('../models');
const mongoose = require('mongoose');
const xlsx = require('xlsx');

// GET /api/hastalar
exports.getPatients = async (req, res) => {
    try {
        const filter = {};
        if (req.query.activeOnly === 'true') {
            filter.IsActive = true;
        }

        const patients = await Patient.find(filter).lean();
        const patientIds = patients.map(p => p._id);

        const now = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(now.getDate() + 30);

        // Fetch related data
        const [exams, vaccines, referrals, medicalHistories] = await Promise.all([
            Examination.aggregate([
                { $match: { PatientId: { $in: patientIds } } },
                { $sort: { ExaminationDate: -1 } },
                { $group: { _id: "$PatientId", lastExam: { $first: "$$ROOT" } } }
            ]),
            Vaccination.aggregate([
                { $match: { 
                    PatientId: { $in: patientIds },
                    NextDoseDate: { $gte: now, $lte: thirtyDaysLater }
                }},
                { $group: { _id: "$PatientId", pendingCount: { $sum: 1 } } }
            ]),
            Referral.aggregate([
                { $match: { 
                    PatientId: { $in: patientIds },
                    $or: [{ Status: 'Aktif' }, { Status: null }, { Status: { $exists: false } }]
                }},
                { $sort: { ReferralDate: -1 } },
                { $group: { _id: "$PatientId", activeReferral: { $first: "$$ROOT" } } }
            ]),
            MedicalHistory.find({ PatientId: { $in: patientIds } }).lean()
        ]);

        const examMap = new Map(exams.map(e => [e._id.toString(), e.lastExam]));
        const vacMap = new Map(vaccines.map(v => [v._id.toString(), v.pendingCount]));
        const refMap = new Map(referrals.map(r => [r._id.toString(), r.activeReferral]));
        const mhMap = new Map(medicalHistories.map(m => [m.PatientId.toString(), m]));

        const results = patients.map(p => {
            const pId = p._id.toString();
            const lastExamObj = examMap.get(pId);
            const activeRef = refMap.get(pId);
            const mh = mhMap.get(pId);

            let durum = 'GÜNCEL';
            if (!lastExamObj || !lastExamObj.NextExaminationDate) {
                durum = 'SÜRESİ GEÇMİŞ';
            } else {
                const nextD = new Date(lastExamObj.NextExaminationDate);
                if (nextD < now) {
                    durum = 'SÜRESİ GEÇMİŞ';
                } else if (nextD >= now && nextD <= thirtyDaysLater) {
                    durum = 'YAKLAŞAN';
                }
            }

            if (req.query.pregnant === 'true' && (!mh || mh.IsPregnant !== true)) {
                return null;
            }

            return {
                ...p,
                PatientId: p._id,
                lastExam: lastExamObj && lastExamObj.ExaminationDate ? new Date(lastExamObj.ExaminationDate).toLocaleDateString('tr-TR') : '-',
                nextExam: lastExamObj && lastExamObj.NextExaminationDate ? new Date(lastExamObj.NextExaminationDate).toLocaleDateString('tr-TR') : '-',
                durum: durum,
                hasPendingVaccine: (vacMap.get(pId) || 0) > 0 ? 1 : 0,
                hasActiveReferral: activeRef ? 1 : 0,
                referralHospital: activeRef ? (activeRef.ReferredHospital || activeRef.ReferralDestination) : null,
                referralSpecialty: activeRef ? activeRef.DepartmentSpecialty : null,
                referralReason: activeRef ? activeRef.Reason : null,
                referralUrgency: activeRef ? activeRef.UrgencyLevel : null,
                referralDate: activeRef && activeRef.ReferralDate ? new Date(activeRef.ReferralDate).toLocaleDateString('tr-TR') : '-',
                IsPregnant: mh ? (mh.IsPregnant ? 1 : 0) : 0
            };
        }).filter(p => p !== null);

        res.json(results);
    } catch (error) {
        console.error("GET /api/hastalar error:", error);
        res.status(500).json({ error: "Hastalar getirilemedi." });
    }
};

// GET /api/hastalar/:id
exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ error: "Hasta bulunamadı." });
        res.json([patient]); // Array to keep backward compatibility if frontend expects array
    } catch (error) {
        console.error("GET /api/hastalar/:id error:", error);
        res.status(500).json({ error: "Hasta bilgisi alınamadı." });
    }
};

// POST /api/hastalar
exports.createPatient = async (req, res) => {
    const { FirstName, LastName, IdentityNumber, Department, JobTitle, Phone, Email } = req.body;
    if (!FirstName || !LastName) return res.status(400).json({ error: "Hasta Adı ve Soyadı zorunludur." });

    try {
        const maxDoc = await Patient.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;

        const newPatient = new Patient({
            _id: newId,
            FirstName: FirstName.trim(),
            LastName: LastName.trim(),
            IdentityNumber: IdentityNumber ? IdentityNumber.trim() : '00000000000', // required in schema
            Department: Department ? Department.trim() : 'Belirtilmedi',
            JobTitle: JobTitle ? JobTitle.trim() : null,
            Phone: Phone ? Phone.trim() : null,
            Email: Email ? Email.trim() : null,
            IsActive: true,
            CreatedAt: new Date()
        });
        await newPatient.save();

        // Otomatik muayene kaydı (İşe Giriş Muayenesi) oluştur
        try {
            const today = new Date();
            const nextYear = new Date();
            nextYear.setFullYear(today.getFullYear() + 1);
            
            const maxExamDoc = await Examination.findOne().sort({ _id: -1 });
            const newExamId = maxExamDoc ? maxExamDoc._id + 1 : 1;

            const newExm = new Examination({
                _id: newExamId,
                PatientId: newId,
                DoctorUserId: 1,
                ExaminationType: 'İşe Giriş Muayenesi',
                ExaminationDate: today,
                NextExaminationDate: nextYear,
                FitnessStatus: 'Elverişlidir',
                ResultStatus: 'Tamamlandı'
            });
            await newExm.save();
        } catch (examErr) {
            console.error("Otomatik muayene kaydı oluşturma hatası:", examErr.message);
        }

        res.status(201).json({ message: "Kayıt başarılı", patientId: newId });
    } catch (error) {
        console.error("POST /api/hastalar error:", error);
        res.status(500).json({ error: "Hasta eklenemedi." });
    }
};

// PUT /api/hastalar/:id
exports.updatePatient = async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;
    try {
        await Patient.findByIdAndUpdate(id, updateData, { new: true });
        res.json({ message: "Hasta bilgileri güncellendi." });
    } catch (error) {
        console.error("PUT /api/hastalar/:id error:", error);
        res.status(500).json({ error: "Hasta bilgileri güncellenemedi." });
    }
};

// PUT /api/hastalar/:id/status
exports.updatePatientStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await Patient.findByIdAndUpdate(id, { IsActive: status });
        res.json({ message: "Durum güncellendi." });
    } catch (error) {
        console.error("PUT status error:", error);
        res.status(500).json({ error: "Durum güncellenemedi." });
    }
};

// GET /api/hastalar/:id/medical-history
exports.getMedicalHistory = async (req, res) => {
    try {
        const history = await MedicalHistory.find({ PatientId: req.params.id });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: "Özgeçmiş getirilemedi." });
    }
};

// POST /api/hastalar/:id/medical-history
exports.saveMedicalHistory = async (req, res) => {
    try {
        const patientId = req.params.id;
        const data = req.body;
        
        let history = await MedicalHistory.findOne({ PatientId: patientId });
        if (history) {
            await MedicalHistory.updateOne({ PatientId: patientId }, data);
        } else {
            const maxDoc = await MedicalHistory.findOne().sort({ _id: -1 });
            const newId = maxDoc ? maxDoc._id + 1 : 1;
            const newHistory = new MedicalHistory({ _id: newId, PatientId: patientId, ...data });
            await newHistory.save();
        }
        res.json({ message: "Tıbbi özgeçmiş kaydedildi." });
    } catch (error) {
        res.status(500).json({ error: "Tıbbi özgeçmiş kaydedilemedi." });
    }
};

// GET /api/hastalar/:id/examinations
exports.getPatientExaminations = async (req, res) => {
    try {
        const exms = await Examination.find({ PatientId: req.params.id }).sort({ ExaminationDate: -1 });
        res.json(exms);
    } catch (error) {
        res.status(500).json({ error: "Muayeneler getirilemedi." });
    }
};

// GET /api/examinations
exports.getAllExaminations = async (req, res) => {
    try {
        const exms = await Examination.find().sort({ ExaminationDate: -1 }).populate('PatientId');
        
        const formatted = exms.map(e => {
            const p = e.PatientId || {};
            const formatD = (d, fmt) => {
                if (!d) return '-';
                const dt = new Date(d);
                if (fmt === '120') return dt.toISOString().split('T')[0];
                return dt.toLocaleDateString('tr-TR');
            };

            return {
                ...e._doc,
                ExaminationId: e._id,
                PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || 'Bilinmeyen',
                LastName: p.LastName || 'Hasta',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                ExaminationType: e.ExaminationType || 'Periyodik Muayene',
                ExaminationDate: formatD(e.ExaminationDate, '120'),
                ExaminationDateDisplay: formatD(e.ExaminationDate, '104'),
                NextExaminationDate: formatD(e.NextExaminationDate, '120'),
                NextExaminationDateDisplay: formatD(e.NextExaminationDate, '104'),
                WorkRestrictions: e.WorkRestrictions || '-',
                FitnessStatus: e.FitnessStatus || 'Elverişlidir',
                ResultStatus: e.ResultStatus || 'Tamamlandı',
                DoctorName: 'Dr. Ahmet Yılmaz',
                CreatedAt: formatD(e.CreatedAt, '104')
            };
        });
        res.json(formatted);
    } catch (error) {
        res.status(500).json({ error: "Muayeneler alınamadı." });
    }
};

// POST /api/examinations
exports.createExamination = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await Examination.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newExm = new Examination({
            _id: newId,
            ...data,
            ExaminationDate: data.ExaminationDate || new Date()
        });
        await newExm.save();
        res.status(201).json({ message: "Muayene oluşturuldu.", examinationId: newId });
    } catch (error) {
        res.status(500).json({ error: "Muayene oluşturulamadı." });
    }
};

// DELETE /api/examinations/:id
exports.deleteExamination = async (req, res) => {
    try {
        await Examination.findByIdAndDelete(req.params.id);
        res.json({ message: "Muayene silindi." });
    } catch (error) {
        res.status(500).json({ error: "Muayene silinemedi." });
    }
};

// GET /api/hastalar/:id/documents
exports.getPatientDocuments = async (req, res) => {
    try {
        const docs = await PatientDocument.find({ PatientId: req.params.id });
        const formatted = docs.map(d => ({
            ...d._doc,
            DocumentId: d._id,
            UploadedAt: d.UploadedDate ? new Date(d.UploadedDate).toLocaleDateString('tr-TR') : '-',
            FilePath: `/api/documents/view?url=${encodeURIComponent(d.FilePath)}`
        }));
        res.json(formatted);
    } catch (error) {
        res.status(500).json({ error: "Dökümanlar getirilemedi." });
    }
};

// POST /api/hastalar/:id/documents
exports.uploadPatientDocument = async (req, res) => {
    try {
        const patientId = req.params.id;
        const { ExaminationId, DocumentType } = req.body;
        
        if (!req.file) return res.status(400).json({ error: "Lütfen bir dosya seçin." });

        const documentName = req.file.originalname;
        const relativeFilePath = await uploadFileToStorage(req.file);

        const maxDoc = await PatientDocument.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;

        const newDoc = new PatientDocument({
            _id: newId,
            PatientId: parseInt(patientId),
            ExaminationId: ExaminationId ? parseInt(ExaminationId) : null,
            DocumentName: documentName,
            DocumentType: DocumentType || 'Diğer Doküman',
            FilePath: relativeFilePath,
            UploadedDate: new Date()
        });

        await newDoc.save();

        res.status(201).json({
            message: "Doküman başarıyla yüklendi.",
            DocumentId: newId,
            FileName: documentName,
            DocumentType: DocumentType || 'Diğer Doküman',
            FilePath: relativeFilePath
        });
    } catch (error) {
        console.error("Doküman yüklenemedi:", error.message);
        res.status(500).json({ error: "Yüklenemedi." });
    }
};

// POST /api/patients/import/excel
exports.importExcel = async (req, res) => {
    res.status(501).json({ error: "Excel import not implemented in controller yet." });
};

// POST /api/patients/import/sap
exports.importSap = async (req, res) => {
    res.status(501).json({ error: "SAP import not implemented in controller yet." });
};
