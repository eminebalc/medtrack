require('dotenv').config();
const sql = require('mssql');
const mongoose = require('mongoose');
const models = require('./src/models');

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

async function migrateData() {
    let pool;
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected.");

        console.log("Connecting to Azure SQL...");
        pool = await sql.connect(dbConfig);
        console.log("Azure SQL connected.");

        // Migration Order (to handle relationships correctly, though MongoDB doesn't strictly enforce foreign keys on insert, it's good practice)
        const tables = [
            { name: 'Companies', model: models.Company, sqlQuery: 'SELECT * FROM med.Companies', mapId: row => row.CompanyID },
            { name: 'Departments', model: models.Department, sqlQuery: 'SELECT * FROM med.Departments', mapId: row => row.DepartmentID },
            { name: 'Users', model: models.User, sqlQuery: 'SELECT * FROM med.Users', mapId: row => row.UserId },
            { name: 'Patients', model: models.Patient, sqlQuery: 'SELECT * FROM med.Patients', mapId: row => row.PatientId },
            { name: 'Examinations', model: models.Examination, sqlQuery: 'SELECT * FROM med.Examinations', mapId: row => row.ExaminationId },
            { name: 'MedicalHistory', model: models.MedicalHistory, sqlQuery: 'SELECT * FROM med.MedicalHistory', mapId: row => row.HistoryId },
            { name: 'Vaccinations', model: models.Vaccination, sqlQuery: 'SELECT * FROM med.Vaccinations', mapId: row => row.VaccinationId },
            { name: 'Medicines', model: models.Medicine, sqlQuery: 'SELECT * FROM med.Medicines', mapId: row => row.MedicineID },
            { name: 'WorkAccidents', model: models.WorkAccident, sqlQuery: 'SELECT * FROM med.WorkAccidents', mapId: row => row.AccidentID },
            { name: 'OccupationalDiseases', model: models.OccupationalDisease, sqlQuery: 'SELECT * FROM med.OccupationalDiseases', mapId: row => row.DiseaseId },
            { name: 'PatientDocuments', model: models.PatientDocument, sqlQuery: 'SELECT * FROM med.PatientDocuments', mapId: row => row.DocumentId },
            { name: 'LabResults', model: models.LabResult, sqlQuery: 'SELECT * FROM med.LabResults', mapId: row => row.LabResultID },
            { name: 'Referrals', model: models.Referral, sqlQuery: 'SELECT * FROM med.Referrals', mapId: row => row.ReferralID },
            { name: 'Notifications', model: models.Notification, sqlQuery: 'SELECT * FROM med.Notifications', mapId: row => row.NotificationId }
        ];

        for (const table of tables) {
            console.log(`\nMigrating table: ${table.name}...`);
            
            // Clear existing data in MongoDB for this collection to avoid duplicates
            await table.model.deleteMany({});
            console.log(`Cleared existing documents in ${table.name} collection.`);

            const result = await pool.request().query(table.sqlQuery);
            const rows = result.recordset;
            console.log(`Found ${rows.length} rows in SQL.`);

            if (rows.length > 0) {
                // Map rows to MongoDB documents
                const docs = rows.map(row => {
                    const doc = { ...row };
                    doc._id = table.mapId(row); // Set explicit _id
                    return doc;
                });

                await table.model.insertMany(docs);
                console.log(`Successfully inserted ${docs.length} documents into MongoDB.`);
            }
        }

        console.log("\nMigration completed successfully!");

    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        if (pool) {
            pool.close();
        }
        await mongoose.disconnect();
        process.exit(0);
    }
}

migrateData();
