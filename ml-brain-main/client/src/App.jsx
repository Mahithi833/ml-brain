// ============================================================
// App.jsx  —  Root component
// Purpose : Renders the page header, the prediction form, and
//            the footer.
// ============================================================

import "./App.css";
import PredictionForm from "./components/PredictionForm";

function App() {
  return (
    <div className="app">

      {/* ---- Page Header ---- */}
      <header className="app-header">
        <span className="header-icon">🧠</span>
        <h1>Brain Stroke Prediction</h1>
        <p>
          Enter patient details below to predict stroke risk using a
          Machine Learning model trained on medical data.
        </p>
      </header>

      {/* ---- Main Content ---- */}
      <main className="main-container">
        <PredictionForm />
      </main>

      {/* ---- Footer ---- */}
      <footer className="app-footer">
        <p>Built with React · Node.js · Python (Scikit-learn) · Logistic Regression</p>
      </footer>

    </div>
  );
}

export default App;
