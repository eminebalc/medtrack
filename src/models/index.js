const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// We use _id: Number to preserve Azure SQL IDs during migration to keep relationships intact

const CompanySchema = new Schema({
    _id: Number, // CompanyID
    CompanyName: { type: String, required: true },
    TaxNumber: String,
    HazardClass: String,
    Address: String,
    Phone: String,
    IsActive: { type: Boolean, default: true },
    CreatedDate: { type: Date, default: Date.now }
}, { _id: false }); // Disable auto _id since we explicitly define it

const DepartmentSchema = new Schema({
    _id: Number, // DepartmentID
    CompanyID: { type: Number, ref: 'Company' },
    DepartmentName: { type: String, required: true },
    IsActive: { type: Boolean, default: true }
}, { _id: false });

const UserSchema = new Schema({
    _id: Number, // UserId
    Username: { type: String, required: true },
    PasswordHash: { type: String, required: false }, // Davet esnasında boş olabilir
    FirstName: { type: String, required: true },
    LastName: { type: String, required: true },
    Role: { type: String, enum: ['SYSTEM_ADMIN', 'DOCTOR_ADMIN', 'HEALTH_STAFF'], default: 'HEALTH_STAFF' },
    Status: { type: String, enum: ['PENDING_INVITE', 'ACTIVE', 'PASSIVE'], default: 'ACTIVE' },
    Title: String,
    SicilNo: String,
    Email: String,
    Phone: String,
    IsActive: { type: Boolean, default: true }, // Keeping for backwards compatibility
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const InviteSchema = new Schema({
    _id: Number, // InviteId
    UserId: { type: Number, ref: 'User', required: true },
    Token: { type: String, required: true },
    ExpiresAt: { type: Date, required: true },
    IsUsed: { type: Boolean, default: false },
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const PatientSchema = new Schema({
    _id: Number, // PatientId
    DepartmentID: { type: Number, ref: 'Department' },
    IdentityNumber: { type: String, required: true },
    FirstName: { type: String, required: true },
    LastName: { type: String, required: true },
    BirthDate: Date,
    Gender: String,
    BloodType: String,
    JobTitle: String,
    HazardClass: String,
    StartDate: Date,
    Phone: String,
    Email: String,
    Address: String,
    Department: String, // Keeping denormalized field if used
    IsActive: { type: Boolean, default: true },
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const ExaminationSchema = new Schema({
    _id: Number, // ExaminationId
    PatientId: { type: Number, ref: 'Patient', required: true },
    DoctorUserId: { type: Number, ref: 'User' },
    ExaminationType: String,
    ExaminationDate: { type: Date, default: Date.now },
    NextExaminationDate: Date,
    Height: Number,
    Weight: Number,
    BMI: Number,
    SystolicBP: Number,
    DiastolicBP: Number,
    Pulse: Number,
    ResultStatus: String,
    WorkRestrictions: String,
    FitnessStatus: String,
    VisionLeft: String,
    VisionRight: String,
    ColorBlindness: { type: Boolean, default: false },
    ChestXRayStatus: String,
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const MedicalHistorySchema = new Schema({
    _id: Number, // HistoryId
    PatientId: { type: Number, ref: 'Patient', required: true },
    HasDiabetes: { type: Boolean, default: false },
    HasHypertension: { type: Boolean, default: false },
    HasCardiovascular: { type: Boolean, default: false },
    HasAsthmaCOPD: { type: Boolean, default: false },
    HasKidneyDisease: { type: Boolean, default: false },
    HasEpilepsy: { type: Boolean, default: false },
    HasMusculoskeletal: { type: Boolean, default: false },
    HasPsychiatric: { type: Boolean, default: false },
    HasDisability: { type: Boolean, default: false },
    IsPregnant: { type: Boolean, default: false },
    SmokerStatus: String,
    AlcoholStatus: String,
    Allergies: String,
    RegularMedications: String,
    DisabilityNotes: String,
    PastSurgeries: String,
    PreviousJobsHazard: String,
    VaccinationHistory: String,
    FamilyHistory: String,
    PregnancyNotes: String,
    UpdatedAt: { type: Date, default: Date.now }
}, { _id: false });

const VaccinationSchema = new Schema({
    _id: Number, // VaccinationId
    PatientId: { type: Number, ref: 'Patient', required: true },
    VaccineName: { type: String, required: true },
    DoseNumber: Number,
    AdministeredDate: Date,
    NextDoseDate: Date,
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const MedicineSchema = new Schema({
    _id: Number, // MedicineID
    MedicineName: { type: String, required: true },
    Barcode: String
}, { _id: false });

const WorkAccidentSchema = new Schema({
    _id: Number, // AccidentID
    PatientID: { type: Number, ref: 'Patient' },
    EmployeeName: String,
    Department: { type: String, default: 'Belirtilmedi' },
    AccidentDate: { type: Date, default: Date.now },
    AccidentTime: String,
    AccidentType: String,
    InjuryBodyPart: { type: String, default: 'Belirtilmedi' },
    LostWorkDays: { type: Number, default: 0 },
    Status: { type: String, default: 'İncelemede' },
    SgkStatus: { type: String, default: 'SGK Bildirildi' },
    Description: String,
    CreatedAt: { type: Date, default: Date.now }
}, { _id: false });

const OccupationalDiseaseSchema = new Schema({
    _id: Number, // DiseaseId
    PatientId: { type: Number, ref: 'Patient', required: true },
    DiseaseName: { type: String, required: true },
    DiagnosisDate: Date
}, { _id: false });

const PatientDocumentSchema = new Schema({
    _id: Number, // DocumentId
    PatientId: { type: Number, ref: 'Patient', required: true },
    ExaminationId: { type: Number, ref: 'Examination' },
    DocumentName: { type: String, required: true },
    DocumentType: String,
    FilePath: String,
    UploadedDate: { type: Date, default: Date.now }
}, { _id: false });

const LabResultSchema = new Schema({
    _id: Number, // LabResultID
    ExaminationID: { type: Number, ref: 'Examination', required: true },
    TestName: { type: String, required: true },
    ResultValue: String,
    AttachmentPath: String,
    TestDate: { type: Date, default: Date.now }
}, { _id: false });

const ReferralSchema = new Schema({
    _id: Number, // ReferralID
    PatientID: { type: Number, ref: 'Patient', required: true },
    ExaminationID: { type: Number, ref: 'Examination' },
    DoctorUserId: { type: Number, ref: 'User' },
    ReferredHospital: String,
    DepartmentSpecialty: String,
    Reason: String,
    UrgencyLevel: { type: String, default: 'Normal' },
    Status: { type: String, default: 'Aktif' },
    ReferralDate: { type: Date, default: Date.now },
    Notes: String,
    FeedbackDocumentStatus: { type: String, default: 'Evrak Bekleniyor' },
    HospitalDiagnosis: String,
    IsSickLeave: { type: Boolean, default: false },
    SickLeaveDays: { type: Number, default: 0 },
    WorkFitnessStatus: String,
    DocumentFileName: String,
    DocumentFilePath: String,
    FeedbackDate: Date
}, { _id: false });

const NotificationSchema = new Schema({
    _id: Number, // NotificationId
    PatientId: { type: Number, ref: 'Patient', required: true },
    Message: { type: String, required: true },
    IsRead: { type: Boolean, default: false },
    CreatedDate: { type: Date, default: Date.now }
}, { _id: false });

const MedicalSupplySchema = new Schema({
    _id: Number,
    Barcode: String,
    SupplyName: String,
    Category: String,
    LotNumber: String,
    StockQuantity: Number,
    Unit: String,
    CriticalStockLevel: Number,
    ExpirationDate: Date,
    Notes: String
}, { _id: false });

const InfirmaryVisitSchema = new Schema({
    _id: Number,
    PatientID: { type: Number, ref: 'Patient' },
    EmployeeName: String,
    Department: String,
    Complaint: String,
    ActionTaken: String,
    MedicineGiven: String,
    VisitTime: String,
    VisitDate: { type: Date, default: Date.now },
    Status: String
}, { _id: false });

const addVirtualId = (schema, idName) => {
    schema.set('toJSON', {
        virtuals: true,
        transform: function (doc, ret) {
            ret[idName] = ret._id;
            return ret;
        }
    });
};

addVirtualId(CompanySchema, 'CompanyID');
addVirtualId(DepartmentSchema, 'DepartmentID');
addVirtualId(UserSchema, 'UserId');
addVirtualId(InviteSchema, 'InviteId');
addVirtualId(PatientSchema, 'PatientId');
addVirtualId(ExaminationSchema, 'ExaminationId');
addVirtualId(MedicalHistorySchema, 'HistoryId');
addVirtualId(VaccinationSchema, 'VaccinationId');
addVirtualId(MedicineSchema, 'MedicineID');
addVirtualId(WorkAccidentSchema, 'AccidentID');
addVirtualId(OccupationalDiseaseSchema, 'DiseaseId');
addVirtualId(PatientDocumentSchema, 'DocumentId');
addVirtualId(LabResultSchema, 'LabResultID');
addVirtualId(ReferralSchema, 'ReferralID');
addVirtualId(NotificationSchema, 'NotificationId');
addVirtualId(MedicalSupplySchema, 'SupplyID');
addVirtualId(InfirmaryVisitSchema, 'VisitID');

module.exports = {
    Company: mongoose.models.Company || mongoose.model('Company', CompanySchema),
    Department: mongoose.models.Department || mongoose.model('Department', DepartmentSchema),
    User: mongoose.models.User || mongoose.model('User', UserSchema),
    Invite: mongoose.models.Invite || mongoose.model('Invite', InviteSchema),
    Patient: mongoose.models.Patient || mongoose.model('Patient', PatientSchema),
    Examination: mongoose.models.Examination || mongoose.model('Examination', ExaminationSchema),
    MedicalHistory: mongoose.models.MedicalHistory || mongoose.model('MedicalHistory', MedicalHistorySchema),
    Vaccination: mongoose.models.Vaccination || mongoose.model('Vaccination', VaccinationSchema),
    Medicine: mongoose.models.Medicine || mongoose.model('Medicine', MedicineSchema),
    WorkAccident: mongoose.models.WorkAccident || mongoose.model('WorkAccident', WorkAccidentSchema),
    OccupationalDisease: mongoose.models.OccupationalDisease || mongoose.model('OccupationalDisease', OccupationalDiseaseSchema),
    PatientDocument: mongoose.models.PatientDocument || mongoose.model('PatientDocument', PatientDocumentSchema),
    LabResult: mongoose.models.LabResult || mongoose.model('LabResult', LabResultSchema),
    Referral: mongoose.models.Referral || mongoose.model('Referral', ReferralSchema),
    Notification: mongoose.models.Notification || mongoose.model('Notification', NotificationSchema),
    MedicalSupply: mongoose.models.MedicalSupply || mongoose.model('MedicalSupply', MedicalSupplySchema),
    InfirmaryVisit: mongoose.models.InfirmaryVisit || mongoose.model('InfirmaryVisit', InfirmaryVisitSchema)
};
