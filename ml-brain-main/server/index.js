// ============================================================
// index.js  — Express Backend Server
// Purpose  : Receive patient data from React, call Python
//            predict.py, and return the prediction result.
// ============================================================

const express = require("express");
const cors    = require("cors");
const { spawn } = require("child_process"); // built-in Node.js module
const path    = require("path");

const app  = express();
const PORT = 5000;

// ----------------------------------------------------------
// Middleware
// ----------------------------------------------------------
// Allow requests from React (running on a different port)
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// ----------------------------------------------------------
// Helper: validate the incoming patient data
// ----------------------------------------------------------
function validatePatientData(data) {
  const requiredFields = [
    "gender",
    "age",
    "hypertension",
    "heart_disease",
    "ever_married",
    "work_type",
    "Residence_type",
    "avg_glucose_level",
    "bmi",
    "smoking_status"
  ];

  const errors = [];

  for (const field of requiredFields) {
    // Check field exists and is not empty string
    if (data[field] === undefined || data[field] === null || data[field] === "") {
      errors.push(`Missing or empty field: ${field}`);
    }
  }

  // Extra numeric validations
  if (data.age !== undefined && (isNaN(data.age) || data.age < 0 || data.age > 120)) {
    errors.push("Age must be a number between 0 and 120.");
  }
  if (data.avg_glucose_level !== undefined && isNaN(data.avg_glucose_level)) {
    errors.push("avg_glucose_level must be a number.");
  }
  if (data.bmi !== undefined && isNaN(data.bmi)) {
    errors.push("bmi must be a number.");
  }
  if (![0, 1].includes(Number(data.hypertension))) {
    errors.push("hypertension must be 0 or 1.");
  }
  if (![0, 1].includes(Number(data.heart_disease))) {
    errors.push("heart_disease must be 0 or 1.");
  }

  return errors;
}

// ----------------------------------------------------------
// POST /api/predict
// ----------------------------------------------------------
app.post("/api/predict", (req, res) => {
  const patientData = req.body;

  // 1. Validate the incoming data
  const validationErrors = validatePatientData(patientData);
  if (validationErrors.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: validationErrors
    });
  }

  // 2. Path to the Python predict.py script
  const pythonScriptPath = path.join(__dirname, "..", "ml", "predict.py");

  // 3. Detect Python command (try "python" on Windows, "python3" on Mac/Linux)
  const pythonCommand = process.platform === "win32" ? "python" : "python3";

  // 4. Spawn the Python process
  //    We use spawn() so we can write data to stdin and read from stdout
  const pythonProcess = spawn(pythonCommand, [pythonScriptPath]);

  let outputData  = "";   // collects Python's stdout
  let errorOutput = "";   // collects Python's stderr (error messages)

  // 5. Send patient data to Python's stdin as JSON
  pythonProcess.stdin.write(JSON.stringify(patientData));
  pythonProcess.stdin.end();  // close stdin so Python knows input is done

  // 6. Collect Python stdout (the prediction result)
  pythonProcess.stdout.on("data", (data) => {
    outputData += data.toString();
  });

  // 7. Collect Python stderr (for debugging if something goes wrong)
  pythonProcess.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  // 8. When Python script finishes, parse the result
  pythonProcess.on("close", (exitCode) => {
    if (exitCode !== 0) {
      console.error("Python script error:", errorOutput);
      return res.status(500).json({
        success: false,
        error: "Python script failed.",
        details: errorOutput
      });
    }

    // Parse the JSON output from Python
    try {
      const result = JSON.parse(outputData.trim());
      return res.status(200).json(result);
    } catch (parseError) {
      console.error("Failed to parse Python output:", outputData);
      return res.status(500).json({
        success: false,
        error: "Could not parse prediction result.",
        rawOutput: outputData
      });
    }
  });

  // Handle spawn errors (e.g., Python not installed)
  pythonProcess.on("error", (err) => {
    console.error("Failed to start Python:", err.message);
    return res.status(500).json({
      success: false,
      error: `Could not start Python. Make sure Python is installed. Details: ${err.message}`
    });
  });
});

// ----------------------------------------------------------
// Health check endpoint
// ----------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "Server is running", port: PORT });
});

// ----------------------------------------------------------
// Start the server
// ----------------------------------------------------------
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
  console.log(`   POST /api/predict  — to get a stroke prediction`);
  console.log(`   GET  /api/health   — to check server status`);
});
