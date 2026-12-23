# 🎓 ShikshaSetu — See the student. Save the semester.

**Project 06 · Student Dropout Detection and Academic Support**

Select a student and their interactive 3D face, dropout risk and future respond in real time. Apply support — mentor call, fee instalment, scholarship — and watch the expression, risk and outcome change together.

![ShikshaSetu hero](assets/screenshots/hero.svg)

## Creative 3D layer

- **Interactive 3D bridge hero** — drag to orbit, mouse parallax, floating books, graduation cap, student orb travels the bridge and changes colour/speed with live dropout risk
- **Spline 3D Lab** — official `spline-viewer` embed (lazy-loaded, [Spline](https://spline.design/3d-design)) with offline fallback so the demo never blocks
- Tilt cards, cursor glow, scroll reveals, confetti when rescue drops risk below 60%

## The crazy idea: Rescue Radar

Other teams predict dropout. We built a **rescue simulator**:

1. **Login** — separate Student / Teacher login
2. **Student** adjusts sliders → random custom 3D avatar shows Happy / In strain / Sad + support needed
3. **Teacher** sees students needing support and guides them: mentor call with study-hour schedule, fee alternatives, existing scholarships — messages land in the student inbox
2. Click **📞 Mentor call + study plan** → risk falls
3. Click **💸 Fee support** → risk falls again, live in front of judges
4. **Change the support. Watch the future change.**

![Rescue Radar after intervention](assets/screenshots/rescue.svg)

## Real ML, honest metrics

Dataset: [UCI Predict Students' Dropout and Academic Success](https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success) — 4,424 students, 32.1% dropout.

**Early-warning design:** only enrolment + semester-1 features. Second-semester columns excluded to prevent leakage — we predict early enough to act. Sensitive attributes (gender, nationality, parents' occupation/qualification) excluded for fairness.

| Component | Best result |
|---|---|
| Regression — predict next-semester grade | Ridge R² **0.737**, MAE 1.54 |
| Classification — Dropout/Enrolled/Graduate | Dropout recall **71.5%**, F1 0.726 |
| Clustering — student personas | k=3, silhouette 0.356; Silent Disengaged **80% dropout** |
| Three.js 3D dashboard | Interactive student face + cohort dashboard + mentor queue |

## Personas discovered

![Personas](assets/screenshots/personas.svg)

- 🌱 **Steady Climbers** — 57% graduate
- 🔥 **Overloaded Achievers** — 13 subjects enrolled, 63% graduate
- 🚨 **Silent Disengaged** — almost nothing approved, **80% drop out**. They don't complain. They disappear.

## Mentor queue dashboard

![Mentor queue](assets/screenshots/queue.svg)

890 high-risk students flagged early, ranked for human outreach. Support first, judgement never.

## Run it

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Retrain models:

```bash
pip install pandas scikit-learn joblib
python ml/train_models.py
```

## Structure

```
index.html / app.js / styles.css   website
scene3d.js                         Three.js 3D student face
dashboard3d.js                     Three.js 3D cohort dashboard
ml/train_models.py                 single combined ML pipeline
assets/models.js                   trained model coefficients for browser
data/ models/ presentation/ docs/

## Ethics

- Support, not surveillance. Risk scores start conversations; humans decide.
- No sensitive attributes in deployed models; anonymised public data only.
- Clusters describe group patterns, never fixed student identities.
- Limitations: single-institution Portuguese dataset; local validation needed before real deployment; intervention effects in the simulator are modelled, not measured.

## Team

_Add team names here._

## Licence

MIT. Dataset: UCI Machine Learning Repository (CC BY 4.0).
