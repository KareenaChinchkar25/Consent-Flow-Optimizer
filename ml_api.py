from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
from catboost import CatBoostRegressor
import numpy as np

app = Flask(__name__)
CORS(app)

class RiskPredictor:
    def __init__(self):
        self.model = CatBoostRegressor()
        self.model.load_model('models/consent_risk_model.cbm')
        self.categorical_columns = joblib.load('models/categorical_columns.pkl')
        self.feature_order = joblib.load('models/feature_order.pkl')
        
        # Load label encoders
        self.label_encoders = {}
        for col in self.categorical_columns:
            self.label_encoders[col] = joblib.load(f'models/label_encoder_{col}.pkl')
    
    def predict_risk(self, consent_data):
        try:
            # Create DataFrame with correct feature order
            input_data = {}
            for feature in self.feature_order:
                if feature in consent_data:
                    input_data[feature] = [consent_data[feature]]
                else:
                    input_data[feature] = [0]  # Default value
            
            df = pd.DataFrame(input_data)
            
            # Apply label encoding to categorical features
            for col in self.categorical_columns:
                if col in df.columns:
                    # Handle unseen labels
                    unique_labels = set(self.label_encoders[col].classes_)
                    df[col] = df[col].apply(lambda x: x if x in unique_labels else 'unknown')
                    df[col] = self.label_encoders[col].transform(df[col].astype(str))
            
            # Predict risk score
            prediction = self.model.predict(df)[0]
            return min(max(prediction, 0), 100)  # Ensure between 0-100
            
        except Exception as e:
            print(f"Prediction error: {e}")
            return 50  # Default medium risk

predictor = RiskPredictor()

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        risk_score = predictor.predict_risk(data)
        return jsonify({
            'risk_score': round(risk_score, 2),
            'risk_level': 'High' if risk_score > 70 else 'Medium' if risk_score > 30 else 'Low'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ML API is running'})

if __name__ == '__main__':
    print("🤖 ML API Server starting on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)