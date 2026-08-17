const { WorkAccident, OccupationalDisease, InfirmaryVisit } = require('../models');

// Work Accidents
exports.getWorkAccidents = async (req, res) => {
    try {
        const accidents = await WorkAccident.find().populate('PatientID');
        const formatted = accidents.map(a => {
            const p = a.PatientID || {};
            const formatD = (d) => d ? new Date(d).toLocaleDateString('tr-TR') : '-';
            return {
                ...a._doc,
                AccidentID: a._id,
                PatientID: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                AccidentDateDisplay: formatD(a.AccidentDate),
                CreatedAt: formatD(a.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Kazalar alınamadı." });
    }
};

exports.createWorkAccident = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await WorkAccident.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newAcc = new WorkAccident({ _id: newId, ...data });
        await newAcc.save();
        res.status(201).json({ message: "Kaza eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Kaza eklenemedi." });
    }
};

exports.updateWorkAccident = async (req, res) => {
    try {
        await WorkAccident.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteWorkAccident = async (req, res) => {
    try {
        await WorkAccident.findByIdAndDelete(req.params.id);
        res.json({ message: "Silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};

// Occupational Diseases
exports.getOccupationalDiseases = async (req, res) => {
    try {
        const diseases = await OccupationalDisease.find().populate('PatientId');
        const formatted = diseases.map(d => {
            const p = d.PatientId || {};
            const formatD = (dt) => dt ? new Date(dt).toLocaleDateString('tr-TR') : '-';
            return {
                ...d._doc,
                DiseaseId: d._id,
                PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                DiagnosisDateDisplay: formatD(d.DiagnosisDate),
                CreatedAt: formatD(d.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Hastalıklar alınamadı." });
    }
};

exports.getRecentOccupationalDiseases = async (req, res) => {
    try {
        const diseases = await OccupationalDisease.find().sort({ DiagnosisDate: -1 }).limit(10).populate('PatientId');
        const formatted = diseases.map(d => {
            const p = d.PatientId || {};
            const formatD = (dt) => dt ? new Date(dt).toLocaleDateString('tr-TR') : '-';
            return {
                ...d._doc,
                DiseaseId: d._id,
                PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                DiagnosisDateDisplay: formatD(d.DiagnosisDate),
                CreatedAt: formatD(d.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Hastalıklar alınamadı." });
    }
};

exports.getOccupationalDiseaseRisks = async (req, res) => {
    try {
        const diseases = await OccupationalDisease.find().populate('PatientId');
        const formatted = diseases.map(d => {
            const p = d.PatientId || {};
            const formatD = (dt) => dt ? new Date(dt).toLocaleDateString('tr-TR') : '-';
            return {
                ...d._doc,
                DiseaseId: d._id,
                PatientId: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                DiagnosisDateDisplay: formatD(d.DiagnosisDate),
                CreatedAt: formatD(d.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Riskler alınamadı." });
    }
};

exports.createOccupationalDisease = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await OccupationalDisease.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newDis = new OccupationalDisease({ _id: newId, ...data });
        await newDis.save();
        res.status(201).json({ message: "Hastalık eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Hastalık eklenemedi." });
    }
};

exports.updateOccupationalDisease = async (req, res) => {
    try {
        await OccupationalDisease.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteOccupationalDisease = async (req, res) => {
    try {
        await OccupationalDisease.findByIdAndDelete(req.params.id);
        res.json({ message: "Silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};

// Infirmary Visits
exports.getInfirmaryVisits = async (req, res) => {
    try {
        const visits = await InfirmaryVisit.find().populate('PatientID');
        const formatted = visits.map(v => {
            const p = v.PatientID || {};
            const formatD = (dt) => dt ? new Date(dt).toLocaleDateString('tr-TR') : '-';
            return {
                ...v._doc,
                VisitID: v._id,
                PatientID: p._id || null,
                IsActive: p.IsActive !== undefined ? (p.IsActive ? 1 : 0) : 1,
                FirstName: p.FirstName || '',
                LastName: p.LastName || '',
                IdentityNumber: p.IdentityNumber || '-',
                Department: p.Department || 'Belirtilmedi',
                VisitDateDisplay: formatD(v.VisitDate),
                CreatedAt: formatD(v.CreatedAt)
            };
        });
        res.json(formatted);
    } catch (err) {
        res.status(500).json({ error: "Revir ziyaretleri alınamadı." });
    }
};

exports.createInfirmaryVisit = async (req, res) => {
    const data = req.body;
    try {
        const maxDoc = await InfirmaryVisit.findOne().sort({ _id: -1 });
        const newId = maxDoc ? maxDoc._id + 1 : 1;
        const newVis = new InfirmaryVisit({ _id: newId, ...data });
        await newVis.save();
        res.status(201).json({ message: "Ziyaret eklendi." });
    } catch (err) {
        res.status(500).json({ error: "Ziyaret eklenemedi." });
    }
};

exports.updateInfirmaryVisit = async (req, res) => {
    try {
        await InfirmaryVisit.findByIdAndUpdate(req.params.id, req.body);
        res.json({ message: "Güncellendi." });
    } catch (err) {
        res.status(500).json({ error: "Güncellenemedi." });
    }
};

exports.deleteInfirmaryVisit = async (req, res) => {
    try {
        await InfirmaryVisit.findByIdAndDelete(req.params.id);
        res.json({ message: "Silindi." });
    } catch (err) {
        res.status(500).json({ error: "Silinemedi." });
    }
};
