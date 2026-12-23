"""ShikshaSetu — single combined ML pipeline (no individual files).

Trains all three models on the UCI student dataset and prints metrics:
1. Regression    -> next-semester grade
2. Classification-> Dropout / Enrolled / Graduate (semester-1 features only)
3. Clustering    -> student personas (K-Means, k by silhouette)
Run: python ml/train_models.py
"""
import sys
sys.path.insert(0, '.')
from common import load, FEATURES, CLUSTER_FEATURES, LABELS
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import Ridge, LogisticRegression
from sklearn.cluster import KMeans
from sklearn.metrics import mean_absolute_error, r2_score, recall_score, f1_score, silhouette_score

df = load()
print('Dataset:', df.shape, '| dropout rate:', round((df.Target == 'Dropout').mean(), 3))

# 1) Regression: predict 2nd-semester grade
reg = df[df['Curricular units 2nd sem (enrolled)'] > 0]
Xtr, Xte, ytr, yte = train_test_split(reg[FEATURES], reg['Curricular units 2nd sem (grade)'],
                                      test_size=.2, random_state=42)
model = make_pipeline(StandardScaler(), Ridge()).fit(Xtr, ytr)
pred = model.predict(Xte)
print(f"Regression   MAE={mean_absolute_error(yte, pred):.2f}  R2={r2_score(yte, pred):.3f}")

# 2) Classification: outcome from enrolment + semester-1 only (no leakage)
y = df.Target.map({label: i for i, label in enumerate(LABELS)})
Xtr, Xte, ytr, yte = train_test_split(df[FEATURES], y, test_size=.2, random_state=42, stratify=y)
clf = make_pipeline(StandardScaler(),
                    LogisticRegression(max_iter=1000, class_weight='balanced')).fit(Xtr, ytr)
pred = clf.predict(Xte)
print(f"Classifier   dropout recall={recall_score(yte, pred, labels=[0], average='macro'):.3f}  "
      f"dropout F1={f1_score(yte, pred, labels=[0], average='macro'):.3f}")

# 3) Clustering: student personas
Xs = StandardScaler().fit_transform(df[CLUSTER_FEATURES])
for k in range(2, 7):
    labels = KMeans(k, n_init=10, random_state=42).fit_predict(Xs)
    print(f"Clustering   k={k}  silhouette={silhouette_score(Xs, labels):.3f}")
