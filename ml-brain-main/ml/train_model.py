# ============================================================
# train_model.py
# Purpose: Load dataset, preprocess it, train a Logistic
#          Regression model, evaluate it, and save it to disk.
# ============================================================

import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
import joblib
import os

# ----------------------------------------------------------
# STEP 1: Load the dataset
# ----------------------------------------------------------
# Make sure you have placed the CSV file inside ml/dataset/
DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "healthcare-dataset-stroke-data.csv")

print("Loading dataset from:", DATASET_PATH)
df = pd.read_csv(DATASET_PATH)

print(f"Dataset shape: {df.shape}")
print(df.head(3))

# ----------------------------------------------------------
# STEP 2: Remove the 'id' column if it exists
# ----------------------------------------------------------
if "id" in df.columns:
    df.drop(columns=["id"], inplace=True)
    print("Dropped 'id' column.")

# ----------------------------------------------------------
# STEP 3: Handle missing BMI values
# ----------------------------------------------------------
# Fill missing BMI values with the median BMI of the dataset
bmi_median = df["bmi"].median()
df["bmi"].fillna(bmi_median, inplace=True)
print(f"Missing BMI values filled with median: {bmi_median:.2f}")

# ----------------------------------------------------------
# STEP 4: Convert categorical columns to numerical values
# ----------------------------------------------------------
# We use LabelEncoder to convert text labels to numbers.
# We will save the encoders so we can use the same mapping
# when making predictions later.

categorical_columns = [
    "gender",
    "ever_married",
    "work_type",
    "Residence_type",
    "smoking_status"
]

label_encoders = {}   # dictionary to store one encoder per column

for col in categorical_columns:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    label_encoders[col] = le
    print(f"Encoded '{col}': classes -> {list(le.classes_)}")

# ----------------------------------------------------------
# STEP 5: Separate features (X) and target (y)
# ----------------------------------------------------------
X = df.drop(columns=["stroke"])   # everything except the target
y = df["stroke"]                   # the target column

print(f"\nFeatures shape : {X.shape}")
print(f"Target distribution:\n{y.value_counts()}")

# ----------------------------------------------------------
# STEP 6: Split data into training and testing sets
# ----------------------------------------------------------
# 80% training, 20% testing, random_state for reproducibility
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"\nTraining samples : {len(X_train)}")
print(f"Testing  samples : {len(X_test)}")

# ----------------------------------------------------------
# STEP 7 & 8: Build a Pipeline (Scaler + Logistic Regression)
# ----------------------------------------------------------
# class_weight="balanced" handles class imbalance automatically.
# StandardScaler normalizes the feature values.
pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(
        class_weight="balanced",   # handles imbalanced dataset
        max_iter=1000,             # enough iterations to converge
        random_state=42
    ))
])

print("\nTraining the model...")
pipeline.fit(X_train, y_train)
print("Training complete!")

# ----------------------------------------------------------
# STEP 9: Evaluate the model
# ----------------------------------------------------------
y_pred = pipeline.predict(X_test)

accuracy  = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred, zero_division=0)
recall    = recall_score(y_test, y_pred, zero_division=0)
f1        = f1_score(y_test, y_pred, zero_division=0)

print("\n========== Model Evaluation ==========")
print(f"Accuracy  : {accuracy:.4f}")
print(f"Precision : {precision:.4f}")
print(f"Recall    : {recall:.4f}")
print(f"F1-Score  : {f1:.4f}")
print("======================================\n")

# ----------------------------------------------------------
# STEP 10: Save the model and encoders using Joblib
# ----------------------------------------------------------
# We save both the pipeline (scaler + model) and the
# label_encoders so predict.py can use the same setup.
save_data = {
    "pipeline": pipeline,
    "label_encoders": label_encoders,
    "feature_columns": list(X.columns),
    "bmi_median": bmi_median
}

MODEL_PATH = os.path.join(os.path.dirname(__file__), "stroke_model.pkl")
joblib.dump(save_data, MODEL_PATH)
print(f"Model saved to: {MODEL_PATH}")
print("Done! You can now start the backend server.")
