const express = require("express");
const sql = require("mssql");
const cors = require("cors"); // Import the cors package

// MSSQL Database configuration
const dbConfig = {
  user: "SIR", // Your MSSQL username
  password: "@Greenfields01", // Your MSSQL password
  server: "10.24.7.110", // Your MSSQL server IP
  database: "OPC_DATA", // Replace with your database name
  options: {
    encrypt: false, // Depending on your setup
    enableArithAbort: true,
  },
};

// Create an Express application
const app = express();
app.use(express.json({ limit: "200mb" })); // Atur limit payload
// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Connect to MSSQL
sql
  .connect(dbConfig)
  .then((pool) => {
    console.log("Connected to MSSQL");

    // API route to get transition counts and time differences
    app.get("/api/transitions", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`EXEC GetMachineTagTransitions;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/transitionsAll/:MachineType/:month", async (req, res) => {
      const machinetype = req.params.MachineType; // Get MachineType from URL parameters
      const month = req.params.month; // Get month from URL parameters

      // Adjusted query to include @month
      const query = `EXEC AllGetMachineTagTransitions @MachineType, @month;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("MachineType", sql.NVarChar, machinetype) // Use machinetype here
          .input("month", sql.Int, month) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/geterrorAll/:MachineType", async (req, res) => {
      const machinetype = req.params.MachineType; // This will now correctly get the MachineType from the URL parameters
      // No need for data as you're already getting machinetype from req.params
      const query = `EXEC GetMachineTagLogHistory @MachineType;`;
      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("MachineType", sql.NVarChar, machinetype) // Use machinetype here
          .query(query); // Execute the query here
        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/transitions-fillingb", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`EXEC GetTransitionData_FillingB;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/realtime-latest-error", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`EXEC GetLatestErrorMachine;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/Allerror/:MachineType", async (req, res) => {
      const machinetype = req.params.MachineType; // This will now correctly get the MachineType from the URL parameters
      // No need for data as you're already getting machinetype from req.params
      const query = `EXEC GetAllLatestErrorMachine @MachineType;`;
      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("MachineType", sql.NVarChar, machinetype) // Use machinetype here
          .query(query); // Execute the query here
        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/error", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`EXEC GetLatestErrorMachines;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/wateryogurt", async (req, res) => {
      const area = req.query.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      try {
        const result = await pool
          .request()
          .input("Area", area) // Menambahkan parameter input untuk area
          .query("SELECT * FROM WaterYogurt WHERE Area = @Area");

        // Mengirimkan hasil query sebagai JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    //------------------fuel--------------------------------------------
    app.get("/api/fuel", async (req, res) => {
      const area = req.query.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      try {
        const result = await pool
          .request()
          .input("Area", area) // Menambahkan parameter input untuk area
          .query("SELECT * FROM MonthlyFuel WHERE Area = @Area");

        // Mengirimkan hasil query sebagai JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/fuel/weekly", async (req, res) => {
      const area = req.query.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      try {
        const result = await pool
          .request()
          .input("Area", area) // Menambahkan parameter input untuk area
          .query(
            "SELECT * FROM WeeklyEnviro WHERE AREA = @Area ORDER BY WEEKnumber"
          );

        // Mengirimkan hasil query sebagai JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/electric", async (req, res) => {
      const area = req.query.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      try {
        const result = await pool
          .request()
          .input("Area", area) // Menambahkan parameter input untuk area
          .query("SELECT * FROM Electric_Usage WHERE Area = @Area");

        // Mengirimkan hasil query sebagai JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/electric/weekly", async (req, res) => {
      const area = req.query.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      try {
        const result = await pool
          .request()
          .input("Area", area) // Menambahkan parameter input untuk area
          .query(
            "SELECT * FROM WeeklyEnviro WHERE Area = @Area ORDER BY WEEKnumber"
          );

        // Mengirimkan hasil query sebagai JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/electric-summ/weekly/:week/:year", async (req, res) => {
      const week = req.params.week; // Mengambil area dari query string
      const year = req.params.year;
      if (!week) {
        return res.status(400).send("Week parameter is required");
      }
      
        try {
          const result = await pool
            .request()
            .input("Week", week) // Menambahkan parameter input untuk area
            .input("Year", year) 
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), CAST('1970-01-01' AS DATETIME))) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 1028 AND QuantityID = 129 THEN [Value] END) AS "NonCritical",
                      MAX(CASE WHEN SourceID = 1043 AND QuantityID = 129 THEN [Value] END) AS "LineA",
                      MAX(CASE WHEN SourceID = 7 AND QuantityID = 129 THEN [Value] END) AS "Filling",
                      MAX(CASE WHEN SourceID = 14 AND QuantityID = 129 THEN [Value] END) AS "Packing",
                      MAX(CASE WHEN SourceID = 10 AND QuantityID = 129 THEN [Value] END) AS "NonCriticalProcess",
                      MAX(CASE WHEN SourceID = 8 AND QuantityID = 129 THEN [Value] END) AS "LightingProcess",
                      MAX(CASE WHEN SourceID = 9 AND QuantityID = 129 THEN [Value] END) AS "CriticalProcess",
                      MAX(CASE WHEN SourceID = 1026 AND QuantityID = 129 THEN [Value] END) AS "Cheese",
                      MAX(CASE WHEN SourceID = 26 AND QuantityID = 129 THEN [Value] END) AS "Yogurt",
                      MAX(CASE WHEN SourceID = 1032 AND QuantityID = 129 THEN [Value] END) AS "Chiller"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE QuantityID = 129 AND SourceID IN (1028, 1043,7,14,10,8,9,1026,26,1032)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "NonCritical",
                      "LineA",
                      "Filling",
                       ("NonCritical" + "Filling" + "LineA") AS totalFilling,
                       "Packing",
                       ("NonCriticalProcess" + "LightingProcess" + "CriticalProcess") AS totalProcess,
                       "Cheese",
                       "Yogurt",
                       "Chiller",
                      YEAR(ConvertedTimestamp) AS Year,  
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."totalFilling" - LAG(f1."totalFilling") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalFilling,
                  	 f1."Packing" - LAG(f1."Packing") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalPacking,
                  	 f1."totalProcess" - LAG(f1."totalProcess") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalProcess,
                  	 f1."Cheese" - LAG(f1."Cheese") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalCheese,
                  	 f1."Yogurt" - LAG(f1."Yogurt") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalYogurt,
                     f1."Chiller" - LAG(f1."Chiller") OVER (ORDER BY f1.Year, f1.WeekNumber) AS totalChiller
						FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              WHERE Year = @Year AND WeekNumber=@Week
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      
    });

    app.get("/api/electric-pm/weekly/:area", async (req, res) => {
      const area = req.params.area; // Mengambil area dari query string

      if (!area) {
        return res.status(400).send("Area parameter is required");
      }

      if ((area === "Chiller")) {
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                SELECT 
                    DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), '1970-01-01')) AS ConvertedTimestamp,
                    MAX(CASE WHEN SourceID = 1032 AND QuantityID = 129 THEN [Value] END) AS "129"
                FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                WHERE (QuantityID = 129 AND SourceID = 1032)
                GROUP BY TimestampUTC
            ),
            FilteredData AS (
                SELECT 
                    ConvertedTimestamp AS Sunday_00AM,
                    "129",
                    YEAR(ConvertedTimestamp) AS Year,  -- Tambahkan kolom Year
                    DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                FROM ConvertedTimestamps
                WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                  AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                  AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                  AND DATEPART(SECOND, ConvertedTimestamp) = 0
            ),
            DifferenceData AS (
                SELECT 
                    f1.Year,  -- Tambahkan kolom Year di sini juga
                    f1.WeekNumber,
                    f1.Sunday_00AM,
                    f1."129",
                    f1."129" - LAG(f1."129") OVER (ORDER BY f1.Year, f1.WeekNumber) AS WeeklyDifference
                FROM FilteredData f1
            )
            SELECT * FROM DifferenceData
            WHERE (Year = '2025' OR Year = '2024')
            ORDER BY WeekNumber ASC
            OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }

      else if ((area === "Processing")) {
        // Process SourceID non critical 10, lighting 8, critical 9
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), '1970-01-01')) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 10 AND QuantityID = 129 THEN [Value] END) AS "NonCritical",
                      MAX(CASE WHEN SourceID = 8 AND QuantityID = 129 THEN [Value] END) AS "Lighting",
                      MAX(CASE WHEN SourceID = 9 AND QuantityID = 129 THEN [Value] END) AS "Critical"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE QuantityID = 129 AND SourceID IN (8, 9, 10)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "NonCritical",
                      "Lighting",
                      "Critical",
                      YEAR(ConvertedTimestamp) AS Year,  
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."NonCritical",
                      f1."Lighting",
                      f1."Critical",
                      f1."NonCritical" - LAG(f1."NonCritical") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_NonCritical,
                      f1."Lighting" - LAG(f1."Lighting") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_Lighting,
                      f1."Critical" - LAG(f1."Critical") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_Critical
                  FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              WHERE (Year = '2025' OR Year = '2024')
              ORDER BY WeekNumber ASC
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }

      else if ((area === "Packing")) {
        // Process SourceID non critical 10, lighting 8, critical 9
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), '1970-01-01')) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 14 AND QuantityID = 129 THEN [Value] END) AS "129"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE (QuantityID = 129 AND SourceID = 14)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "129",
                      YEAR(ConvertedTimestamp) AS Year,  -- Tambahkan kolom Year
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,  -- Tambahkan kolom Year di sini juga
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."129",
                      f1."129" - LAG(f1."129") OVER (ORDER BY f1.Year, f1.WeekNumber) AS WeeklyDifference
                  FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              where ( Year = '2025' OR Year = '2024')
              ORDER BY WeekNumber ASC
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }

      else if ((area === "Filling")) {
        // Process SourceID non critical 10, lighting 8, critical 9
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), CAST('1970-01-01' AS DATETIME))) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 1028 AND QuantityID = 129 THEN [Value] END) AS "NonCritical",
                      MAX(CASE WHEN SourceID = 1043 AND QuantityID = 129 THEN [Value] END) AS "LineA",
                      MAX(CASE WHEN SourceID = 7 AND QuantityID = 129 THEN [Value] END) AS "Filling"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE QuantityID = 129 AND SourceID IN (1028, 1043,7)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "NonCritical",
                      "LineA",
                      "Filling",
                      YEAR(ConvertedTimestamp) AS Year,  
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."NonCritical",
                      f1."LineA",
                      f1."Filling",
                      f1."NonCritical" - LAG(f1."NonCritical") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_NonCritical,
                      f1."LineA" - LAG(f1."LineA") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_LineA,
                      f1."Filling" - LAG(f1."Filling") OVER (ORDER BY f1.Year, f1.WeekNumber) AS Diff_Filling
                  FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              WHERE (Year = 2025 OR Year = 2024)
              ORDER BY WeekNumber ASC
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }

      else if ((area === "Cheese")) {
        // Process SourceID non critical 10, lighting 8, critical 9
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), '1970-01-01')) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 1026 AND QuantityID = 129 THEN [Value] END) AS "129"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE (QuantityID = 129 AND SourceID = 1026)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "129",
                      YEAR(ConvertedTimestamp) AS Year,  -- Tambahkan kolom Year
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,  -- Tambahkan kolom Year di sini juga
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."129",
                      f1."129" - LAG(f1."129") OVER (ORDER BY f1.Year, f1.WeekNumber) AS WeeklyDifference
                  FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              where (Year = '2025' OR Year = '2024')
              ORDER BY WeekNumber ASC
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }

      else if ((area === "Yogurt")) {
        // Process SourceID non critical 10, lighting 8, critical 9
        try {
          const result = await pool
            .request()
            .input("Area", area) // Menambahkan parameter input untuk area
            .query(
              `WITH ConvertedTimestamps AS (
                  SELECT 
                      DATEADD(HOUR, 7, DATEADD(SECOND, ION_Data.dbo.DateAsUnix(TimestampUTC), '1970-01-01')) AS ConvertedTimestamp,
                      MAX(CASE WHEN SourceID = 26 AND QuantityID = 129 THEN [Value] END) AS "129"
                  FROM ION_Data.dbo.DataLog2 WITH (NOLOCK)
                  WHERE (QuantityID = 129 AND SourceID = 26)
                  GROUP BY TimestampUTC
              ),
              FilteredData AS (
                  SELECT 
                      ConvertedTimestamp AS Sunday_00AM,
                      "129",
                      YEAR(ConvertedTimestamp) AS Year,  -- Tambahkan kolom Year
                      DATEDIFF(WEEK, '2024-01-01', ConvertedTimestamp) + 1 AS WeekNumber
                  FROM ConvertedTimestamps
                  WHERE DATEPART(WEEKDAY, ConvertedTimestamp) = 1  -- Hanya Hari Minggu
                    AND DATEPART(HOUR, ConvertedTimestamp) = 0     -- Hanya jam 00:00
                    AND DATEPART(MINUTE, ConvertedTimestamp) = 0
                    AND DATEPART(SECOND, ConvertedTimestamp) = 0
              ),
              DifferenceData AS (
                  SELECT 
                      f1.Year,  -- Tambahkan kolom Year di sini juga
                      f1.WeekNumber,
                      f1.Sunday_00AM,
                      f1."129",
                      f1."129" - LAG(f1."129") OVER (ORDER BY f1.Year, f1.WeekNumber) AS WeeklyDifference
                  FROM FilteredData f1
              )
              SELECT * FROM DifferenceData
              where (Year = '2025' OR Year = '2024')
              ORDER BY WeekNumber ASC
              OPTION (FAST 50);`
            );

          // Mengirimkan hasil query sebagai JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
      
    });

    app.get("/api/summarywater", async (req, res) => {
      try {
        const result = await pool.request().query(`SELECT *
                        FROM WaterYogurt
                        WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                        AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                        ;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/summaryfuel", async (req, res) => {
      try {
        const result = await pool.request().query(`SELECT *
                FROM MonthlyFuel
                WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                ;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/summaryfuel/weekly/:weekNumber", async (req, res) => {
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
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/summaryelectric/weekly/:weekNumber", async (req, res) => {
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
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/summarywater/weekly/:weekNumber", async (req, res) => {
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
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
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

    app.get("/api/summaryelectric", async (req, res) => {
      try {
        const result = await pool.request().query(`SELECT *
                FROM Electric_Usage
                WHERE DATEPART(YEAR, Month) = DATEPART(YEAR, DATEADD(MONTH, -1, GETDATE()))
                AND DATEPART(MONTH, Month) = DATEPART(MONTH, DATEADD(MONTH, -1, GETDATE()))
                ;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/errorhistory", async (req, res) => {
      try {
        const result = await pool.request().query(`exec GetLogHistory;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    const sql = require("mssql");

    app.put("/api/error/:Machine_Tag", async (req, res) => {
      const machineTag = req.params.Machine_Tag;
      const data = req.body;

      // SQL query to update the record
      const queryUpdate = `EXEC UpdateHystorical_Error @Machine_Tag, @Status, @Keterangan;`;

      try {
        // Create a new request and execute the query
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("Status", sql.NVarChar, data.Status)
          .input("Machine_Tag", sql.NVarChar, machineTag)
          .input("Keterangan", sql.NVarChar, data.Keterangan)
          .query(queryUpdate);

        // Check if any rows were updated
        if (result.rowsAffected[0] === 0) {
          return res
            .status(404)
            .json({ message: "Tidak ada data yang ditemukan atau diupdate!" });
        }

        // If update is successful
        res
          .status(200)
          .json({ success: true, message: "Berhasil update data!" });
      } catch (err) {
        return res.status(500).json({ message: "Ada kesalahan", error: err });
      }
    });

    //---------------------------------Working Order----------------------------------------------------
    app.get("/api/wo/sum-all", async (req, res) => {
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
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get(
      "/api/wo/sum-all-monthly/:InputMonth/:InputYear",
      async (req, res) => {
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
          const result = await pool
            .request()
            .input("InputMonth", sql.NVarChar, InputMonth) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/sum-all-week/:InputWeek/:InputYear", async (req, res) => {
      const InputWeek = req.params.InputWeek; // Get week from URL parameters
      const InputYear = req.params.InputYear; // Get year from URL parameters

      const query = `
            SELECT 
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open,
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [Type] = '9203' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open_pv,
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [Type] = '9202' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open_cr,
                
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Act Start Date] != '00:00:00' THEN 1 END) AS qty_Closed_Ontime,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Type] = '9203' AND [Act Start Date] != '00:00:00' THEN 1 END) AS qty_Closed_Ontime_pv,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Type] = '9202' THEN 1 END) AS qty_Closed_Ontime_cr,
                
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] > [Basic fin.] THEN 1 END) AS qty_Closed_Overdue,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] > [Basic fin.] AND [Type] = '9203' THEN 1 END) AS qty_Closed_Overdue_pv,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] > [Basic fin.] AND [Type] = '9202' THEN 1 END) AS qty_Closed_Overdue_cr
            FROM 
                SAP_IW38
            WHERE 
                DATEPART(WEEK, [Basic fin.]) = @InputWeek
                AND YEAR([Basic fin.]) = @InputYear;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("InputWeek", sql.Int, InputWeek) // Changed to Int for week
          .input("InputYear", sql.Int, InputYear) // Pass year as an input
          .query(query); // Execute the query

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get(
      "/api/wo/sum-all-week-confirmed/:InputWeek/:InputYear",
      async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get week from URL parameters
        const InputYear = req.params.InputYear; // Get year from URL parameters

        const query = `
            SELECT 
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [System status] LIKE '%CNF%' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open,
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [System status] LIKE '%CNF%' AND [Type] = '9203' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open_pv,
                COUNT(CASE WHEN [System status] NOT LIKE '%CLSD%' AND [System status] LIKE '%CNF%' AND [Type] = '9202' AND [Act Finish Time] = '00:00:00' THEN 1 END) AS qty_Open_cr,
                
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Act Start Date] != '00:00:00' THEN 1 END) AS qty_Closed_Ontime,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Type] = '9203' AND [Act Start Date] != '00:00:00' THEN 1 END) AS qty_Closed_Ontime_pv,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] <= [Basic fin.] AND [Type] = '9202' THEN 1 END) AS qty_Closed_Ontime_cr,
                
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00'))  AND [Act Finish Date] > [Basic fin.] THEN 1 END) AS qty_Closed_Overdue,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] > [Basic fin.] AND [Type] = '9203' THEN 1 END) AS qty_Closed_Overdue_pv,
                COUNT(CASE WHEN ([System status] LIKE '%CLSD%' OR ([System status] LIKE '%CNF%' AND [Act Finish Time] != '00:00:00')) AND [Act Finish Date] > [Basic fin.] AND [Type] = '9202' THEN 1 END) AS qty_Closed_Overdue_cr
            FROM 
                SAP_IW38
            WHERE 
                DATEPART(WEEK, [Basic fin.]) = @InputWeek
                AND YEAR([Basic fin.]) = @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputWeek", sql.Int, InputWeek) // Changed to Int for week
            .input("InputYear", sql.Int, InputYear) // Pass year as an input
            .query(query); // Execute the query

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/get-all-wo", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`exec GetWorkCtrStatusCounts;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get(
      "/api/wo/get-all-wo-monthly/:InputMonth/:InputYear",
      async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrCtrStatusCountsMonthly @InputMonth, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputMonth", sql.NVarChar, InputMonth) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get(
      "/api/wo/get-all-wo-weekly/:InputWeek/:InputYear",
      async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkCtrStatusCounts_Weekly @InputWeek, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputWeek", sql.NVarChar, InputWeek) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );
    app.get(
      "/api/wo/get-all-wo-weekly-confirmed/:InputWeek/:InputYear",
      async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrdersCountConfrimed_Weekly @InputWeek, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputWeek", sql.NVarChar, InputWeek) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get(
      "/api/wo/get-all-wo-allarea-weekly/:InputWeek/:InputYear",
      async (req, res) => {
        const InputWeek = req.params.InputWeek; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrdersSummary_AllArea_Weekly @InputWeek, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputWeek", sql.NVarChar, InputWeek) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get(
      "/api/wo/get-all-wo-allarea/:InputMonth/:InputYear",
      async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetWorkOrdersSummary_AllArea_Monthly @InputMonth, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputMonth", sql.NVarChar, InputMonth) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get(
      "/api/wo/get-all-woconfirmed-allarea/:InputMonth/:InputYear",
      async (req, res) => {
        const InputMonth = req.params.InputMonth; // Get MachineType from URL parameters
        const InputYear = req.params.InputYear; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetConfrimedWO @InputMonth, @InputYear;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("InputMonth", sql.NVarChar, InputMonth) // Use machinetype here
            .input("InputYear", sql.Int, InputYear) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/get-all-wo-allarea", async (req, res) => {
      try {
        const result = await pool
          .request()
          .query(`exec GetWorkOrdersSummary_AllArea;`);

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get(
      "/api/wo/get-open-wo-specific/:Area/:InputWeek",
      async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const InputWeek = req.params.InputWeek; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `EXEC GetOpenList @Area, @InputWeek;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("Area", sql.NVarChar, Area) // Use machinetype here
            .input("InputWeek", sql.Int, InputWeek) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/get-open-wo-all/:Area", async (req, res) => {
      const Area = req.params.Area; // Get MachineType from URL parameters
      const InputWeek = req.params.InputWeek; // Get month from URL parameters

      // Adjusted query to include @month
      const query = `EXEC GetWorkingOrdersAll @Area;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("Area", sql.NVarChar, Area) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get(
      "/api/wo/update-open-wo-all/:MTCPlan/:Datetime/:Status",
      async (req, res) => {
        const MTCPlan = req.params.MTCPlan; // Get MachineType from URL parameters
        const Datetime = req.params.Datetime; // Get month from URL parameters
        const Status = req.params.Status; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `UPDATE WorkingOrder SET Confirmation = @Status, [Basic fin  date] = @Datetime WHERE [Order] = @MTCPlan;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("MTCPlan", sql.NVarChar, MTCPlan) // Use machinetype here
            .input("Datetime", sql.NVarChar, Datetime) // Pass month as an input
            .input("Status", sql.NVarChar, Status) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/close-open-wo-all/:MTCPlan/:Status", async (req, res) => {
      const MTCPlan = req.params.MTCPlan; // Get MachineType from URL parameters
      //const Datetime = req.params.Datetime; // Get month from URL parameters
      const Status = req.params.Status; // Get month from URL parameters

      // Adjusted query to include @month
      const query = `UPDATE WorkingOrder SET Status = @Status, [Actual Finish] = GETDATE() WHERE [Order] = @MTCPlan;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("MTCPlan", sql.NVarChar, MTCPlan) // Use machinetype here
          //.input('Datetime', sql.NVarChar, Datetime) // Pass month as an input
          .input("Status", sql.NVarChar, Status) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/wo/get-tech-all/:Area", async (req, res) => {
      const Area = req.params.Area; // Get MachineType from URL parameters
      const InputWeek = req.params.InputWeek; // Get month from URL parameters

      // Adjusted query to include @month
      const query = `EXEC GetTeknisiName @Area;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("Area", sql.NVarChar, Area) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });
    function convertSerialToDate(serial) {
      const excelEpoch = new Date("1899-12-30"); // Basis Excel untuk serial date
      const resultDate = new Date(
        excelEpoch.setDate(excelEpoch.getDate() + serial)
      );
      return resultDate;
    }

    app.post("/api/upload/wo", async (req, res) => {
      try {
        const pool = await sql.connect(dbConfig);
        const transaction = new sql.Transaction(pool);

        await transaction.begin();

        for (const row of req.body) {
          // Buat request baru di setiap iterasi untuk mencegah duplikasi parameter
          const request = new sql.Request(transaction);
          const basicFinDate = row["Basic fin. date"]
            ? convertSerialToDate(row["Basic fin. date"])
            : null;
          await request
            .input("Maintenance_", sql.VarChar(50), row.MaintenancePlan)
            .input("CostCenter", sql.VarChar(50), row["Cost Center"])
            .input("SystemStatus", sql.VarChar(50), row["System status"])
            .input("UserStatus", sql.VarChar(50), row["User status"])
            .input("BasicFinDate", sql.DateTime, basicFinDate)
            // .input('BasicFinDate', sql.DateTime, row['Basic fin. date'] ? new Date(row['Basic fin. date']) : null)
            .input(
              "ActualFinish",
              sql.DateTime,
              row["Actual Finish"] ? new Date(row["Actual Finish"]) : null
            )
            .input("Order", sql.VarChar(50), row.Order)
            .input("Description", sql.VarChar(50), row.Description)
            .input("OrderType", sql.VarChar(50), row["Order Type"])
            .input("MainWorkCtr", sql.VarChar(50), row["Main WorkCtr"])
            .input(
              "Confirmasi",
              sql.Int,
              row.Confirmasi ? parseInt(row.Confirmasi) : 0
            )
            .input("MTCType", sql.VarChar(50), row.MTC_Type)
            .input("Status", sql.VarChar(50), row.Status)
            .input("Confirmation", sql.VarChar(50), row.Confirmation).query(`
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
        console.log("------------DATAOK---------------");
        await transaction.commit();
        res.status(200).send("Data inserted successfully.");
      } catch (error) {
        console.error("Database Error:", error);
        res.status(500).send("Error uploading data: " + error.message);
      } finally {
        sql.close();
      }
    });

    app.post("/api/perform/tech-all", async (req, res) => {
      const {
        // Destructure the fields from the request body
        Nama,
        Area,
        startUp,
        stopShutdown,
        cilt,
        troubleshoot,
        changeover,
        breakdownCases,
        breakdownCasesSolve,
        totalMinuteBreakdown,
        breakdownMoreThan60,
        breakdownBetween30And60,
        breakdownLessThan30,
        preventiveCost,
        correctiveCost,
        improvement,
        speed,
        teamwork,
        agility,
        respect,
        Week,
      } = req.body;

      try {
        // Connect to the database
        let pool = await sql.connect(dbConfig);

        // Call the stored procedure
        await pool
          .request()
          .input("Nama", sql.VarChar(100), Nama)
          .input("Area", sql.VarChar(100), Area)
          .input("StartUp", sql.Float, startUp)
          .input("Stop", sql.Float, stopShutdown)
          .input("CILT", sql.Float, cilt)
          .input("Trouble", sql.Float, troubleshoot)
          .input("ChangeO", sql.Float, changeover)
          .input("qty", sql.Int, breakdownCases)
          .input("Solves", sql.Int, breakdownCasesSolve)
          .input("t_Breakdown", sql.Int, totalMinuteBreakdown)
          .input("lbh60", sql.Int, breakdownMoreThan60)
          .input("lbh30", sql.Int, breakdownBetween30And60)
          .input("krg30", sql.Int, breakdownLessThan30)
          .input("PM", sql.Int, preventiveCost)
          .input("CM", sql.Int, correctiveCost)
          .input("Improve", sql.Int, improvement)
          .input("Speed", sql.Int, speed)
          .input("TeamW", sql.Int, teamwork)
          .input("Agil", sql.Int, agility)
          .input("Resp", sql.Int, respect)
          .input("Week", sql.VarChar(20), Week)
          .execute("InsertScore"); // Call your stored procedure

        res.status(200).json({ message: "Score inserted successfully!" });
      } catch (err) {
        console.error("SQL error", err);
        res.status(500).json({ error: err.message });
      } finally {
        // Close the connection
        await sql.close();
      }
    });

    app.get(
      "/api/wo/get-tech-knowledge/:Area/:Teknisi/:Week",
      async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT * FROM WeeklyScore_Knowledge WHERE Nama = @Teknisi AND Area = @Area AND [Week] = @Week;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("Area", sql.NVarChar, Area) // Use machinetype here
            .input("Teknisi", sql.NVarChar, Teknisi) // Use machinetype here
            .input("Week", sql.NVarChar, Week) // Use machinetype here
            //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get(
      "/api/wo/get-tech-skills/:Area/:Teknisi/:Week",
      async (req, res) => {
        const Area = req.params.Area; // Get MachineType from URL parameters
        const Teknisi = req.params.Teknisi; // Get month from URL parameters
        const Week = req.params.Week; // Get month from URL parameters

        // Adjusted query to include @month
        const query = `SELECT * FROM WeeklyScore_Skills WHERE Nama = @Teknisi AND Area = @Area AND [Week] = @Week;`;

        try {
          const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
          const result = await pool
            .request()
            .input("Area", sql.NVarChar, Area) // Use machinetype here
            .input("Teknisi", sql.NVarChar, Teknisi) // Use machinetype here
            .input("Week", sql.NVarChar, Week) // Use machinetype here
            //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
            .query(query); // Execute the query here

          // Send the query result as JSON
          res.json(result.recordset);
        } catch (error) {
          console.error("SQL error", error);
          res.status(500).send("Internal Server Error");
        }
      }
    );

    app.get("/api/wo/get-tech-cost/:Area/:Teknisi/:Week", async (req, res) => {
      const Area = req.params.Area; // Get MachineType from URL parameters
      const Teknisi = req.params.Teknisi; // Get month from URL parameters
      const Week = req.params.Week; // Get month from URL parameters

      // Adjusted query to include @month
      const query = `SELECT * FROM WeeklyScore_Cost WHERE Technician = @Teknisi AND Area = @Area AND [Week] = @Week;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          .input("Area", sql.NVarChar, Area) // Use machinetype here
          .input("Teknisi", sql.NVarChar, Teknisi) // Use machinetype here
          .input("Week", sql.NVarChar, Week) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/wo/get-tech-start/:Area/:Teknisi/:Week", async (req, res) => {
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
        const result = await pool
          .request()
          .input("Area", sql.NVarChar, Area) // Use machinetype here
          .input("Teknisi", sql.NVarChar, Teknisi) // Use machinetype here
          .input("Week", sql.NVarChar, Week) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/dashChecklineE", async (req, res) => {
      const shift = req.params.shift;

      // Adjusted query to include @month
      const query = `WITH LatestErrors AS (
            SELECT *,
                ROW_NUMBER() OVER (PARTITION BY Machine_Tag ORDER BY timestamp DESC) AS rn
            FROM Error_Machine
            WHERE Machine_Tag IN ('AB_Network_06.Packing WP25 E.Counter Weigher NG',
                                'AB_Network_06.Packing WP25 E.Counter Weigher FG')
                AND timestamp >= DATEADD(DAY, -1, GETDATE())
        )
        SELECT *
        FROM LatestErrors
        WHERE rn = 1; -- Memilih entri terbaru untuk setiap Machine_Tag;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          // .input('Area', sql.NVarChar, Area) // Use machinetype here
          // .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
          // .input('Week', sql.NVarChar, Week) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });

    app.get("/api/getCheckweigher", async (req, res) => {
      const shift = req.params.shift;

      // Adjusted query to include @month
      const query = `WITH PreviousValues AS (
                        SELECT 
                            *,
                            LAG(Value) OVER (PARTITION BY Machine_Tag ORDER BY Timestamp) AS Previous_Value
                        FROM 
                            Error_Machine
                        WHERE 
                            Machine_Tag IN ('AB_Network_06.Packing WP25 E.Counter Weigher FG', 
                                            'AB_Network_06.Packing WP25 E.Counter Weigher NG')
                    ),
                    ShiftLastValue AS (
                        SELECT 
                            *,
                            CASE 
                                WHEN Machine_Tag = 'AB_Network_06.Packing WP25 E.Counter Weigher FG' THEN 'FG'
                                WHEN Machine_Tag = 'AB_Network_06.Packing WP25 E.Counter Weigher NG' THEN 'NG'
                            END AS Machine_Type
                        FROM 
                            PreviousValues
                        WHERE 
                            Value = '0' 
                            AND Previous_Value IS NOT NULL 
                            AND Previous_Value != '0'
                    ),
                    ShiftedValues AS (
                        SELECT
                            Previous_Value,
                            CASE 
                                WHEN CAST([Timestamp] AS time) < '06:00:00' OR CAST([Timestamp] AS time) > '22:00:00' THEN 'Shift 3'
                                WHEN CAST([Timestamp] AS time) >= '06:00:00' AND CAST([Timestamp] AS time) < '14:00:00' THEN 'Shift 1'
                                ELSE 'Shift 2'
                            END AS Shift_Desc,
                            Machine_Type
                        FROM ShiftLastValue 
                        WHERE CAST(Timestamp AS DATE) = CAST(GETDATE() AS DATE)
                    )

                    SELECT 
                        MAX(CASE WHEN Shift_Desc = 'Shift 1' AND Machine_Type = 'FG' THEN Previous_Value END) AS [Shift 1 FG],
                        MAX(CASE WHEN Shift_Desc = 'Shift 2' AND Machine_Type = 'FG' THEN Previous_Value END) AS [Shift 2 FG],
                        MAX(CASE WHEN Shift_Desc = 'Shift 3' AND Machine_Type = 'FG' THEN Previous_Value END) AS [Shift 3 FG],
                        MAX(CASE WHEN Shift_Desc = 'Shift 1' AND Machine_Type = 'NG' THEN Previous_Value END) AS [Shift 1 NG],
                        MAX(CASE WHEN Shift_Desc = 'Shift 2' AND Machine_Type = 'NG' THEN Previous_Value END) AS [Shift 2 NG],
                        MAX(CASE WHEN Shift_Desc = 'Shift 3' AND Machine_Type = 'NG' THEN Previous_Value END) AS [Shift 3 NG]
                    FROM ShiftedValues;`;

      try {
        const pool = await sql.connect(dbConfig); // Ensure pool is properly configured
        const result = await pool
          .request()
          // .input('Area', sql.NVarChar, Area) // Use machinetype here
          // .input('Teknisi', sql.NVarChar, Teknisi) // Use machinetype here
          // .input('Week', sql.NVarChar, Week) // Use machinetype here
          //.input('InputWeek', sql.Int, InputWeek) // Pass month as an input
          .query(query); // Execute the query here

        // Send the query result as JSON
        res.json(result.recordset);
      } catch (error) {
        console.error("SQL error", error);
        res.status(500).send("Internal Server Error");
      }
    });
  })
  .catch((err) => {
    console.error("Database connection failed", err);
  });

// Start the Express server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
