from pathlib import Path
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score

# -----------------------------------
# PROJECT PATHS
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
DEFAULT_DATASET = DATASET_DIR / "student_career_data_10_features_extended.csv"
MODEL_PATH = BASE_DIR / "models" / "career_model.pkl"

if DEFAULT_DATASET.exists():
    DATASET_PATH = DEFAULT_DATASET
else:
    csv_files = sorted(DATASET_DIR.glob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No CSV file found in: {DATASET_DIR}")
    DATASET_PATH = csv_files[0]

FEATURES = [
    "python",
    "java",
    "cpp",
    "machine_learning",
    "data_science",
    "web_development",
    "database_management",
    "ui_ux",
    "communication",
    "problem_solving",
]
TARGET = "career_role"


def train():
    print(f"Using dataset: {DATASET_PATH}")
    df = pd.read_csv(DATASET_PATH)

    X = df[FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("classifier", RandomForestClassifier(
            n_estimators=200,
            random_state=42,
            n_jobs=-1
        )),
    ])

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Validation Accuracy: {acc:.4f}")
    print("Model feature names:", list(pipeline.feature_names_in_))

    saved_data = {
        "model": pipeline,
        "features": FEATURES,
    }
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(saved_data, MODEL_PATH)
    print(f"Model saved successfully to {MODEL_PATH}")


if __name__ == "__main__":
    train()