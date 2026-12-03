from flask import Flask, render_template, request, jsonify
from pathlib import Path
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)

# -----------------------------------
# PROJECT PATHS
# -----------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "career_model.pkl"

model = None
model_features = None


# -----------------------------------
# LOAD TRAINED MODEL
# -----------------------------------

def load_model():
    global model, model_features

    try:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model not found: {MODEL_PATH}"
            )

        saved_data = joblib.load(MODEL_PATH)

        # Model is saved as a dictionary by train_model.py
        if isinstance(saved_data, dict):
            model = saved_data["model"]
            model_features = saved_data["features"]
        else:
            model = saved_data
            if hasattr(model, "feature_names_in_"):
                model_features = list(model.feature_names_in_)
            else:
                raise ValueError(
                    "Model feature names are missing. Retrain using models/train_model.py."
                )

        print("Random Forest model loaded successfully!")
        print("Model features:", model_features)

    except Exception as e:
        model = None
        model_features = None
        print("Model loading error:", str(e))


load_model()


# -----------------------------------
# FRONTEND ROUTES
# -----------------------------------

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/assessment")
def assessment():
    return render_template("assessment.html")


@app.route("/results")
def results():
    return render_template("results.html")


@app.route("/career-details")
def career_details():
    return render_template("career_details.html")


@app.route("/login")
def login():
    return render_template("login.html")


# -----------------------------------
# PREDICTION API
# -----------------------------------

@app.route("/predict", methods=["GET", "POST"])
def predict():

    if request.method == "GET":
        return jsonify({
            "success": True,
            "message": "Career Fit AI API is working."
        })

    if model is None or model_features is None:
        return jsonify({
            "success": False,
            "error": "Model not loaded. Check models/career_model.pkl."
        }), 503

    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "error": "Invalid JSON data."
            }), 400

        # Support nested input as well as direct JSON
        if isinstance(data.get("input"), dict):
            data = data["input"]

        # Training feature : Frontend input aliases (supports both 10-feature and legacy names)
        feature_aliases = {
            "python": ["python", "python_score"],
            "java": ["java", "java_score"],
            "cpp": ["cpp", "c++", "cpp_score"],
            "machine_learning": ["machine_learning", "machine_learning_score"],
            "data_science": ["data_science", "data_analysis", "data_analysis_score"],
            "web_development": ["web_development", "web_dev_score"],
            "database_management": ["database_management", "database_mgmt_score"],
            "ui_ux": ["ui_ux", "ui_ux_design", "ui_ux_score"],
            "communication": ["communication", "communication_skills", "communication_score"],
            "problem_solving": ["problem_solving", "problem_solving_score"],
            # Legacy keys kept for backward compatibility
            "cgpa": ["cgpa"],
            "python_score": ["python", "python_score"],
            "java_score": ["java", "java_score"],
            "web_dev_score": ["web_development", "web_dev_score"],
            "data_analysis_score": ["data_science", "data_analysis", "data_analysis_score"],
            "machine_learning_score": ["machine_learning", "machine_learning_score"],
            "database_mgmt_score": ["database_management", "database_mgmt_score"],
            "cybersecurity_score": ["cybersecurity", "cybersecurity_score"],
            "ui_ux_score": ["ui_ux", "ui_ux_design", "ui_ux_score"],
            "cloud_computing_score": ["cloud_computing", "cloud_computing_score"],
            "communication_score": ["communication", "communication_skills", "communication_score"],
            "problem_solving_score": ["problem_solving", "problem_solving_score"],
            "teamwork_score": ["teamwork", "teamwork_score"],
            "analytical_thinking_score": ["analytical_thinking", "analytical_thinking_score"],
        }

        model_input = {}

        for feature in model_features:

            aliases = feature_aliases.get(feature, [feature])

            value = None

            for alias in aliases:
                if alias in data:
                    value = data[alias]
                    break

            # Optional fields not supplied by frontend
            # are left missing for the trained imputer.
            if value is None:
                if feature in [
                    "cybersecurity_score",
                    "cloud_computing_score",
                    "teamwork_score",
                    "analytical_thinking_score",
                    "cgpa"
                ]:
                    model_input[feature] = np.nan
                    continue

                return jsonify({
                    "success": False,
                    "error": f"Missing input: {feature}"
                }), 400

            try:
                value = float(value)
            except (ValueError, TypeError):
                return jsonify({
                    "success": False,
                    "error": f"Invalid value for {feature}"
                }), 400

            if not np.isfinite(value):
                return jsonify({
                    "success": False,
                    "error": f"Invalid numeric value: {feature}"
                }), 400

            if not 0 <= value <= 10:
                return jsonify({
                    "success": False,
                    "error": f"{feature} must be between 0 and 10."
                }), 400

            model_input[feature] = value

        # DataFrame with exact training column names and order
        input_df = pd.DataFrame(
            [model_input],
            columns=model_features
        )

        # Predict career probabilities
        probabilities = model.predict_proba(input_df)[0]

        if hasattr(model, "named_steps") and "classifier" in model.named_steps:
            classes = model.named_steps["classifier"].classes_
        else:
            classes = model.classes_

        # Top three career recommendations
        top_indices = np.argsort(probabilities)[::-1][:3]

        recommendations = []

        for index in top_indices:
            recommendations.append({
                "career": str(classes[index]),
                "probability": round(
                    float(probabilities[index]), 4
                ),
                "percentage": round(
                    float(probabilities[index]) * 100, 2
                )
            })

        return jsonify({
            "success": True,
            "message": "Career prediction completed successfully.",
            "recommendations": recommendations,
            "predictions": recommendations
        }), 200

    except Exception as e:
        app.logger.exception("Prediction error")

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# -----------------------------------
# ERROR HANDLING
# -----------------------------------

@app.errorhandler(404)
def page_not_found(error):
    return jsonify({
        "success": False,
        "error": "Requested page or API route was not found."
    }), 404


# -----------------------------------
# RUN APPLICATION
# -----------------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )