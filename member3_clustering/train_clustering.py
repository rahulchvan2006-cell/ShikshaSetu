"""Member 3 — Student profile clustering.
K-Means on academic/engagement patterns. k chosen by silhouette score.
Clusters describe group patterns, never fixed student identities.
Run from project root: python member3_clustering/train_clustering.py
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import joblib, pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from common import CLUSTER_FEATURES, load

df = load()
X = df[CLUSTER_FEATURES]
scaler = StandardScaler().fit(X)
Xs = scaler.transform(X)
scores = {}
for k in range(2, 7):
    km = KMeans(k, n_init=20, random_state=42).fit(Xs)
    scores[k] = round(float(silhouette_score(Xs, km.labels_)), 3)
    print('k =', k, 'silhouette =', scores[k])
best_k = max(scores, key=scores.get)
km = KMeans(best_k, n_init=20, random_state=42).fit(Xs)
df['cluster'] = km.labels_
profile = df.groupby('cluster')[CLUSTER_FEATURES + []].mean().round(2)
outcomes = pd.crosstab(df['cluster'], df['Target'], normalize='index').round(3)
print('\nCluster profiles (means):\n', profile)
print('\nOutcome mix per cluster:\n', outcomes)
Path('models').mkdir(exist_ok=True)
joblib.dump(make_pipeline(scaler, km), 'models/clustering_kmeans.joblib')
json.dump({'silhouette_by_k': scores, 'best_k': best_k,
           'profiles': profile.to_dict('index'),
           'outcome_mix': outcomes.to_dict('index')},
          open('models/clustering_metrics.json', 'w'), indent=2, default=str)
print('Saved models/clustering_kmeans.joblib')
