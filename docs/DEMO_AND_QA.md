# ShikshaSetu — Demo Script, Roles & Judge Q&A

## 90-second demo (evaluation 3:30 PM)

| Time | Driver | Narrator |
|---|---|---|
| 0:00 | Hero screen | “A student doesn't drop out in one day. They slide — quietly. Most colleges notice after they're gone.” |
| 0:15 | Click **Play Aarav's story** / Rescue Radar | “Aarav: zero subjects approved, fees behind, living away. Our model flags him in semester one — 98% risk.” |
| 0:35 | Click **Mentor call**, then **Fee support** | “Other teams predict dropout. We simulate the rescue. Watch the future change.” (98% → ~52%) |
| 0:55 | Scroll to Personas | “Clustering found why: the Silent Disengaged persona — 80% drop out. They don't complain. They disappear.” |
| 1:10 | Mentor Queue | “890 students flagged early, ranked for human outreach. Support first, judgement never.” |
| 1:25 | Ethics / close | “No gender, no nationality, no leakage, human decides. Every dropout was once a student nobody called. ShikshaSetu makes the call happen in time.” |

## Who says what (Teamwork & Individual Contribution — 10 marks)

- **Member 1:** “I predict next-semester grade. Ridge vs Random Forest vs Gradient Boosting — R² 0.74, MAE 1.54.”
- **Member 2:** “I classify Dropout/Enrolled/Graduate with only semester-1 data, no leakage. Dropout recall 71.5% — catching students beats accuracy.”
- **Member 3:** “I cluster personas. k=3 by silhouette. Silent Disengaged: 80% dropout.”
- **Member 4:** “I integrated all three into Rescue Radar — live what-if, mentor queue, offline demo.”

Each member: open your notebook/script if asked. Know your metric and one limitation.

## Judge Q&A (Analysis + Q&A 10 · Innovation 10 · Ethics 10)

- **Why is this innovative?** Prediction + intervention simulation. We don't just label risk, we show which support moves it, live.
- **Data leakage?** Excluded all 2nd-semester features from classification. Early warning must use only what is known early.
- **Class imbalance?** Balanced class weights; report dropout recall/F1 and confusion matrix, not just accuracy.
- **Why logistic regression in dashboard if HGB recalls more?** Explainability + offline browser inference; HGB/RF results reported in Model Arena. Trade-off stated honestly.
- **Fairness?** Gender, nationality, parents' occupation/qualification excluded. Human review required. Support, never penalty.
- **Dataset limits?** One Portuguese institution, 4,424 students. Needs local validation; patterns (disengagement + fees) are the transferable insight.
- **Intervention effect real?** Simulator models the direction using trained coefficients; real effect must be measured in a pilot. We claim decision support, not proven impact.
- **What next?** Mentor CRM, attendance/LMS signals, local dataset, A/B pilot of interventions, Hindi student-facing nudges.

## Rules compliance checklist

- [x] Assigned statement #6 ShikshaSetu only
- [x] 4 members, identifiable components + notebooks/scripts
- [x] Regression, classification, clustering, integrated dashboard
- [x] Public anonymised dataset, licence cited
- [x] No diagnosis/certification/guarantee claims
- [x] Limitations + ethics stated
- [ ] Add 4 team names to README + final slide
- [ ] Practise demo twice, timer on
- [ ] Pen drive: zip + PPT + PDF; laptop charged
