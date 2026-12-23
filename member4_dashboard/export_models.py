"""Member 4 — export trained models to browser-ready JSON.
Dashboard runs fully offline: ridge + logistic coefficients, scaler stats,
K-Means centroids, cohort KPIs and an anonymised mentor queue.
Run from project root: python member4_dashboard/export_models.py
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import joblib, numpy as np
from common import CLUSTER_FEATURES, FEATURES, load

reg = joblib.load('models/regression_ridge.joblib')
clf = joblib.load('models/classifier_logreg.joblib')
clu = joblib.load('models/clustering_kmeans.joblib')
df = load()
proba = clf.predict_proba(df[FEATURES])
classes = list(clf.classes_)
drop_idx = classes.index('Dropout')
df['dropout_risk'] = proba[:, drop_idx]
df['pred_grade'] = np.clip(reg.predict(df[FEATURES]), 0, 20)
df['cluster'] = clu.predict(df[CLUSTER_FEATURES])

queue = df.sort_values('dropout_risk', ascending=False).head(14)
queue_rows = [{
    'id': f'STU-{1000 + int(i)}',
    'risk': round(float(r['dropout_risk']) * 100),
    'grade': round(float(r['pred_grade']), 1),
    'approved': int(r['Curricular units 1st sem (approved)']),
    'cluster': int(r['cluster']),
    'fees': int(r['Tuition fees up to date']),
    'debtor': int(r['Debtor']),
    'scholarship': int(r['Scholarship holder']),
} for i, r in queue.iterrows()]

out = {
    'features': FEATURES,
    'clusterFeatures': CLUSTER_FEATURES,
    'scalerMean': clf[0].mean_.tolist(),
    'scalerScale': clf[0].scale_.tolist(),
    'clfClasses': classes,
    'clfCoef': clf[1].coef_.tolist(),
    'clfIntercept': clf[1].intercept_.tolist(),
    'regCoef': reg[1].coef_.tolist(),
    'regIntercept': float(reg[1].intercept_),
    'clusterScalerMean': clu[0].mean_.tolist(),
    'clusterScalerScale': clu[0].scale_.tolist(),
    'centroids': clu[1].cluster_centers_.tolist(),
    'medians': df[FEATURES].median().tolist(),
    'cohort': {
        'students': int(len(df)),
        'dropoutRate': round(float((df['Target'] == 'Dropout').mean()) * 100, 1),
        'highRisk': int((df['dropout_risk'] >= 0.6).sum()),
        'watch': int(((df['dropout_risk'] >= 0.35) & (df['dropout_risk'] < 0.6)).sum()),
        'avgPredGrade': round(float(df['pred_grade'].mean()), 1),
    },
    'queue': queue_rows,
    'metrics': {
        'regression': json.load(open('models/regression_metrics.json')),
        'classification': json.load(open('models/classification_metrics.json')),
        'clustering': json.load(open('models/clustering_metrics.json')),
    },
}
Path('member4_dashboard').mkdir(exist_ok=True)
json.dump(out, open('member4_dashboard/models.json', 'w'))
Path('member4_dashboard/models.js').write_text(
    'window.SHIKSHASETU_MODELS = ' + json.dumps(out) + ';\n')
print('cohort', out['cohort'])
print('queue top', queue_rows[:3])
print('exported member4_dashboard/models.js')
