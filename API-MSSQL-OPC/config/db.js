const sql = require('mssql');

// MSSQL Database configuration
const dbConfig = {
    user: 'SIR',
    password: '@Greenfields01',
    server: '10.24.7.110',
    database: 'OPC_DATA',
    options: {
        encrypt: false, 
        enableArithAbort: true,
    }
};

const connectDb = async () => {
    try {
        const pool = await sql.connect(dbConfig);
        console.log('Connected to MSSQL');
        return pool;
    } catch (err) {
        console.error('Database connection failed', err);
        throw err;
    }
};

module.exports = { connectDb, sql };
