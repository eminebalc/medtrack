const { sql, poolPromise } = require('./config/db');

async function test() {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT COUNT(*) as count FROM med.Patients");
        console.log("Total patients in DB: " + result.recordset[0].count);
    } catch(e) {
        console.log("Error: " + e.message);
    }
    process.exit();
}

test();
