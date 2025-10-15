const express = require('express');
const { OPCUAClient, AttributeIds, resolveNodeId } = require("node-opcua");
const cors = require('cors');
const sql = require('mssql');
const { itemsToRead } = require('./opcItems');
const { itemsToReadFill_E } = require('./opcItemsFill_E');
const { itemsToReadScap_E } = require('./opcItems_Scap_E');

const app = express();

app.use(cors());
const port = 5000;

// MSSQL configuration
const config = {
    user: 'SIR',
    password: '@Greenfields01',
    server: '10.24.7.110',
    database: 'OPC_DATA',
    options: {
        encrypt: false,
        enableArithAbort: true
    }
};

// Store previous values for comparison
// Store previous values for comparison
let previousValues = {};
let latestOpcData = [];  // Store the latest fetched OPC data

//------------------------------------
let previousValues_FillE = {};
let latestOpcData_FillE = [];

let previousValues_ScapE = {};
let latestOpcData_ScapE = [];

async function insertDataToMssql(item, value, machinename) {
    try {
        const pool = await sql.connect(config);
        // const existingQuery = `
        //     SELECT TOP 1 * FROM Error_Machine 
        //     WHERE Machine_Tag = '${item}' ORDER BY Timestamp DESC
        // `;
        // const result = await pool.request().query(existingQuery);


        const query = `
                EXEC InsertErrorAndHistorical @MachineTag = '${item}', @Value = '${value}', @Machine = '${machinename}';
            `;
        await pool.request().query(query);


    } catch (err) {
        //console.error(`Error inserting into database: ${err.message}`);
    }
}

async function insertDataToMssqlDummy(item, value, machinename) {
    try {
        const pool = await sql.connect(config);
        // const existingQuery = `
        //     SELECT TOP 1 * FROM Error_Machine 
        //     WHERE Machine_Tag = '${item}' ORDER BY Timestamp DESC
        // `;
        // const result = await pool.request().query(existingQuery);


        const query = `
        INSERT INTO Data_Dummy (Machine_Tag, Value, Timestamp, Machinetype) 
        VALUES ('${item}', '${value}', GETDATE(), '${machinename}');
        `;
        await pool.request().query(query);


    } catch (err) {
        //console.error(`Error inserting into database: ${err.message}`);
    }
}

async function insertDataToMssql_FillE(item, value, machinename) {
    try {
        const pool = await sql.connect(config);

        // Query untuk mendapatkan nilai terakhir dari Error_Machine untuk kedua Machine_Tag yang diperlukan
        const existingQuery = `
            WITH LatestErrors AS (
                SELECT TOP 1 *
                FROM Error_Machine
                WHERE Machine_Tag = 'AB_Network_04.Filling PE.TProductionInterrupted'
                ORDER BY Timestamp DESC

                UNION ALL

                SELECT TOP 1 *
                FROM Error_Machine
                WHERE Machine_Tag = 'AB_Network_04.Filling PE.TManualStop'
                ORDER BY Timestamp DESC
            )

            SELECT *
            FROM LatestErrors
            ORDER BY Timestamp DESC;
        `;
        const result = await pool.request().query(existingQuery);

        // Jika nilai dari item adalah false dan dua nilai terakhir adalah false
        if (value === true) {
            const lastRecord = result.recordset[0];

            // Pastikan kedua Machine_Tag memiliki nilai false
            if (lastRecord.Value === true || result.recordset[1].Value === true) {

                const query = `
                    EXEC InsertErrorAndHistorical @MachineTag = '${item}', @Value = '${value}', @Machine = '${machinename}';
                `;
                await pool.request().query(query);
                //console.log(`Inserted ${item} with value ${value} into database.`);
            } else {
                //console.log(`Conditions not met for inserting ${item} - not inserted.`);
            }
        }
        else if (value === false) {
            const query = `
                    EXEC InsertErrorAndHistorical @MachineTag = '${item}', @Value = '${value}', @Machine = '${machinename}';
                `;
            await pool.request().query(query);
            //console.log(`Inserted ${item} with value ${value} into database.`);
        }
        else {
            //console.log(`Value is not false or no records found for the required Machine_Tags - not inserted.`);
        }
    } catch (err) {
        //console.error(`Error inserting into database: ${err.message}`);
    }
}

let session;
let client;

async function connectClient() {
    client = OPCUAClient.create({ endpointMustExist: false });
    await client.connect(opcUrl);
    console.log("OPC UA client connected.");
    session = await client.createSession();
    console.log("Session created.");
}

// OPC UA connection details
const opcUrl = "opc.tcp://10.24.7.203:49320";

const TIMEOUT_DURATION = 5000; // 5 seconds
// Modified fetchOpcData function
async function fetchOpcData() {
    if (!session) {
        console.log("No active session. Attempting to reconnect.");
        try {
            await connectClient();
        } catch (err) {
            console.error(`Failed to reconnect: ${err.message}`);
            return; // Stop fetching if unable to connect
        }
    }

    let currentOpcData = [];
    let currentOpcDataFill_E = [];

    for (const item of itemsToReadFill_E) {
        try {
            const nodeId = resolveNodeId(`ns=2;s=${item}`);
            const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
            const currentValue = dataValue.value.value;
            //console.log(dataValue);
            // Split the string by the dot (.)
            const parts = item.split('.');
            const machinename = parts[1];
            if (previousValues[item] != currentValue) {
                await insertDataToMssqlDummy(item, currentValue, machinename); // Insert 
            }

            currentOpcDataFill_E.push({ item, value: currentValue });
            previousValues[item] = currentValue; // Update previous value
        } catch (err) {
            if (err.message === 'Operation timed out') {
                console.warn(`Skipped item ${item}: Reading timed out.`);
            } else if (err.message.includes('Session not active')) {
                console.error("Session is no longer active, reconnecting...");
                session = null; // Mark session as inactive
                await client.disconnect(); // Optionally disconnect if needed
            } else {
                console.error(`Error reading ${item}: ${err.message}`);
            }
        }
    }

    for (const item of itemsToRead) {
        try {
            const nodeId = resolveNodeId(`ns=2;s=${item}`);
            const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
            const currentValue = dataValue.value.value;

            // Split the string by the dot (.)
            const parts = item.split('.');
            const machinename = parts[1];
            if (previousValues[item] != currentValue) {
                await insertDataToMssql(item, currentValue, machinename); // Insert 
            }

            currentOpcData.push({ item, value: currentValue });
            previousValues[item] = currentValue; // Update previous value
        } catch (err) {
            if (err.message === 'Operation timed out') {
                console.warn(`Skipped item ${item}: Reading timed out.`);
            } else if (err.message.includes('Session not active')) {
                console.error("Session is no longer active, reconnecting...");
                session = null; // Mark session as inactive
                await client.disconnect(); // Optionally disconnect if needed
            } else {
                console.error(`Error reading ${item}: ${err.message}`);
            }
        }
    }

    // if (session) {
    //     await session.close();
    //     console.log("Session closed.");
    // }
}
// Schedule the OPC data fetching every 5 seconds
setInterval(fetchOpcData, 3000); // 5000 ms = 5 seconds


async function start() {
    await connectClient();
    setInterval(fetchOpcData, 5000); // Start fetching OPC data every 5 seconds
}

start().catch(err => console.error(`Error starting OPC UA client: ${err.message}`));

// Ensure proper cleanup on exit
process.on('SIGINT', async () => {
    if (session) await session.close();
    await client.disconnect();
    console.log("OPC UA client disconnected.");
    process.exit();
});


// Endpoint to get OPC UA data

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
