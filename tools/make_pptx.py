#!/usr/bin/env python3
"""Generate the ShikshaSetu hackathon deck (requires python-pptx)."""
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "assets" / "screenshots"
OUT = ROOT / "presentation" / "ShikshaSetu-Hackathon.pptx"

BG = RGBColor(0x06, 0x12, 0x1F)
PANEL = RGBColor(0x0E, 0x26, 0x3E)
PANEL2 = RGBColor(0x12, 0x32, 0x50)
WHITE = RGBColor(0xF4, 0xF8, 0xFF)
MUTED = RGBColor(0xA9, 0xBD, 0xD2)
ORANGE = RGBColor(0xFF, 0x8A, 0x1E)
AMBER = RGBColor(0xFF, 0xD1, 0x66)
TEAL = RGBColor(0x19, 0xD3, 0xC5)
RED = RGBColor(0xFF, 0x47, 0x57)
GREEN = RGBColor(0x2E, 0xE5, 0x9D)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]
slide_no = 0


def rgb(c):
    return c


def add_bg(slide):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    shape.fill.solid(); shape.fill.fore_color.rgb = BG; shape.line.fill.background()
    # accent bar
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(0.07))
    bar.fill.solid(); bar.fill.fore_color.rgb = ORANGE; bar.line.fill.background()


def text(slide, x, y, w, h, value, size=20, bold=False, color=WHITE, align=PP_ALIGN.LEFT, font="Calibri"):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame; tf.word_wrap = True
    p = tf.paragraphs[0]; p.text = value; p.font.size = Pt(size); p.font.bold = bold
    p.font.color.rgb = color; p.font.name = font; p.alignment = align
    p.line_spacing = 1.05
    return box


def bullets(slide, x, y, w, h, items, size=19, color=WHITE, gap=10):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame; tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item; p.font.size = Pt(size); p.font.color.rgb = color; p.font.name = "Calibri"
        p.space_after = Pt(gap); p.line_spacing = 1.08
    return box


def card(slide, x, y, w, h, title, body, title_color=TEAL, title_size=21, body_size=16):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.fill.solid(); shape.fill.fore_color.rgb = PANEL
    shape.line.color.rgb = RGBColor(0x24, 0x4A, 0x68); shape.line.width = Pt(1)
    shape.shadow.inherit = False
    text(slide, x + 0.25, y + 0.22, w - 0.5, 0.55, title, title_size, True, title_color)
    text(slide, x + 0.25, y + 0.82, w - 0.5, h - 0.95, body, body_size, False, MUTED)


def header(slide, eyebrow, title, subtitle=None):
    text(slide, 0.65, 0.38, 8.5, 0.35, eyebrow, 12, True, TEAL)
    text(slide, 0.65, 0.72, 12.0, 0.95, title, 38, True, WHITE)
    if subtitle:
        text(slide, 0.65, 1.52, 11.8, 0.65, subtitle, 18, False, MUTED)


def footer(slide):
    global slide_no
    slide_no += 1
    text(slide, 0.65, 7.08, 5.5, 0.3, "ShikshaSetu  •  The bridge before they fall.", 10, False, MUTED)
    text(slide, 12.25, 7.08, 0.45, 0.3, str(slide_no), 11, True, MUTED, PP_ALIGN.RIGHT)


def notes(slide, value):
    slide.notes_slide.placeholders[1].text = value


def new_slide(eyebrow=None, title=None, subtitle=None):
    slide = prs.slides.add_slide(BLANK)
    add_bg(slide)
    if title:
        header(slide, eyebrow, title, subtitle)
    footer(slide)
    return slide


def picture(slide, name, x, y, w, h=None):
    kwargs = {"width": Inches(w)}
    if h:
        kwargs["height"] = Inches(h)
    pic = slide.shapes.add_picture(str(SHOTS / name), Inches(x), Inches(y), **kwargs)
    pic.line.color.rgb = RGBColor(0x2A, 0x55, 0x78); pic.line.width = Pt(1.25)
    return pic

# 1 Title
s=new_slide()
text(s,0.65,0.65,6.0,0.4,"🌉  SHIKSHASETU · PROJECT 06",15,True,TEAL)
text(s,0.65,1.25,6.3,2.1,"The bridge\nbefore they fall.",50,True,WHITE)
text(s,0.65,3.55,6.0,1.2,"ML early warning + rescue simulation for students silently sliding towards dropout.",20,False,MUTED)
card(s,0.65,5.0,5.85,1.55,"One-line pitch","Other teams predict dropout. We simulate the rescue — live.",ORANGE,18,16)
picture(s,"hero.png",6.9,0.75,5.8,4.23)
text(s,6.9,5.2,5.8,0.7,"4,424 students • 71% dropouts caught early • Support, not labels",14,True,AMBER,PP_ALIGN.CENTER)
notes(s,"Open with story, not tech: 'A student doesn't drop out in one day. They slide quietly.'")

# 2 Problem
s=new_slide("THE PROBLEM","Discovered after they're gone","Institutions notice dropout after performance collapses. By then, support is too late.")
card(s,0.65,2.45,3.85,2.15,"32.1%","of 4,424 students in the UCI dataset dropped out.",RED,40,17)
card(s,4.75,2.45,3.85,2.15,"Sem 1","is when the slide is visible — approved units, grades, fees, engagement.",AMBER,38,17)
card(s,8.85,2.45,3.85,2.15,"80%","of the Silent Disengaged cluster drops out. They never complain.",ORANGE,40,17)
bullets(s,0.85,4.95,11.8,1.7,["▸  Early signals exist. Nobody connects them in time.","▸  Prediction alone labels students. Intervention changes outcomes.","▸  Mentors need a queue: who needs a human first?"],19)
notes(s,"Dataset: UCI Predict Students Dropout, public anonymised.")

# 3 Innovation
s=new_slide("INNOVATION","Rescue Radar, not a risk label","Change the support. Watch the future change.")
steps=[("01  SPOT","Classifier flags dropout risk from semester-1 signals only."),("02  EXPLAIN","Drivers shown: approvals, grade, fees, debt, engagement."),("03  RESCUE","Mentor call, fee support, scholarship — risk moves live."),("04  ACT","Mentor queue ranks 890 high-risk students for outreach.")]
for i,(t,b) in enumerate(steps):
    card(s,0.65+i*3.12,2.55,2.88,3.15,t,b,[RED,AMBER,ORANGE,GREEN][i],22,17)
text(s,0.65,6.05,12.0,0.6,"Prediction is a feature. Rescue is the product.",23,True,WHITE,PP_ALIGN.CENTER)
notes(s,"Demo moment: Aarav 98% risk, interventions pull it down live.")

# 4 Radar
s=new_slide("LIVE DEMO","Aarav: 98% risk → rescue","Zero approved, fees behind, living away. Then support arrives.")
picture(s,"rescue.png",0.65,2.25,8.35,4.39)
bullets(s,9.35,2.45,3.35,4.2,["▸ Real models in browser","▸ What-if sliders","▸ Intervention buttons","▸ Risk + grade + persona update together"],17)
notes(s,"Click Mentor call, then Fee support. Narrate the fall in risk.")

# 5 Member1+2
s=new_slide("MEMBERS 1 + 2","Predict grade. Catch dropout.","Compared models honestly; dropout recall beats raw accuracy.")
card(s,0.65,2.5,5.9,3.3,"Member 1 · Regression","Next-semester grade prediction\nRidge R² 0.737 · MAE 1.54\nRandom Forest R² 0.741",TEAL,24,18)
card(s,6.8,2.5,5.9,3.3,"Member 2 · Classification","Dropout / Enrolled / Graduate\nBest dropout recall 71.5% · F1 0.726\nNo 2nd-semester leakage",ORANGE,24,18)
notes(s,"Each member explains own model, metric, limitation.")

# 6 Personas
s=new_slide("MEMBER 3 · CLUSTERING","Three personas. One emergency.","K-Means k=3, silhouette 0.356.")
picture(s,"personas.png",0.65,2.25,8.35,4.39)
bullets(s,9.35,2.45,3.35,4.4,["▸ Steady Climbers 57% graduate","▸ Overloaded Achievers 63%","▸ Silent Disengaged 80% dropout","▸ Patterns, not identities"],17)
notes(s,"Silent Disengaged is the insight judges remember.")

# 7 Queue
s=new_slide("MEMBER 4 · DASHBOARD","Who needs a human first?","Integrated dashboard: mentor queue, KPIs, CSV export, offline demo.")
picture(s,"queue.png",0.65,2.25,8.35,4.39)
bullets(s,9.35,2.45,3.35,4.4,["▸ 890 high-risk flagged","▸ 506 watch zone","▸ Anonymised IDs","▸ Export for mentors"],17)
notes(s,"Member 4 explains integration contract: coefficients exported to browser.")

# 8 Ethics
s=new_slide("ETHICS SHIELD","Support, not surveillance","10 marks taken seriously — by design, not disclaimer.")
card(s,0.65,2.5,2.88,3.1,"🚫 No bias inputs","Gender, nationality, parents' occupation excluded.",GREEN,21,16)
card(s,3.72,2.5,2.88,3.1,"🕐 No leakage","Semester-1 signals only. Early enough to act.",TEAL,21,16)
card(s,6.79,2.5,2.88,3.1,"🧑‍🏫 Human decides","Score starts conversation. Mentor decides support.",AMBER,21,16)
card(s,9.86,2.5,2.88,3.1,"🔒 Anonymised","Public UCI data, masked IDs, limitations stated.",ORANGE,21,16)
notes(s,"State limits: single institution, local validation, simulator effects modelled not measured.")

# 9 Team
s=new_slide("TEAMWORK","Four members. Four evidences.","Each component independent, integrated into one bridge.")
bullets(s,0.85,2.5,11.8,4.2,["Member 1 — Regression notebook, model, metrics","Member 2 — Classification notebook, confusion matrix, recall/F1","Member 3 — Clustering notebook, silhouette, personas","Member 4 — Dashboard integration, export, demo"],22,WHITE,14)
notes(s,"Add names. Every member must explain own code if asked.")

# 10 Close
s=new_slide()
text(s,0.65,0.8,12.0,0.4,"SHIKSHASETU",15,True,TEAL)
text(s,0.65,1.35,12.0,1.9,"Every dropout was once\na student nobody called.",46,True,WHITE)
text(s,0.65,3.75,11.5,0.9,"ShikshaSetu makes the call happen in time.",22,False,MUTED)
card(s,0.65,4.9,12.0,1.5,"Team","Add your 4 team names + member roles here",ORANGE,20,18)
notes(s,"Close on line. Invite questions.")

OUT.parent.mkdir(parents=True,exist_ok=True)
prs.save(OUT)
print("saved",OUT)
