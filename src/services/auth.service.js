const { getPool, sql } = require('../config/database');
const { hashPassword, verifyPassword } = require('../utils/password');

class DatabaseUnavailableError extends Error {
    constructor() {
        super('DATABASE_UNAVAILABLE');
        this.statusCode = 503;
    }
}

class EmailAlreadyExistsError extends Error {
    constructor() {
        super('EMAIL_ALREADY_EXISTS');
        this.statusCode = 409;
    }
}

async function authenticateUser(email, password) {
    const pool = await getPool();

    if (!pool) {
        throw new DatabaseUnavailableError();
    }

    const result = await pool
        .request()
        .input('eposta_input', sql.NVarChar, email)
        .query('SELECT Sifre FROM Kullanicilar WHERE Eposta = @eposta_input');

    if (result.recordset.length === 0) {
        return false;
    }

    const storedPassword = result.recordset[0].Sifre;
    return verifyPassword(password, storedPassword);
}

async function registerUser({ fullName, email, password, role }) {
    const pool = await getPool();

    if (!pool) {
        throw new DatabaseUnavailableError();
    }

    const existingUser = await pool
        .request()
        .input('eposta_input', sql.NVarChar, email)
        .query('SELECT Eposta FROM Kullanicilar WHERE Eposta = @eposta_input');

    if (existingUser.recordset.length > 0) {
        throw new EmailAlreadyExistsError();
    }

    const hashedPassword = await hashPassword(password);

    await pool
        .request()
        .input('ad_soyad_input', sql.NVarChar, fullName)
        .input('eposta_input', sql.NVarChar, email)
        .input('sifre_input', sql.NVarChar, hashedPassword)
        .input('rol_input', sql.NVarChar, role)
        .query(`
            INSERT INTO Kullanicilar (AdSoyad, Eposta, Sifre, Rol, OlusturmaTarihi)
            VALUES (@ad_soyad_input, @eposta_input, @sifre_input, @rol_input, GETUTCDATE())
        `);

    return true;
}

module.exports = {
    authenticateUser,
    registerUser,
    DatabaseUnavailableError,
    EmailAlreadyExistsError,
};
