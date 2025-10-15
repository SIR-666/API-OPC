const express = require('express');
const sql = require('mssql');
const cors = require('cors');  // Import the cors package

// MSSQL Database configuration
const dbConfig = {
    user: 'SIR',           // Your MSSQL username
    password: '@Greenfields01', // Your MSSQL password
    server: '10.24.7.110',    // Your MSSQL server IP
    database: 'OPC_DATA', // Replace with your database name
    options: {
        encrypt: false,         // Depending on your setup
        enableArithAbort: true,
    }
};

// Create an Express application
const app = express();
app.use(express.json({ limit: '200mb' })); // Atur limit payload
// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Connect to MSSQL
sql.connect(dbConfig).then(pool => {
    console.log('Connected to MSSQL');

    // API route to get transition counts and time differences
    app.get('/api/transitions', async (req, res) => {
        try {
            const result = await pool.request().query(`EXEC GetMachineTagTransitions;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/transitionsAll/:MachineType/:month', async (req, res) => {
        const machinetype = req.params.MachineType; // Get MachineType from URL parameters
        const month = req.params.month; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC AllGetMachineTagTransitions @MachineType, @month;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('MachineType', sql.NVarChar, machinetype) // Use machinetype here
                .input('month', sql.Int, month) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/geterrorAll/:MachineType', async (req, res) => {
        const machinetype = req.params.MachineType; // This will now correctly get the MachineType from the URL parameters
        // No need for data as you're already getting machinetype from req.params
        const query = `EXEC GetMachineTagLogHistory @MachineType;`;
        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('MachineType', sql.NVarChar, machinetype) // Use machinetype here
                .query(query); // Execute the query here
            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/transitions-fillingb', async (req, res) => {
        try {
            const result = await pool.request().query(`EXEC GetTransitionData_FillingB;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });


    app.get('/api/realtime-latest-error', async (req, res) => {
        try {
            const result = await pool.request().query(`EXEC GetLatestErrorMachine;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/Allerror/:MachineType', async (req, res) => {
        const machinetype = req.params.MachineType; // This will now correctly get the MachineType from the URL parameters
        // No need for data as you're already getting machinetype from req.params
        const query = `EXEC GetAllLatestErrorMachine @MachineType;`;
        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('MachineType', sql.NVarChar, machinetype) // Use machinetype here
                .query(query); // Execute the query here
            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });


    app.get('/api/error', async (req, res) => {
        try {
            const result = await pool.request().query(`EXEC GetLatestErrorMachines;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wateryogurt', async (req, res) => {
        const area = req.query.area; // Mengambil area dari query string

        if (!area) {
            return res.status(400).send('Area parameter is required');
        }

        try {
            const result = await pool.request()
                .input('Area', area) // Menambahkan parameter input untuk area
                .query('SELECT * FROM WaterYogurt WHERE Area = @Area');

            // Mengirimkan hasil query sebagai JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    //------------------fuel--------------------------------------------
    app.get('/api/fuel', async (req, res) => {
        const area = req.query.area; // Mengambil area dari query string

        if (!area) {
            return res.status(400).send('Area parameter is required');
        }

        try {
            const result = await pool.request()
                .input('Area', area) // Menambahkan parameter input untuk area
                .query('SELECT * FROM MonthlyFuel WHERE Area = @Area');

            // Mengirimkan hasil query sebagai JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/fuel/weekly', async (req, res) => {
        const area = req.query.area; // Mengambil area dari query string

        if (!area) {
            return res.status(400).send('Area parameter is required');
        }

        try {
            const result = await pool.request()
                .input('Area', area) // Menambahkan parameter input untuk area
                .query('SELECT * FROM WeeklyEnviro WHERE AREA = @Area ORDER BY WEEKnumber');

            // Mengirimkan hasil query sebagai JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/electric', async (req, res) => {
        const area = req.query.area; // Mengambil area dari query string

        if (!area) {
            return res.status(400).send('Area parameter is required');
        }

        try {
            const result = await pool.request()
                .input('Area', area) // Menambahkan parameter input untuk area
                .query('SELECT * FROM Electric_Usage WHERE Area = @Area');

            // Mengirimkan hasil query sebagai JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/electric/weekly', async (req, res) => {
        const area = req.query.area; // Mengambil area dari query string

        if (!area) {
            return res.status(400).send('Area parameter is required');
        }

        try {
            const result = await pool.request()
                .input('Area', area) // Menambahkan parameter input untuk area
                .query('SELECT * FROM WeeklyEnviro WHERE Area = @Area ORDER BY WEEKnumber');

            // Mengirimkan hasil query sebagai JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/summarywater', async (req, res) => {
        try {
            const result = await pool.request().query(`SELECT *
                        FROM WaterYogurt
                        WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                        AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                        ;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/summaryfuel', async (req, res) => {
        try {
            const result = await pool.request().query(`SELECT *
                FROM MonthlyFuel
                WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                ;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/summaryfuel/weekly/:weekNumber', async (req, res) => {
        try {
            const { weekNumber } = req.params;
            const result = await pool.request().query(`
                  SELECT WEEK, BUDGET, REALISASI, USAGE, AREA
                  FROM WeeklyEnviro
                  WHERE (AREA LIKE 'Pertadex%' OR AREA LIKE 'HSD%' OR AREA LIKE 'Pertadex%' OR AREA LIKE 'Biomasa%' OR AREA LIKE 'Steam All Production%')
                  AND WEEKnumber = ${weekNumber};
              `);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/summaryelectric/weekly/:weekNumber', async (req, res) => {
        try {
            const { weekNumber } = req.params;
            const result = await pool.request().query(`
                  SELECT WEEK, BUDGET, REALISASI, USAGE, AREA
                  FROM WeeklyEnviro
                  WHERE AREA LIKE 'Electric%'
                  AND WEEKnumber = ${weekNumber};
              `);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/summarywater/weekly/:weekNumber', async (req, res) => {
        try {
            const { weekNumber } = req.params;
            const result = await pool.request().query(`
                  SELECT WEEK, BUDGET, REALISASI, USAGE, AREA
                  FROM WeeklyEnviro
                  WHERE AREA LIKE 'water%'
                  AND WEEKnumber = ${weekNumber};
              `);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });


    // app.get('/api/summarywater/weekly', async (req, res) => {
    //     try {
    //         const result = await pool.request().query(`SELECT WEEK, BUDGET, REALISASI, USAGE, AREA
    //         FROM WeeklyEnviro
    //         WHERE AREA LIKE 'water%'
    //         AND WEEK = (SELECT MAX(WEEK) FROM WeeklyEnviro WHERE AREA LIKE 'water%');
    // `);

    // // Send the query result as JSON
    // res.json(result.recordset);
    //     } catch (error) {
    //         console.error('SQL error', error);
    //         res.status(500).send('Internal Server Error');
    //     }
    // });



    app.get('/api/summaryelectric', async (req, res) => {
        try {
            const result = await pool.request().query(`SELECT *
                FROM Electric_Usage
                WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                ;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });



    app.get('/api/errorhistory', async (req, res) => {
        try {
            const result = await pool.request().query(`exec GetLogHistory;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    const sql = require('mssql');

    app.put('/api/error/:Machine_Tag', async (req, res) => {
        const machineTag = req.params.Machine_Tag;
        const data = req.body;

        // SQL query to update the record
        const queryUpdate = `EXEC UpdateHystorical_Error @Machine_Tag, @Status, @Keterangan;`;

        try {
            // Create a new request and execute the query
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Status', sql.NVarChar, data.Status)
                .input('Machine_Tag', sql.NVarChar, machineTag)
                .input('Keterangan', sql.NVarChar, data.Keterangan)
                .query(queryUpdate);

            // Check if any rows were updated
            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ message: 'Tidak ada data yang ditemukan atau diupdate!' });
            }

            // If update is successful
            res.status(200).json({ success: true, message: 'Berhasil update data!' });
        } catch (err) {
            return res.status(500).json({ message: 'Ada kesalahan', error: err });
        }
    });

    //---------------------------------Working Order----------------------------------------------------
    app.get('/api/wo/sum-all', async (req, res) => {
        try {
            const result = await pool.request().query(`SELECT 
            COUNT(CASE WHEN Status = 'OPEN' THEN 1 END) AS qty_Open,
            COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Open_pv,
            COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Open_cr,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 THEN 1 END) AS qty_Closed_Ontime,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Ontime_pv,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Ontime_cr,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 THEN 1 END) AS qty_Closed_Overdue,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Overdue_pv,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Overdue_cr
            FROM WorkingOrder;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/sum-all-monthly/:InputMonth/:InputYear', async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        const query = `SELECT 
            COUNT(CASE WHEN Status = 'OPEN' THEN 1 END) AS qty_Open,
            COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Open_pv,
            COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Open_cr,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 THEN 1 END) AS qty_Closed_Ontime,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Ontime_pv,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Ontime_cr,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 THEN 1 END) AS qty_Closed_Overdue,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Overdue_pv,
            COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Overdue_cr
            FROM WorkingOrder WHERE
            MONTH([Basic fin  date]) = @InputMonth
            AND YEAR([Basic fin  date]) = @InputYear;`;
        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputMonth', sql.NVarChar, InputMonth) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/sum-all-week/:InputWeek/:InputYear', async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        const query = `SELECT 
        COUNT(CASE WHEN Status = 'OPEN' THEN 1 END) AS qty_Open,
        COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Open_pv,
        COUNT(CASE WHEN Status = 'OPEN' AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Open_cr,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 THEN 1 END) AS qty_Closed_Ontime,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Ontime_pv,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi <= 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Ontime_cr,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 THEN 1 END) AS qty_Closed_Overdue,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Preventive' THEN 1 END) AS qty_Closed_Overdue_pv,
        COUNT(CASE WHEN Status = 'CLOSED' AND Confirmasi > 0 AND MTC_Type = 'Corrective' THEN 1 END) AS qty_Closed_Overdue_cr
        FROM 
        WorkingOrder
        WHERE 
        DATEPART(WEEK, [Basic fin  date]) = @InputWeek
        AND YEAR([Basic fin  date]) = @InputYear;`;
        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputWeek', sql.NVarChar, InputWeek) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });


    app.get('/api/wo/get-all-wo', async (req, res) => {
        try {
            const result = await pool.request().query(`exec GetWorkCtrStatusCounts;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-all-wo-monthly/:InputMonth/:InputYear', async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrCtrStatusCountsMonthly @InputMonth, @InputYear;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputMonth', sql.NVarChar, InputMonth) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });


    app.get('/api/wo/get-all-wo-weekly/:InputWeek/:InputYear', async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkCtrStatusCounts_Weekly @InputWeek, @InputYear;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputWeek', sql.NVarChar, InputWeek) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });



    app.get('/api/wo/get-all-wo-allarea-weekly/:InputWeek/:InputYear', async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrdersSummary_AllArea_Weekly @InputWeek, @InputYear;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputWeek', sql.NVarChar, InputWeek) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-all-wo-allarea/:InputMonth/:InputYear', async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrdersSummary_AllArea_Monthly @InputMonth, @InputYear;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputMonth', sql.NVarChar, InputMonth) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-all-woconfirmed-allarea/:InputMonth/:InputYear', async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetConfrimedWO @InputMonth, @InputYear;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('InputMonth', sql.NVarChar, InputMonth) // Use machinetype here
                .input('InputYear', sql.Int, InputYear) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-all-wo-allarea', async (req, res) => {
        try {
            const result = await pool.request().query(`exec GetWorkOrdersSummary_AllArea;`);

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-open-wo-specific/:Area/:InputWeek', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const InputWeek = req.params.InputWeek; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetOpenList @Area, @InputWeek;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                .input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-open-wo-all/:Area', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const InputWeek = req.params.InputWeek; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkingOrdersAll @Area;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/update-open-wo-all/:MTCPlan/:Datetime/:Status', async (req, res) => {
        const MTCPlan = req.params.MTCPlan; // Get MachineType from URL parameters
        const Datetime = req.params.Datetime; // Get month from URL parameters
        const Status = req.params.Status; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `UPDATE WorkingOrder SET Confirmation = @Status, [Basic fin  date] = @Datetime WHERE [Order] = @MTCPlan;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('MTCPlan', sql.NVarChar, MTCPlan) // Use machinetype here
                .input('Datetime', sql.NVarChar, Datetime) // Pass month as an input
                .input('Status', sql.NVarChar, Status) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/close-open-wo-all/:MTCPlan/:Status', async (req, res) => {
        const MTCPlan = req.params.MTCPlan; // Get MachineType from URL parameters
        //const Datetime = req.params.Datetime; // Get month from URL parameters
        const Status = req.params.Status; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `UPDATE WorkingOrder SET Status = @Status, [Actual Finish] = GETDATE() WHERE [Order] = @MTCPlan;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('MTCPlan', sql.NVarChar, MTCPlan) // Use machinetype here
                //.input('Datetime', sql.NVarChar, Datetime) // Pass month as an input
                .input('Status', sql.NVarChar, Status) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-tech-all/:Area', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const InputWeek = req.params.InputWeek; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetTeknisiName @Area;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });
    function convertSerialToDate(serial) {
        const excelEpoch = new Date('1899-12-30'); // Basis Excel untuk serial date
        const resultDate = new Date(excelEpoch.setDate(excelEpoch.getDate() + serial));
        return resultDate;
    }

    app.post('/api/upload/wo', async (req, res) => {
        try {
            const pool = await sql.connect(dbConfig);
            const transaction = new sql.Transaction(pool);

            await transaction.begin();

            for (const row of req.body) {
                // Buat request baru di setiap iterasi untuk mencegah duplikasi parameter
                const request = new sql.Request(transaction);
                const basicFinDate = row['Basic fin. date'] ? convertSerialToDate(row['Basic fin. date']) : null;
                await request.input('Maintenance_', sql.VarChar(50), row.MaintenancePlan)
                    .input('CostCenter', sql.VarChar(50), row['Cost Center'])
                    .input('SystemStatus', sql.VarChar(50), row['System status'])
                    .input('UserStatus', sql.VarChar(50), row['User status'])
                    .input('BasicFinDate', sql.DateTime, basicFinDate)
                    // .input('BasicFinDate', sql.DateTime, row['Basic fin. date'] ? new Date(row['Basic fin. date']) : null)
                    .input('ActualFinish', sql.DateTime, row['Actual Finish'] ? new Date(row['Actual Finish']) : null)
                    .input('Order', sql.VarChar(50), row.Order)
                    .input('Description', sql.VarChar(50), row.Description)
                    .input('OrderType', sql.VarChar(50), row['Order Type'])
                    .input('MainWorkCtr', sql.VarChar(50), row['Main WorkCtr'])
                    .input('Confirmasi', sql.Int, row.Confirmasi ? parseInt(row.Confirmasi) : 0)
                    .input('MTCType', sql.VarChar(50), row.MTC_Type)
                    .input('Status', sql.VarChar(50), row.Status)
                    .input('Confirmation', sql.VarChar(50), row.Confirmation)
                    .query(`
                    INSERT INTO WorkingOrder 
                    (MaintenancePlan, [Cost Center], [System status], [User status], 
                    [Basic fin  date], [Actual Finish], [Order], [Description], 
                    [Order Type], [Main WorkCtr], Confirmasi, MTC_Type, Status, Confirmation)
                    VALUES 
                    (@Maintenance_, @CostCenter, @SystemStatus, @UserStatus, 
                    @BasicFinDate, @ActualFinish, @Order, @Description, 
                    @OrderType, @MainWorkCtr, @Confirmasi, @MTCType, @Status, @Confirmation)
                `);
            }
            console.log('------------DATAOK---------------');
            await transaction.commit();
            res.status(200).send('Data inserted successfully.');
        } catch (error) {
            console.error('Database Error:', error);
            res.status(500).send('Error uploading data: ' + error.message);
        } finally {
            sql.close();
        }
    });



    app.post('/api/perform/tech-all', async (req, res) => {
        const { // Destructure the fields from the request body
            Nama, Area, startUp, stopShutdown, cilt, troubleshoot, changeover, breakdownCases,
            breakdownCasesSolve, totalMinuteBreakdown, breakdownMoreThan60, breakdownBetween30And60, breakdownLessThan30, preventiveCost, correctiveCost, improvement,
            speed, teamwork, agility, respect, Week
        } = req.body;

        try {
            // Connect to the database
            let pool = await sql.connect(dbConfig);

            // Call the stored procedure
            await pool.request()
                .input('Nama', sql.VarChar(100), Nama)
                .input('Area', sql.VarChar(100), Area)
                .input('StartUp', sql.Float, startUp)
                .input('Stop', sql.Float, stopShutdown)
                .input('CILT', sql.Float, cilt)
                .input('Trouble', sql.Float, troubleshoot)
                .input('ChangeO', sql.Float, changeover)
                .input('qty', sql.Int, breakdownCases)
                .input('Solves', sql.Int, breakdownCasesSolve)
                .input('t_Breakdown', sql.Int, totalMinuteBreakdown)
                .input('lbh60', sql.Int, breakdownMoreThan60)
                .input('lbh30', sql.Int, breakdownBetween30And60)
                .input('krg30', sql.Int, breakdownLessThan30)
                .input('PM', sql.Int, preventiveCost)
                .input('CM', sql.Int, correctiveCost)
                .input('Improve', sql.Int, improvement)
                .input('Speed', sql.Int, speed)
                .input('TeamW', sql.Int, teamwork)
                .input('Agil', sql.Int, agility)
                .input('Resp', sql.Int, respect)
                .input('Week', sql.VarChar(20), Week)
                .execute('InsertScore'); // Call your stored procedure

            res.status(200).json({ message: 'Score inserted successfully!' });
        } catch (err) {
            console.error('SQL error', err);
            res.status(500).json({ error: err.message });
        } finally {
            // Close the connection
            await sql.close();
        }
    });

    app.get('/api/wo/get-tech-knowledge/:Area/:Teknisi/:Week', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT * FROM WeeklyScore_Knowledge WHERE Nama = @Teknisi AND Area = @Area AND [Week] = @Week;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
                .input('Week', sql.NVarChar, Week) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-tech-skills/:Area/:Teknisi/:Week', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT * FROM WeeklyScore_Skills WHERE Nama = @Teknisi AND Area = @Area AND [Week] = @Week;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
                .input('Week', sql.NVarChar, Week) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-tech-cost/:Area/:Teknisi/:Week', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT * FROM WeeklyScore_Cost WHERE Technician = @Teknisi AND Area = @Area AND [Week] = @Week;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
                .input('Week', sql.NVarChar, Week) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });

    app.get('/api/wo/get-tech-start/:Area/:Teknisi/:Week', async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT AVG(row_avg) AS overall_average
FROM (
    SELECT 
        (Speed + Teamwork + Agility + Respect) / 4.0 AS row_avg
    FROM 
        WeeklyScore_STAR
    WHERE 
        Technician = @Teknisi AND Area = @Area AND [Week] = @Week
) AS row_averages;`;

        try {
            const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
            const result = await pool.request()
                .input('Area', sql.NVarChar, Area) // Use machinetype here
                .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
                .input('Week', sql.NVarChar, Week) // Use machinetype here
                //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
                .query(query); // Execute the query here

            // Send the query result as JSON
            res.json(result.recordset);
        } catch (error) {
            console.error('SQL error', error);
            res.status(500).send('Internal Server Error');
        }
    });



}).catch(err => {
    console.error('Database connection failed', err);
});

// Start the Express server
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
