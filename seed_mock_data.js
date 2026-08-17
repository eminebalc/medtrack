require('dotenv').config();
const mongoose = require('mongoose');
const { Patient, Examination, LabResult, InfirmaryVisit, Notification } = require('./src/models');

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB.");

        const patients = await Patient.find().limit(5);
        if (patients.length === 0) {
            console.log("No patients found, cannot seed.");
            process.exit(0);
        }

        const examinations = await Examination.find().limit(3);

        // --- Seed LabResults ---
        if (examinations.length > 0) {
            await LabResult.deleteMany({});
            const labResultsToInsert = examinations.map((exam, i) => ({
                _id: i + 1,
                ExaminationID: exam._id,
                TestName: i % 2 === 0 ? 'Hemogram (Kan Sayımı)' : 'Akciğer Grafisi',
                ResultValue: i % 2 === 0 ? 'WBC: 8.5, RBC: 4.8, HGB: 14.2 (Normal)' : 'Temiz, patolojik bulgu yok',
                TestDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
            }));
            await LabResult.insertMany(labResultsToInsert);
            console.log(`Seeded ${labResultsToInsert.length} LabResults.`);
        } else {
            console.log("No examinations found, skipping LabResults seed.");
        }

        // --- Seed InfirmaryVisits ---
        await InfirmaryVisit.deleteMany({});
        const visitsToInsert = patients.map((p, i) => ({
            _id: i + 1,
            PatientID: p._id,
            EmployeeName: `${p.FirstName} ${p.LastName}`,
            Department: p.Department || 'Belirtilmedi',
            Complaint: i % 2 === 0 ? 'Baş ağrısı ve hafif ateş' : 'İş yerinde ufak kesik',
            ActionTaken: i % 2 === 0 ? 'Ateş düşürücü verildi ve istirahat önerildi' : 'Yara temizlendi ve pansuman yapıldı',
            MedicineGiven: i % 2 === 0 ? 'Parol 500mg' : 'Baticon, Bant',
            VisitTime: '14:30',
            VisitDate: new Date(Date.now() - (i + 1) * 12 * 60 * 60 * 1000),
            Status: 'Tamamlandı'
        }));
        await InfirmaryVisit.insertMany(visitsToInsert);
        console.log(`Seeded ${visitsToInsert.length} InfirmaryVisits.`);

        // --- Seed Notifications ---
        await Notification.deleteMany({});
        const notifsToInsert = patients.slice(0, 3).map((p, i) => ({
            _id: i + 1,
            PatientId: p._id,
            Message: i === 0 ? 'Yıllık periyodik muayene tarihiniz yaklaşıyor.' : (i === 1 ? 'İş sağlığı ve güvenliği eğitimine katılımınız beklenmektedir.' : 'Tetkik sonuçlarınız onaylanmıştır.'),
            IsRead: i % 2 === 0,
            CreatedDate: new Date(Date.now() - i * 5 * 60 * 60 * 1000)
        }));
        await Notification.insertMany(notifsToInsert);
        console.log(`Seeded ${notifsToInsert.length} Notifications.`);

        console.log("Seeding complete.");
        process.exit(0);

    } catch (err) {
        console.error("Error seeding:", err);
        process.exit(1);
    }
}

seedData();
