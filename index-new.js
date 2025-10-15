const express = require('express');
const { OPCUAClient, AttributeIds, resolveNodeId } = require("node-opcua");
const cors = require('cors');
const sql = require('mssql');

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
let latestOpcData = {};  // Store the latest fetched OPC data
const client = OPCUAClient.create({ endpointMustExist: false });

async function insertDataToMssql(item, value, machinename) {
    try {
        const pool = await sql.connect(config);
        const existingQuery = `
            SELECT TOP 1 * FROM Error_Machine 
            WHERE Machine_Tag = '${item}' ORDER BY Timestamp DESC
        `;
        const result = await pool.request().query(existingQuery);

        if (result.recordset.length === 0 || result.recordset[0].Value !== value) {
            const query = `
                EXEC InsertErrorAndHistorical @MachineTag = '${item}', @Value = '${value}', @Machine = '${machinename}';
            `;
            await pool.request().query(query);

            console.log(`Inserted ${item} with value ${value} into database.`);
        } else {
            console.log(`Duplicate entry for ${item} with value ${value} - not inserted.`);
        }
    } catch (err) {
        console.error(`Error inserting into database: ${err.message}`);
    }
} 

// OPC UA connection details
const opcUrl = "opc.tcp://10.24.7.203:49320";
const itemsToRead = [
"AB_Network_02.Packing PB.bFL_AirPressureLow",
"AB_Network_02.Packing PB.bFL_AuxMCB_IsOpen",
"AB_Network_02.Packing PB.bFL_BoxAtInfeedCollatorJammed",
"AB_Network_02.Packing PB.bFL_BoxAtPusherAtStation2",
"AB_Network_02.Packing PB.bFL_BoxAtPusherQueueJammed",
"AB_Network_02.Packing PB.bFL_BufferConveyorFeedbackError",
"AB_Network_02.Packing PB.bFL_DoorSwitch_IsOpen",
"AB_Network_02.Packing PB.bFL_EmergencyStop_IsOpen",
"AB_Network_02.Packing PB.bFL_ErrorVacuumCartonWhenOff",
"AB_Network_02.Packing PB.bFL_ErrorVacuumCartonWhenOn",
"AB_Network_02.Packing PB.bFL_HotmeltFaulted",
"AB_Network_02.Packing PB.bFL_HotmeltNotReady",
"AB_Network_02.Packing PB.bFL_InfeedBackConveyorFeedbackError",
"AB_Network_02.Packing PB.bFL_InfeedConveyorFeedbackError",
"AB_Network_02.Packing PB.bFL_PneuBackErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBackErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBottomWingCloseLeftErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBottomWingCloseLeftErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBottomWingCloseRightErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBottomWingCloseRightErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBottomWingOpenLeftErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBottomWingOpenLeftErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBottomWingOpenRightErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBottomWingOpenRightErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBridgeErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBridgeErrorRet",
"AB_Network_02.Packing PB.bFL_PneuBufferSeparatorErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuBufferSeparatorErrorRet",
"AB_Network_02.Packing PB.bFL_PneuCartonPickErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuCartonPickErrorRet",
"AB_Network_02.Packing PB.bFL_PneuClampFrontErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuClampFrontErrorRet",
"AB_Network_02.Packing PB.bFL_PneuClampingErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuClampingErrorRet",
"AB_Network_02.Packing PB.bFL_PneuClampRearErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuClampRearErrorRet",
//"AB_Micro_Network_02.Cheese A.Status_Pasteurize",
//"AB_Micro_Network_02.Cheese A.Temp_Pasteurize",
//"AB_Network_02.Packing PB.START_Fault",
//"AB_Network_02.Packing PB.Conv1Error",
//"AB_Network_02.Packing PB.Conv2Error",
//"NET1_MBTCP.Filling PA.LastActiveAlarmMessage",
//"NET1_MBTCP.Filling PA.Machine_Status",
//"NET1_MBTCP.Filling PA.Alarm_ActiveStopReason"
"AB_Network_02.Packing PB.bFL_PneuClampRearErrorRet",
"AB_Network_02.Packing PB.bFL_PneuFrontGripLeftErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuFrontGripLeftErrorRet",
"AB_Network_02.Packing PB.bFL_PneuFrontGripRightErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuFrontGripRightErrorRet",
"AB_Network_02.Packing PB.bFL_PneuGuideBridgeErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuGuideBridgeErrorRet",
"AB_Network_02.Packing PB.bFL_PneuGuideInfeedErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuGuideInfeedErrorRet",
"AB_Network_02.Packing PB.bFL_PneuHolderErrorRet",
"AB_Network_02.Packing PB.bFL_PneuMagazineErrorRet",
"AB_Network_02.Packing PB.bFL_PneuMagazineErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuQueueSeparatorErrorRet",
"AB_Network_02.Packing PB.bFL_PneuQueueSeparatorErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuQueueStopperErrorRet",
"AB_Network_02.Packing PB.bFL_PneuQueueStopperErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuSideWingBottomErrorAdv_L",
"AB_Network_02.Packing PB.bFL_PneuSideWingBottomErrorAdv_R",
"AB_Network_02.Packing PB.bFL_PneuSideWingBottomErrorRet_L",
"AB_Network_02.Packing PB.bFL_PneuSideWingBottomErrorRet_R",
"AB_Network_02.Packing PB.bFL_PneuSideWingTopErrorAdv_L",
"AB_Network_02.Packing PB.bFL_PneuSideWingTopErrorRet_L",
"AB_Network_02.Packing PB.bFL_PneuStopperInfeedErrorRet",
"AB_Network_02.Packing PB.bFL_PneuStopperInfeedErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuTopWingCloseErrorAdv",
"AB_Network_02.Packing PB.bFL_PneuTopWingCloseErrorRet",
"AB_Network_02.Packing PB.bFL_QueueConveyorFeedbackError",
"AB_Network_02.Packing PB.bFL_SideWingBottomLeftErrorAdv",
"AB_Network_02.Packing PB.bFL_SideWingBottomRightErrorAdv",
"AB_Network_02.Packing PB.bFL_SolenoidDoorLock_IsOpen",
"AB_Network_02.Packing PB.CLEAR_Fault",
"AB_Network_02.Packing PB.Drive_Fault",
"AB_Network_02.Packing PB.HardwareOverTravelNegative",
"AB_Network_02.Packing PB.InstError_Fault",
"AB_Network_02.Packing PB.NotReady_Fault",
"AB_Network_02.Packing PB.Out_StopperRejectWeigher",
"AB_Network_02.Packing PB.RESET_Fault",
"AB_Network_02.Packing PB.Soft_Over_Torque_Limit",
"AB_Network_02.Packing PB.START_Fault",
"AB_Network_02.Packing PB.STOP_Fault",
"AB_Network_02.Packing PB.Machine Mode Operator",
"AB_Network_02.Packing PB.Machine Mode Program",
"AB_Network_02.Packing PB.Machine State Aborted",
"AB_Network_02.Packing PB.Machine State Aborting",
"AB_Network_02.Packing PB.Machine State Clearing",
"AB_Network_02.Packing PB.Machine State Idle",
"AB_Network_02.Packing PB.Machine State Resetting",
"AB_Network_02.Packing PB.Machine State Running",
"AB_Network_02.Packing PB.Machine State Starting",
"AB_Network_02.Packing PB.Machine State Stopped",
"AB_Network_02.Packing PB.Machine State Stopping",
"AB_Network_02.Packing PB.Hours Meter",
 "NET1_MBTCP.Filling PB.Alarm_ActiveStopReason",
 "NET1_MBTCP.Filling PB.Alarm_MashActiveStopReason",
// "NET1_MBTCP.Filling PB.DataValid",
// "NET1_MBTCP.Filling PB.Machine_Capacity",
// "NET1_MBTCP.Filling PB.Machine_MaxCapacity",
// "NET1_MBTCP.Filling PB.Packs_CounterIn_0",
// "NET1_MBTCP.Filling PB.Packs_CounterIn_1",
// "NET1_MBTCP.Filling PB.Packs_CounterOut_0",
// "NET1_MBTCP.Filling PB.Packs_CounterOut_1",
// "NET1_MBTCP.Filling PB.Packs_Reason1Waste_0",
// "NET1_MBTCP.Filling PB.Packs_Reason1Waste_1",
// "NET1_MBTCP.Filling PB.Packs_Reason2Waste_0",
// "NET1_MBTCP.Filling PB.Packs_Reason2Waste_1",
// "NET1_MBTCP.Filling PB.Packs_Reason3Waste_0",
// "NET1_MBTCP.Filling PB.Packs_Reason3Waste_1",
// "NET1_MBTCP.Filling PB.Packs_Reason4Waste_0",
// "NET1_MBTCP.Filling PB.Packs_Reason4Waste_1",
// "NET1_MBTCP.Filling PB.Recipe_Actived",
// "NET1_MBTCP.Filling PB.Recipe_Format",
// "NET1_MBTCP.Filling PB.VaporizerPressure_A",
// "NET1_MBTCP.Filling PB.VaporizerPressure_C",
// "NET1_MBTCP.Filling PB.VaporizerPressure_D",
// "NET1_MBTCP.Filling PB.Volume_Package_0",
// "NET1_MBTCP.Filling PB.Volume_Package_1",
// "NET1_MBTCP.Filling PB.Machine_Status_0",
// "NET1_MBTCP.Filling PB.Machine_Status_1",
// "NET1_MBTCP.Filling PB.Packs_TotWaste_0",
// "NET1_MBTCP.Filling PB.Packs_TotWaste_1",
// "NET1_MBTCP.Filling PB.PeroxideTankPressure",
// "NET1_MBTCP.Filling PB.VaporizerFlowrate_A",
// "NET1_MBTCP.Filling PB.VaporizerFlowrate_B",
// "NET1_MBTCP.Filling PB.VaporizerFlowrate_C",
// "NET1_MBTCP.Filling PB.VaporizerFlowrate_D",
// "NET1_MBTCP.Filling PB.VaporizerPressure_B",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A1",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A1",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A2",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A3",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A4",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A5",
// "NET1_MBTCP.Filling PB.VaporizerTemp_A6"
];

// Modified fetchOpcData function
async function fetchOpcData() {
    try {
        await client.connect(opcUrl);
        console.log("OPC UA client connected.");
        const session = await client.createSession();
        console.log("Session created.");

        for (const item of itemsToRead) {
            try {
                const nodeId = resolveNodeId(`ns=2;s=${item}`);
                const dataValue = await session.read({ nodeId, attributeId: AttributeIds.Value });
                const currentValue = dataValue.value.value;
                
                // Split the string by the dot (.)
                const parts = item.split('.');
                const machinename = parts[1];
                
                // Check if the value has changed
                if (previousValues[item] !== currentValue) {
                    // Insert the changed data into the database
                    await insertDataToMssql(item, currentValue, machinename);

                    
                }
                // Update the latest data
                latestOpcData[item] = { value: currentValue, machinename };
                previousValues[item] = currentValue; // Update previous value
                console.log(latestOpcData); //
            } catch (err) {
                console.error(`Error reading ${item}: ${err.message}`);
            }
        }

        console.log("Updated OPC UA data:", latestOpcData);

        await session.close();
        console.log("Session closed.");
    } catch (err) {
        console.error(`Error: ${err.message}`);
    } finally {
        await client.disconnect();
        console.log("OPC UA client disconnected.");
    }
}// Schedule the OPC data fetching every 5 seconds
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
        // Fetch the latest OPC data from the global variable
         const opcDataFromServer = Array.isArray(latestOpcData) ? latestOpcData : [];
	
        // Example type mapping (as in your code)
        const typeMapping = {
            "bFL_AirPressureLow": "Pressure Sensor",
            "bFL_AuxMCB_IsOpen": "Auxiliary Switch",
            "bFL_BoxAtInfeedCollatorJammed": "Jam Detection",
            "bFL_BoxAtPusherAtStation2": "Position Sensor",
            "bFL_BoxAtPusherQueueJammed": "Queue Sensor",
            "bFL_BufferConveyorFeedbackError": "Conveyor Feedback",
            "bFL_DoorSwitch_IsOpen" : "Door Switch Open",
            "bFL_EmergencyStop_IsOpen" : "Emergency Button Pressed",
            "bFL_ErrorVacuumCartonWhenOff" : "Vacuum Carton Disabled",
            "bFL_ErrorVacuumCartonWhenOn" : "Vacuum Carton Enabled",
            "bFL_HotmeltFaulted" : "Home Fault Error",
            "bFL_HotmeltNotReady" : "Home Not Ready",
            "bFL_InfeedBackConveyorFeedbackError" : "Infeed Back Conveyor Feedback Error",
            "bFL_InfeedConveyorFeedbackError" : "Infeed Conveyor Feedback Error",
            "bFL_PneuBackErrorAdv" : "Pneumatic Back Error Adv",
            "bFL_PneuBackErrorRet" : "Pneumatic Back Error Ret",
            "Packing PB.bFL_PneuBottomWingCloseLeftErrorAdv" : "Pneumatic Bottom Wing Close Left Error Adv",
            "bFL_PneuBottomWingCloseLeftErrorRet" : "Pneumatic Bottom Wing Close Left Error Ret",
            "bFL_PneuBottomWingCloseRightErrorAdv" : "Pneumatic Bottom Wing Close Right Error Adv",
            "bFL_PneuBottomWingCloseRightErrorRet" : "Pneumatic Bottom Wing Close Right Error Ret",
            "Packing PB.bFL_PneuBottomWingOpenLeftErrorAdv" : "Pneumatic Bottom Wing Open Left Error Adv",
            "bFL_PneuBottomWingOpenLeftErrorRet" : "Pneumatic Bottom Wing Open Left Error Ret",
            "bFL_PneuBottomWingOpenRightErrorAdv" : "Pneumatic Bottom Wing Open Right Error Adv",
            "bFL_PneuBottomWingOpenRightErrorRet" : "Pneumatic Bottom Wing Open Right Error Ret",
            "bFL_PneuBridgeErrorAdv" : "Pneumatic Bridge Error Adv",
            "bFL_PneuBridgeErrorRet" : "Pneumatic Bridge Error Ret",
            // Add your additional type mappings here...
        };

        // Map the OPC data with type and value
        const opcData = opcDataFromServer.map(item => {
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

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
