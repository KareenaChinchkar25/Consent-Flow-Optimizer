# ==========================================
# 📦 Import Libraries
# ==========================================
import pandas as pd
from catboost import CatBoostRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib
import numpy as np
import os

# Create models directory if not exists
os.makedirs('models', exist_ok=True)

# ==========================================
# 📂 Load Training Dataset
# ==========================================
print("📂 Loading dataset...")
df = pd.read_excel("data/Dataset_training.xlsx")

# ==========================================
# 🧩 Data Preprocessing
# ==========================================
print("🧩 Preprocessing data...")

# Drop ID / long string columns
drop_cols = ['consentId', 'consentString']
df = df.drop(columns=[col for col in drop_cols if col in df.columns])

# Handle datetime columns
if 'grantedOn' in df.columns:
    df['grantedOn'] = pd.to_datetime(df['grantedOn'])
    df['grantedOn_year'] = df['grantedOn'].dt.year
    df['grantedOn_month'] = df['grantedOn'].dt.month
    df['grantedOn_day'] = df['grantedOn'].dt.day
    df = df.drop(columns=['grantedOn'])

# Convert 'dataFlow' from list string to count of 3rd parties
df['dataFlow'] = df['dataFlow'].apply(lambda x: len(eval(x)) if isinstance(x, str) else 0)

# Generate mock target 'risk_score' if not present
if 'risk_score' not in df.columns:
    print("🎯 Generating risk scores...")
    def base_risk(row):
        score = 0
        if row['platform'] in ['Android', 'Web']: score += 20
        if 'Advertising' in str(row['category']): score += 30
        if row['dataFlow'] > 1: score += 20
        if 'retention_months' in df.columns and row['retention_months'] > 12: score += 10
        if row['status'] == 'Granted': score += 10
        return min(score, 100)
    df['risk_score'] = df.apply(base_risk, axis=1)

# Identify categorical columns
cat_cols = ["website", "platform", "permission", "category", "purpose", "status"]
existing_cat_cols = [col for col in cat_cols if col in df.columns]

# Label encode categorical columns
for col in existing_cat_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str))
    joblib.dump(le, f"models/label_encoder_{col}.pkl")

# Ensure all remaining columns are numerical
for col in df.select_dtypes(include=['object']).columns:
    if col != 'risk_score':
        df[col] = LabelEncoder().fit_transform(df[col].astype(str))

# ==========================================
# ✂️ Split Dataset
# ==========================================
X = df.drop(columns=['risk_score'])
y = df['risk_score']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Get indices of categorical columns for CatBoost
cat_indices = [X_train.columns.get_loc(col) for col in existing_cat_cols if col in X_train.columns]

print(f"📊 Training features: {X_train.shape}")
print(f"🔠 Categorical features: {existing_cat_cols}")

# ==========================================
# 🚀 Train CatBoost Model
# ==========================================
print("🚀 Training CatBoost model...")
model = CatBoostRegressor(
    iterations=300,
    depth=6,
    learning_rate=0.1,
    loss_function='RMSE',
    verbose=True,
    random_state=42
)

model.fit(X_train, y_train, cat_features=cat_indices, eval_set=(X_test, y_test))

# ==========================================
# 📊 Evaluate Model
# ==========================================
train_score = model.score(X_train, y_train)
test_score = model.score(X_test, y_test)
print(f"✅ Model trained successfully!")
print(f"📈 Train R² score: {train_score:.4f}")
print(f"📊 Test R² score: {test_score:.4f}")

# ==========================================
# 💾 Save Trained Model & Metadata
# ==========================================
model.save_model("models/consent_risk_model.cbm")
joblib.dump(existing_cat_cols, "models/categorical_columns.pkl")
joblib.dump(list(X.columns), "models/feature_order.pkl")

print("💾 Model trained and saved in 'models/' folder")