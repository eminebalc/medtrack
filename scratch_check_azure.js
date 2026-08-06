const sql = require('mssql');
async function test() {
    try {
        const pool = await sql.connect('Server=medtrack.database.windows.net;Database=medtrack-sql;User Id=medtrackadm;Password=Dbmed2026;Encrypt=true;TrustServerCertificate=true');
        const res = await pool.request().query('SELECT COUNT(*) as count FROM med.Patients');
        console.log('Total in DB:', res.recordset[0].count);
        
        // Also check if any limit was applied somewhere? Let's check how many rows are returned if we query normally:
        const allRes = await pool.request().query('SELECT * FROM med.Patients');
        console.log('Returned rows:', allRes.recordset.length);
        process.exit();
    } catch(e) {
        console.log('Error:', e);
        process.exit(1);
    }
}
test();
