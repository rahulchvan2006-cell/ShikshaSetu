"""Shared feature contract for ShikshaSetu.

Early-warning design: only enrolment + first-semester features are used.
Second-semester columns are excluded from classification to avoid leakage
(they would not be known when an early intervention must happen).
Sensitive attributes (gender, nationality, parents' occupation/qualification)
are excluded from the deployed dashboard models for fairness.
"""
import pandas as pd

FEATURES = [
    'Application order', 'Daytime/evening attendance',
    'Previous qualification (grade)', 'Admission grade', 'Displaced',
    'Educational special needs', 'Debtor', 'Tuition fees up to date',
    'Scholarship holder', 'Age at enrollment', 'International',
    'Curricular units 1st sem (credited)',
    'Curricular units 1st sem (enrolled)',
    'Curricular units 1st sem (evaluations)',
    'Curricular units 1st sem (approved)',
    'Curricular units 1st sem (grade)',
    'Curricular units 1st sem (without evaluations)',
    'Unemployment rate', 'Inflation rate', 'GDP',
]
CLUSTER_FEATURES = [
    'Admission grade', 'Age at enrollment', 'Debtor',
    'Tuition fees up to date', 'Scholarship holder',
    'Curricular units 1st sem (enrolled)',
    'Curricular units 1st sem (evaluations)',
    'Curricular units 1st sem (approved)',
    'Curricular units 1st sem (grade)',
    'Curricular units 1st sem (without evaluations)',
]
LABELS = ['Dropout', 'Enrolled', 'Graduate']


def load(path='data/data.csv'):
    df = pd.read_csv(path, sep=';')
    df.columns = [c.strip().strip('"') for c in df.columns]
    return df
