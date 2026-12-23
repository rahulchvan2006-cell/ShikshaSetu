"""Member 2 — Student outcome classification.
Dropout / Enrolled / Graduate from enrolment + 1st-semester features only
(early warning, no 2nd-semester leakage). Class imbalance handled with
balanced weights; dropout recall/F1 prioritised over raw accuracy.
Run from project root: python member2_classification/train_classifier.py
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import joblib
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from common import FEATURES, LABELS, load

df = load()
X, y = df[FEATURES], df['Target']
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
models = {
    'LogisticRegression': make_pipeline(StandardScaler(),
        LogisticRegression(max_iter=2000, class_weight='balanced')),
    'RandomForest': RandomForestClassifier(400, random_state=42, n_jobs=-1,
        class_weight='balanced_subsample'),
    'HistGradientBoosting': HistGradientBoostingClassifier(random_state=42),
}
report = {}
for name, model in models.items():
    model.fit(Xtr, ytr)
    pred = model.predict(Xte)
    rep = classification_report(yte, pred, labels=LABELS, output_dict=True, zero_division=0)
    report[name] = {
        'accuracy': round(rep['accuracy'], 3),
        'dropout_recall': round(rep['Dropout']['recall'], 3),
        'dropout_f1': round(rep['Dropout']['f1-score'], 3),
        'macro_f1': round(rep['macro avg']['f1-score'], 3),
        'confusion_matrix': confusion_matrix(yte, pred, labels=LABELS).tolist(),
    }
    print(name, report[name])
Path('models').mkdir(exist_ok=True)
joblib.dump(models['LogisticRegression'], 'models/classifier_logreg.joblib')
json.dump(report, open('models/classification_metrics.json', 'w'), indent=2)
print('Saved models/classifier_logreg.joblib (explainable, used by dashboard)')
