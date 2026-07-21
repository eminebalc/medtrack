const sql = require('mssql');
const env = require('./env');

const dbConfig = {
    user: env.db.user,
    password: env.db.password,
    server: env.db.server,
    database: env.db.database,
    options: {
        encrypt: true,
        trustServerCertificate: true,
    },
    connectionTimeout: 30000,
};

let poolPromise = null;

function getPool() {
    if (!poolPromise) {
        poolPromise = new sql.ConnectionPool(dbConfig)
            .connect()
            .then((pool) => {
                console.log('⚡ [medtrack] Azure SQL Veritabanı bağlantısı başarıyla kuruldu!');
                return pool;
            })
            .catch((err) => {
                console.error('❌ Veritabanı bağlantı hatası:', err.message);
                return null;
            });
    }

    return poolPromise;
}

module.exports = { getPool, sql };
