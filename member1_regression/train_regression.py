"""Member 1 — Academic outcome prediction (regression).
Predicts 2nd-semester grade from enrolment + 1st-semester features.
Compares Ridge, Random Forest and HistGradientBoosting with MAE/RMSE/R2.
Run from project root: python member1_regression/train_regression.py
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import joblib, numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from common import FEATURES, load

df = load()
df = df[df['Curricular units 2nd sem (enrolled)'] > 0]  # grade is defined
X, y = df[FEATURES], df['Curricular units 2nd sem (grade)']
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42)
models = {
    'Ridge': make_pipeline(StandardScaler(), Ridge(alpha=1.0)),
    'RandomForest': RandomForestRegressor(300, random_state=42, n_jobs=-1),
    'HistGradientBoosting': HistGradientBoostingRegressor(random_state=42),
}
results = {}
for name, model in models.items():
    model.fit(Xtr, ytr)
    pred = model.predict(Xte)
    results[name] = {
        'MAE': round(float(mean_absolute_error(yte, pred)), 3),
        'RMSE': round(float(mean_squared_error(yte, pred) ** 0.5), 3),
        'R2': round(float(r2_score(yte, pred)), 3),
    }
    print(name, results[name])
Path('models').mkdir(exist_ok=True)
joblib.dump(models['Ridge'], 'models/regression_ridge.joblib')
json.dump(results, open('models/regression_metrics.json', 'w'), indent=2)
print('Saved models/regression_ridge.joblib (interpretable, used by dashboard)')
