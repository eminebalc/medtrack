const { uploadFileToStorage } = require('../utils/storage');
const { Vaccination, Medicine, MedicalSupply, LabResult, PatientDocument, Examination } = require('../models');

// Vaccinations
exports.getVaccinations = async (req, res) => {
    try {
        const result = await Vaccination.find().populate('PatientId');
        const now = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(now.getDate() + 30);

        const formatted = result.map(v => {
            const p = v.PatientId || {};
            const formatD = (d) => {
                if (!d) return '-';
                return new Date(d).toLocaleDateString('tr-TR');
            };

            let durum = 'TAMAMLANDI';
            if (v.NextDoseDate) {
                const nextD = new Date(v.NextDoseDate);
                if (nextD < now) {
                    durum = 'SÜRESİ GEÇMİŞ DOZ';
                } else if (nextD >= now && nextD <= thirtyDaysLater) {
                    durum = 'YAKLAŞAN DOZ';
                }
            }

            return {
                ...v._doc,
                VaccinationId: v._id,
                PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                JobTitle: p.JobTitle || '',
                VaccineName: v.VaccineName,
                DoseNumber: v.DoseNumber,
                AdministeredDate: formatD(v.AdministeredDate),
                NextDoseDate: formatD(v.NextDoseDate),
                durum: durum,
                CreatedAt: formatD(v.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Aşı kayıtları alınamadı." });
    }
};

exports.createVaccination = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await Vaccination.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newVac = new Vaccination({ _id: newId, ...data });
        await newVac.save();
        res.status(201).json({ message: "Aşı kaydı eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Aşı eklenemedi." });
    }
};

exports.updateVaccinationStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;
        await Vaccination.findByIdAndUpdate(id, data);
        res.json({ message: "Aşı güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteVaccination = async (req, res) => {
    try {
        await Vaccination.findByIdAndDelete(req.params.id);
        res.json({ message: "Aşı silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};

// Medicines
exports.getMedicines = async (req, res) => {
    try {
        const meds = await Medicine.find();
        const formatted = meds.map(m => {
            const formatD = (d) => {
                if (!d) return '-';
                return new Date(d).toISOString().split('T')[0];
            };
            const formatDTR = (d) => {
                if (!d) return '-';
                return new Date(d).toLocaleDateString('tr-TR');
            };
            return {
                ...m._doc,
                MedicineID: m._id,
                Barcode: m.Barcode || '-',
                ActiveIngredient: m.ActiveIngredient || '-',
                ATC_Code: m.ATC_Code || '-',
                StockQuantity: m.StockQuantity || 0,
                CriticalStockLevel: m.CriticalStockLevel || 10,
                ExpirationDate: formatD(m.ExpirationDate),
                CreatedAt: formatDTR(m.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "İlaçlar alınamadı." });
    }
};

exports.createMedicine = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await Medicine.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newMed = new Medicine({ _id: newId, ...data });
        await newMed.save();
        res.status(201).json({ message: "İlaç eklendi.", MedicineID: newId });
    } catch (err) {
        res.status(500).json({ error: "Eklenemedi." });
    }
};

exports.updateMedicine = async (req, res) => {
    try {
        await Medicine.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteMedicine = async (req, res) => {
    try {
        await Medicine.findByIdAndDelete(req.params.id);
        res.json({ message: "Silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};

// Medical Supplies
exports.getMedicalSupplies = async (req, res) => {
    try {
        const sups = await MedicalSupply.find();
        const formatted = sups.map(s => {
            const formatD = (d) => {
                if (!d) return '-';
                return new Date(d).toISOString().split('T')[0];
            };
            const formatDTR = (d) => {
                if (!d) return '-';
                return new Date(d).toLocaleDateString('tr-TR');
            };
            return {
                ...s._doc,
                SupplyID: s._id,
                Barcode: s.Barcode || '-',
                StockQuantity: s.StockQuantity || 0,
                CriticalStockLevel: s.CriticalStockLevel || 10,
                ExpirationDate: formatD(s.ExpirationDate),
                CreatedAt: formatDTR(s.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Tıbbi sarf alınamadı." });
    }
};

exports.createMedicalSupply = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await MedicalSupply.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newSup = new MedicalSupply({ _id: newId, ...data });
        await newSup.save();
        res.status(201).json({ message: "Sarf eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Eklenemedi." });
    }
};

exports.updateMedicalSupply = async (req, res) => {
    try {
        await MedicalSupply.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteMedicalSupply = async (req, res) => {
    try {
        await MedicalSupply.findByIdAndDelete(req.params.id);
        res.json({ message: "Silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};

// Lab Results
exports.getLabResults = async (req, res) => {
    try {
        const results = await LabResult.find().populate({
            path: 'ExaminationID',
            populate: { path: 'PatientId' }
        });
        const formatted = results.map(lr => {
            const exam = lr.ExaminationID || {};
            const p = exam.PatientId || {};
            const formatD = (d) => {
                if (!d) return '-';
                return new Date(d).toLocaleDateString('tr-TR');
            };

            return {
                ...lr._doc,
                LabResultID: lr._id,
                Patient_PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || '-',
                JobTitle: p.JobTitle || '-',
                TestDateDisplay: formatD(lr.TestDate),
                ResultDateDisplay: formatD(lr.ResultDate),
                CreatedAt: formatD(lr.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Sonuçlar alınamadı." });
    }
};

exports.getLabResultHistory = async (req, res) => {
    try {
        const results = await LabResult.find();
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: "Geçmiş alınamadı." });
    }
};

exports.createLabResult = async (req, res) => {
    try {
        const data = req.body;
        const maxDoc = await LabResult.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newRes = new LabResult({ _id: newId, ...data });
        await newRes.save();
        res.status(201).json({ message: "Laboratuvar sonucu eklendi." });

    } catch (err) {
        res.status(500).json({ error: "Eklenemedi." });
    }
};

exports.updateLabResultStatus = async (req, res) => {
    try {
        await LabResult.findOneAndUpdate({ _id: Number(req.params.id) }, { ResultValue: req.body.status });
        res.json({ message: "Durum güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.uploadLabDocument = async (req, res) => {
    try {
        const testId = req.params.id;
        let documentFilePath = null;
        let documentFileName = null;

        if (req.file) {
            documentFilePath = await uploadFileToStorage(req.file);
            documentFileName = req.file.originalname;
        }

        if (!documentFilePath) {
            return res.status(400).json({ error: "Lütfen bir dosya seçin." });
        }

        const updated = await LabResult.findOneAndUpdate(
            { _id: Number(testId) },
            { $set: { AttachmentPath: documentFilePath } },
            { new: true }
        );

        if (updated) {
            // also create a PatientDocument
            const maxDoc = await PatientDocument.findOne().sort({ _id: -1 });
            const newDocId = maxDoc ? maxDoc._id + 1 : 1;
            // Fetch actual PatientId via Examination
            let patientId = 1;
            if (updated.ExaminationID) {
                const exam = await Examination.findOne({ _id: updated.ExaminationID });
                if (exam) patientId = exam.PatientId;
            }

            const newDoc = new PatientDocument({
                _id: newDocId,
                PatientId: patientId,
                ExaminationId: updated.ExaminationID,
                DocumentName: documentFileName,
                DocumentType: 'Laboratuvar Sonucu',
                FilePath: documentFilePath,
                UploadedDate: new Date()
            });
            await newDoc.save();

            return res.json({ message: "Dosya başarıyla yüklendi.", DocumentId: newDocId, FilePath: documentFilePath });
        }
        res.status(404).json({ error: "Lab sonucu bulunamadı." });
    } catch (error) {
        console.error("Laboratuvar belgesi yüklenemedi:", error.message);
        res.status(500).json({ error: "Yüklenemedi." });
    }
};

exports.deleteLabDocument = async (req, res) => {
    try {
        const testId = Number(req.params.id);
        const labResult = await LabResult.findOne({ _id: testId });
        if (!labResult || !labResult.AttachmentPath) {
            return res.status(404).json({ error: "Silinecek belge bulunamadı." });
        }
        
        if (labResult.ExaminationID) {
            await PatientDocument.findOneAndDelete({ 
                ExaminationId: labResult.ExaminationID, 
                FilePath: labResult.AttachmentPath 
            });
        }
        
        await LabResult.findOneAndUpdate(
            { _id: testId },
            { $set: { AttachmentPath: null } }
        );
        
        res.json({ message: "Belge başarıyla silindi." });
    } catch (error) {
        console.error("Laboratuvar belgesi silinemedi:", error.message);
        res.status(500).json({ error: "Belge silinemedi." });
    }
};
