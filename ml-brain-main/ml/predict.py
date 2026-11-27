# ============================================================
# predict.py
# Purpose: Load the saved model, receive patient data from
#          Node.js via stdin as JSON, run prediction, and
#          print the result as JSON to stdout.
# ============================================================

import sys
import json
import joblib
import numpy as np
import os

# ----------------------------------------------------------
# STEP 1: Read input JSON from stdin
# ----------------------------------------------------------
# Node.js will pass the patient data by writing JSON to
# this script's stdin (standard input).
try:
    raw_input = sys.stdin.read()
    patient_data = json.loads(raw_input)
except Exception as e:
    # If we can't read input, print error JSON and exit
    print(json.dumps({"success": False, "error": f"Could not read input: {str(e)}"}))
    sys.exit(1)

# ----------------------------------------------------------
# STEP 2: Load the saved model and encoders
# ----------------------------------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "stroke_model.pkl")

try:
    saved_data = joblib.load(MODEL_PATH)
except FileNotFoundError:
    print(json.dumps({
        "success": False,
        "error": "Model file not found. Please run train_model.py first."
    }))
    sys.exit(1)

pipeline        = saved_data["pipeline"]
label_encoders  = saved_data["label_encoders"]
feature_columns = saved_data["feature_columns"]
bmi_median      = saved_data["bmi_median"]

# ----------------------------------------------------------
# STEP 3: Preprocess the incoming patient data
# ----------------------------------------------------------
# Apply the SAME preprocessing steps used during training.

# Categorical columns that need label encoding
categorical_columns = [
    "gender",
    "ever_married",
    "work_type",
    "Residence_type",
    "smoking_status"
]

try:
    # Handle missing BMI (fill with training median)
    if patient_data.get("bmi") is None or patient_data.get("bmi") == "":
        patient_data["bmi"] = bmi_median

    # Encode categorical columns using the saved label encoders
    for col in categorical_columns:
        value = patient_data[col]
        le = label_encoders[col]

        # Handle unseen labels gracefully
        if value not in le.classes_:
            # Use the first known class as a fallback
            value = le.classes_[0]

        patient_data[col] = int(le.transform([value])[0])

    # Build the feature array in the correct column order
    feature_values = [float(patient_data[col]) for col in feature_columns]
    X = np.array(feature_values).reshape(1, -1)

except KeyError as e:
    print(json.dumps({"success": False, "error": f"Missing field: {str(e)}"}))
    sys.exit(1)
except Exception as e:
    print(json.dumps({"success": False, "error": f"Preprocessing error: {str(e)}"}))
    sys.exit(1)

# ----------------------------------------------------------
# STEP 4: Make prediction
# ----------------------------------------------------------
try:
    prediction  = int(pipeline.predict(X)[0])           # 0 or 1
    probability = float(pipeline.predict_proba(X)[0][1]) # probability of stroke (class 1)

    # Round probability to 4 decimal places
    probability = round(probability, 4)

    # Print result as JSON — Node.js will read this from stdout
    result = {
        "success": True,
        "prediction": prediction,
        "probability": probability
    }
    print(json.dumps(result))

except Exception as e:
    print(json.dumps({"success": False, "error": f"Prediction error: {str(e)}"}))
    sys.exit(1)
