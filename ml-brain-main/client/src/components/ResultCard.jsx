// ============================================================
// ResultCard.jsx
// Purpose: Display the prediction result returned by the API.
//          Shows risk level, probability bar, and disclaimer.
// ============================================================

import React from "react";

function ResultCard({ result }) {
  // result contains: { success, prediction, probability }

  // prediction = 0 means lower risk, 1 means higher risk
  const isHighRisk = result.prediction === 1;

  // Convert probability (0.0 to 1.0) into a percentage
  const probabilityPercent = (result.probability * 100).toFixed(1);

  return (
    <div>
      {/* ---- Risk Result Card ---- */}
      <div className={`result-card ${isHighRisk ? "high-risk" : "low-risk"}`}>

        {/* Icon */}
        <span className="result-icon">
          {isHighRisk ? "⚠️" : "✅"}
        </span>

        {/* Risk Label */}
        <div className="result-label">
          {isHighRisk
            ? "Higher Predicted Stroke Risk"
            : "Lower Predicted Stroke Risk"}
        </div>

        {/* Probability Bar */}
        <div className="probability-section">
          <p>Stroke Probability</p>

          <div className="probability-bar-container">
            <div
              className={`probability-bar ${isHighRisk ? "high" : "low"}`}
              style={{ width: `${probabilityPercent}%` }}
            ></div>
          </div>

          <div className="probability-value">
            {probabilityPercent}%
          </div>
        </div>

        {/* Disclaimer */}
        <div className="disclaimer">
          <span className="disclaimer-icon">ℹ️</span>
          <span>
            This prediction is for <strong>educational purposes only</strong> and
            is <strong>not a medical diagnosis</strong>. Please consult a qualified
            healthcare professional for medical advice.
          </span>
        </div>

      </div>
    </div>
  );
}

export default ResultCard;
