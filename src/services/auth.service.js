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

async function registerUser({ fullName, email, password, role, title, sicilNo }) {
    const pool = await getPool();

    if (!pool) {
        throw new DatabaseUnavailableError();
    }

    const existingUser = await pool
        .request()
        .input('eposta_input', sql.NVarChar, email)
        .query('SELECT UserId FROM med.Users WHERE Email = @eposta_input OR Username = @eposta_input');

    if (existingUser.recordset.length > 0) {
        throw new EmailAlreadyExistsError();
    }

    const hashedPassword = await hashPassword(password);
    const nameParts = (fullName || '').trim().split(' ');
    const firstName = nameParts.slice(0, -1).join(' ') || nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const username = email.split('@')[0];
    const userRole = role || title || 'İSG Uzmanı';
    const userTitle = title || role || 'İSG Uzmanı';

    await pool
        .request()
        .input('username', sql.NVarChar, username)
        .input('passwordHash', sql.NVarChar, hashedPassword)
        .input('firstName', sql.NVarChar, firstName)
        .input('lastName', sql.NVarChar, lastName)
        .input('role', sql.NVarChar, userRole)
        .input('title', sql.NVarChar, userTitle)
        .input('email', sql.NVarChar, email)
        .input('sicilNo', sql.NVarChar, sicilNo || null)
        .query(`
            INSERT INTO med.Users (Username, PasswordHash, FirstName, LastName, Role, Title, Email, SicilNo, IsActive, CreatedAt)
            VALUES (@username, @passwordHash, @firstName, @lastName, @role, @title, @email, @sicilNo, 1, GETDATE())
        `);

    return true;
}

module.exports = {
    authenticateUser,
    registerUser,
    DatabaseUnavailableError,
    EmailAlreadyExistsError,
};
