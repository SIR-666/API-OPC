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


// OPC UA connection details
const opcUrl = "opc.tcp://10.24.7.203:49320";


// Modified fetchOpcData function
async function fetchOpcData() {
    const client = OPCUAClient.create({ endpointMustExist: false });

    try {
        await client.connect(opcUrl);
        console.log("OPC UA client connected.");
        const session = await client.createSession();
        console.log("Session created.");

        let currentOpcData = [];  // Temporary store for current fetch
        let currentOpcData_FillE = [];  // Temporary store for current fetch
        let currentOpcData_ScapE = [];  // Temporary store for current fetch

        // for (const item of itemsToReadScap_E) {
        //     try {
        //         const nodeId = resolveNodeId(`ns=2;s=${item}`);
        //         const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
        //         const currentValue = dataValue.value.value;

        //         // Split the string by the dot (.)
        //         const parts = item.split('.');

        //         // Access the second value (index 1)
        //         const machinename = parts[1];
        //         // Only add to current OpcData if the value has changed
        //         if (previousValues_ScapE[item] != currentValue) {
        //             await insertDataToMssql(item, currentValue, machinename); // Insert data
        //         }

        //         currentOpcData_ScapE.push({ item, value: currentValue });
        //         latestOpcData_ScapE = currentOpcData_ScapE;
        //         //console.log("Updated OPC UA data:", latestOpcData);
        //         previousValues_ScapE[item] = currentValue; // Update previous value
        //     } catch (err) {
        //         //console.error(`Error reading ${item}: ${err.message}`);
        //     }
        // }

        for (const item of itemsToRead) {
            try {
                const nodeId = resolveNodeId(`ns=2;s=${item}`);
                const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
                const currentValue = dataValue.value.value;

                // Split the string by the dot (.)
                const parts = item.split('.');

                // Access the second value (index 1)
                const machinename = parts[1];
                // Only add to current OpcData if the value has changed
                // if (previousValues[item] != currentValue) {
                await insertDataToMssql(item, currentValue, machinename); // Insert data
                // }

                currentOpcData.push({ item, value: currentValue });
                latestOpcData = currentOpcData;
                //console.log("Updated OPC UA data:", latestOpcData);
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

        // for (const item of itemsToReadFill_E) {
        //     try {
        //         const nodeId = resolveNodeId(`ns=2;s=${item}`);
        //         const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
        //         const currentValue = dataValue.value.value;

        //         // Split the string by the dot (.)
        //         const parts = item.split('.');

        //         // Access the second value (index 1)
        //         const machinename = parts[1];
        //         // Only add to current OpcData if the value has changed
        //         // if (previousValues_FillE[item] != currentValue) {
        //         await insertDataToMssql(item, currentValue, machinename); // Insert data
        //         // }

        //         currentOpcData_FillE.push({ item, value: currentValue });
        //         latestOpcData_FillE = currentOpcData_FillE;
        //         //console.log("Updated OPC UA data:", latestOpcData);
        //         previousValues_FillE[item] = currentValue; // Update previous value
        //     } catch (err) {
        //         if (err.message === 'Operation timed out') {
        //             console.warn(`Skipped item ${item}: Reading timed out.`);
        //         } else if (err.message.includes('Session not active')) {
        //             console.error("Session is no longer active, reconnecting...");
        //             session = null; // Mark session as inactive
        //             await client.disconnect(); // Optionally disconnect if needed
        //         } else {
        //             console.error(`Error reading ${item}: ${err.message}`);
        //         }
        //     }
        // }





        await session.close();
        console.log("Session closed.");
    } catch (err) {
        console.error(`Error: ${err.message}`);
    } finally {
        await client.disconnect();
        console.log("OPC UA client disconnected.");
    }
}
// Schedule the OPC data fetching every 5 seconds
setInterval(fetchOpcData, 5000); // 5000 ms = 5 seconds


app.get('/api/opc-data-fillingB', async (req, res) => {
    try {
        // Fetch the latest OPC data from the global variable
        const opcDataFromServer = Array.isArray(latestOpcData) ? latestOpcData : [];

        // Example type mapping (as in your code)
        const typeMapping = {
            "Alarm_ActiveStopReason": "Active Stop Reason",
            "Alarm_MashActiveStopReason": "Mash Active Stop Reason",
            // Add additional type mappings here if needed
        };

        // Filter the data to include only the two specific items
        const filteredOpcData = opcDataFromServer.filter(item =>
            item.item === "NET1_MBTCP.Filling PB.Alarm_ActiveStopReason" ||
            item.item === "NET1_MBTCP.Filling PB.Alarm_MashActiveStopReason"
        );

        // Map the OPC data with type and value
        const opcData = filteredOpcData.map(item => {
            const itemName = item.item.split('.').pop(); // Get the last part of the item string
            return {
                name: item.item,
                type: typeMapping[itemName] || 'Unknown', // Default to 'Unknown' if not found in mapping
                value: item.value, // The actual OPC value
            };
        });

        // Send the mapped OPC data as JSON response
        res.json({ success: true, data: opcData });

    } catch (error) {
        // Error handling
        res.status(500).json({ success: false, message: 'Error fetching OPC UA data', error: error.message });
    }
});
// Endpoint to get OPC UA data
app.get('/api/opc-data', async (req, res) => {
    try {
        // Fetch real OPC data
        const opcDataFromServer = latestOpcData;

        // Create an example type mapping (just for demonstration)
        const typeMapping = {
            "bFL_AirPressureLow": "Pressure Sensor",
            "bFL_AuxMCB_IsOpen": "Auxiliary Switch",
            "bFL_BoxAtInfeedCollatorJammed": "Jam Detection",
            "bFL_BoxAtPusherAtStation2": "Position Sensor",
            "bFL_BoxAtPusherQueueJammed": "Queue Sensor",
            "bFL_BufferConveyorFeedbackError": "Conveyor Feedback",
            "bFL_DoorSwitch_IsOpen": "Door Switch Open",
            "bFL_EmergencyStop_IsOpen": "Emergency Button Pressed",
            "bFL_ErrorVacuumCartonWhenOff": "Vacum Carton Disabled",
            "bFL_ErrorVacuumCartonWhenOn": "Vacum Carton Enabled",
            "bFL_HotmeltFaulted": "Home Fault Error",
            "bFL_HotmeltNotReady": "Home Not Ready",
            "bFL_InfeedBackConveyorFeedbackError": "Infeed Back Conveyor Feedback Error",
            "bFL_InfeedConveyorFeedbackError": "Infeed Conveyor Feedback Error",
            "bFL_PneuBackErrorAdv": "Pneumatic Back Error Adv",
            "bFL_PneuBackErrorRet": "Pneumatic Back Error Ret",
            "Packing PB.bFL_PneuBottomWingCloseLeftErrorAdv": "Pneumatic Bottom Wing Close Left Error Adv",
            "bFL_PneuBottomWingCloseLeftErrorRet": "Pneumatic Bottom Wing Close Left Error Ret",
            "bFL_PneuBottomWingCloseRightErrorAdv": "Pneumatic Bottom Wing Close Right Error Adv",
            "bFL_PneuBottomWingCloseRightErrorRet": "Pneumatic Bottom Wing Close Right Error Ret",
            "Packing PB.bFL_PneuBottomWingOpenLeftErrorAdv": "Pneumatic Bottom Wing Open Left Error Adv",
            "bFL_PneuBottomWingOpenLeftErrorRet": "Pneumatic Bottom Wing Open Left Error Ret",
            "bFL_PneuBottomWingOpenRightErrorAdv": "Pneumatic Bottom Wing Open Right Error Adv",
            "bFL_PneuBottomWingOpenRightErrorRet": "Pneumatic Bottom Wing Open Right Error Ret",
            "bFL_PneuBridgeErrorAdv": "Pneumatic Bridge Error Adv",
            "bFL_PneuBridgeErrorRet": "Pneumatic Bridge Error Ret",            // Add your additional type mappings here
        };
        // Map real OPC data with the typeMapping
        const opcData = opcDataFromServer.map(item => {
            const itemName = item.item.split('.').pop(); // Extract the item name from the string
            return {
                name: item.item,
                type: typeMapping[itemName] || 'Unknown', // Get type from mapping or default to 'Unknown'
                value: item.value, // Set the real value from OPC data
                //error: item.error || null // If there was an error, add it to the response
            };
        });

        // Compare and insert data to the database
        // await compareAndInsertData(opcDataFromServer);

        res.json({ success: true, data: opcData });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching OPC UA data', error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
