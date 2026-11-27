# 🧠 Brain Stroke Prediction

A beginner-friendly full-stack Machine Learning project that predicts stroke risk using **Logistic Regression**.

> **Disclaimer:** This project is for **educational purposes only** and is **not a medical diagnosis tool**.

---

## 📁 Project Structure

```
ml-brain/
│
├── client/              ← React + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── PredictionForm.jsx
│       │   └── ResultCard.jsx
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── server/              ← Node.js + Express backend
│   ├── index.js
│   └── package.json
│
├── ml/                  ← Python ML model
│   ├── dataset/         ← Place your CSV file here
│   ├── train_model.py
│   ├── predict.py
│   ├── requirements.txt
│   └── stroke_model.pkl ← Created after training
│
└── README.md
```

---

## ⚙️ Prerequisites

Make sure these are installed on your computer:

| Tool | Version | Check command |
|------|---------|---------------|
| Node.js | 18+ | `node -v` |
| npm | 9+ | `npm -v` |
| Python | 3.8+ | `python --version` |
| pip | latest | `pip --version` |

---



## 🌊 Complete Project Flow

```
User fills form in React
        ↓
React collects form data
        ↓
Axios sends POST request to http://localhost:5000/api/predict
        ↓
Express server receives the request
        ↓
Express validates the data
        ↓
Express spawns Python: python predict.py
        ↓
Python reads patient data from stdin (as JSON)
        ↓
Python loads stroke_model.pkl
        ↓
Python preprocesses the data (same as training)
        ↓
Logistic Regression predicts stroke probability
        ↓
Python prints result JSON to stdout
        ↓
Express reads the result and sends it back to React
        ↓
React displays: "Higher/Lower Predicted Stroke Risk" + probability %
```

---


