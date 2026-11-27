// ============================================================
// PredictionForm.jsx
// Purpose: A form that collects all patient information and
//          calls the backend API when submitted.
// ============================================================

import React, { useState } from "react";
import axios from "axios";
import ResultCard from "./ResultCard";

// The URL of our Express backend
const API_URL = "http://localhost:5000/api/predict";

// Initial empty form state
const initialFormState = {
  gender: "",
  age: "",
  hypertension: "",
  heart_disease: "",
  ever_married: "",
  work_type: "",
  Residence_type: "",
  avg_glucose_level: "",
  bmi: "",
  smoking_status: "",
};

function PredictionForm() {
  // formData holds all the input values
  const [formData, setFormData]   = useState(initialFormState);

  // loading = true while waiting for API response
  const [loading, setLoading]     = useState(false);

  // result stores the prediction response from the server
  const [result, setResult]       = useState(null);

  // error stores any error message to show the user
  const [error, setError]         = useState(null);

  // ----------------------------------------------------------
  // Handle input changes: update formData whenever the user
  // types in a field or selects an option.
  // ----------------------------------------------------------
  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear previous result and error when user changes input
    setResult(null);
    setError(null);
  }

  // ----------------------------------------------------------
  // Handle form submission: send data to Express API
  // ----------------------------------------------------------
  async function handleSubmit(event) {
    event.preventDefault(); // prevent page refresh

    setLoading(true);
    setResult(null);
    setError(null);

    // Convert numeric string fields to actual numbers
    // (React form inputs always return strings)
    const payload = {
      gender:            formData.gender,
      age:               Number(formData.age),
      hypertension:      Number(formData.hypertension),
      heart_disease:     Number(formData.heart_disease),
      ever_married:      formData.ever_married,
      work_type:         formData.work_type,
      Residence_type:    formData.Residence_type,
      avg_glucose_level: Number(formData.avg_glucose_level),
      bmi:               Number(formData.bmi),
      smoking_status:    formData.smoking_status,
    };

    try {
      // Send POST request to the backend using Axios
      const response = await axios.post(API_URL, payload);
      setResult(response.data);
    } catch (err) {
      // Handle errors — show a user-friendly message
      if (err.response) {
        // Server responded with an error status code
        setError(
          err.response.data?.error ||
          err.response.data?.details?.join(", ") ||
          "Server returned an error."
        );
      } else if (err.request) {
        // Request was sent but no response received (server down?)
        setError(
          "Cannot connect to the server. Make sure the backend is running on port 5000."
        );
      } else {
        setError("An unexpected error occurred: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------------------------------------
  // Render the form
  // ----------------------------------------------------------
  return (
    <div>
      {/* ---- Patient Data Form ---- */}
      <div className="card">
        <h2 className="card-title">
          📋 Patient Information
        </h2>

        <form onSubmit={handleSubmit} id="prediction-form">
          <div className="form-grid">

            {/* Gender */}
            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Age */}
            <div className="form-group">
              <label htmlFor="age">Age (years)</label>
              <input
                id="age"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g. 45"
                min="0"
                max="120"
                required
              />
            </div>

            {/* Hypertension */}
            <div className="form-group">
              <label htmlFor="hypertension">Hypertension</label>
              <select
                id="hypertension"
                name="hypertension"
                value={formData.hypertension}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="0">No (0)</option>
                <option value="1">Yes (1)</option>
              </select>
            </div>

            {/* Heart Disease */}
            <div className="form-group">
              <label htmlFor="heart_disease">Heart Disease</label>
              <select
                id="heart_disease"
                name="heart_disease"
                value={formData.heart_disease}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="0">No (0)</option>
                <option value="1">Yes (1)</option>
              </select>
            </div>

            {/* Ever Married */}
            <div className="form-group">
              <label htmlFor="ever_married">Ever Married</label>
              <select
                id="ever_married"
                name="ever_married"
                value={formData.ever_married}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            {/* Work Type */}
            <div className="form-group">
              <label htmlFor="work_type">Work Type</label>
              <select
                id="work_type"
                name="work_type"
                value={formData.work_type}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="Private">Private</option>
                <option value="Self-employed">Self-employed</option>
                <option value="Govt_job">Government Job</option>
                <option value="children">Children</option>
                <option value="Never_worked">Never Worked</option>
              </select>
            </div>

            {/* Residence Type */}
            <div className="form-group">
              <label htmlFor="Residence_type">Residence Type</label>
              <select
                id="Residence_type"
                name="Residence_type"
                value={formData.Residence_type}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="Urban">Urban</option>
                <option value="Rural">Rural</option>
              </select>
            </div>

            {/* Average Glucose Level */}
            <div className="form-group">
              <label htmlFor="avg_glucose_level">Avg. Glucose Level (mg/dL)</label>
              <input
                id="avg_glucose_level"
                type="number"
                name="avg_glucose_level"
                value={formData.avg_glucose_level}
                onChange={handleChange}
                placeholder="e.g. 106.0"
                step="0.01"
                min="0"
                required
              />
            </div>

            {/* BMI */}
            <div className="form-group">
              <label htmlFor="bmi">BMI</label>
              <input
                id="bmi"
                type="number"
                name="bmi"
                value={formData.bmi}
                onChange={handleChange}
                placeholder="e.g. 28.7"
                step="0.1"
                min="0"
                required
              />
            </div>

            {/* Smoking Status */}
            <div className="form-group">
              <label htmlFor="smoking_status">Smoking Status</label>
              <select
                id="smoking_status"
                name="smoking_status"
                value={formData.smoking_status}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                <option value="never smoked">Never Smoked</option>
                <option value="formerly smoked">Formerly Smoked</option>
                <option value="smokes">Smokes</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>

          </div>

          {/* Submit Button */}
          <button
            id="predict-btn"
            type="submit"
            className="predict-btn"
            disabled={loading}
          >
            {loading ? "⏳ Predicting..." : "🔍 Predict Stroke Risk"}
          </button>
        </form>
      </div>

      {/* ---- Loading Spinner ---- */}
      {loading && (
        <div className="card loading-state">
          <div className="spinner"></div>
          <p>Analyzing patient data with the ML model...</p>
        </div>
      )}

      {/* ---- Error Message ---- */}
      {error && !loading && (
        <div className="card">
          <div className="error-box">
            <span className="error-icon">⚠️</span>
            <div>
              <strong>Error:</strong> {error}
            </div>
          </div>
        </div>
      )}

      {/* ---- Prediction Result ---- */}
      {result && !loading && (
        <ResultCard result={result} />
      )}
    </div>
  );
}

export default PredictionForm;
