# CategorAIze — Demo Script (Live System Focus)
# DLSU-D NLP Final Project · Dec 2026
# 3-Member Split · Tied to 6-Minute Video

---

## DIVISION OVERVIEW

| Member | Scenes | Video Time | Role |
|--------|--------|-----------|------|
| M1 | Cold Open + System Tour | 0:00 – 1:20 | Intro & Live Tour |
| M2 | NLP Pipeline | 1:20 – 2:50 | Algorithm Deep Dive |
| M3 | Inbox Showcase + Live Demo + Credits | 2:50 – 6:00 | Priority Engine & Closing |

---

## SCENE 1 — Cold Open (0:00–0:20)
**[M1]**

> 0:03
"How do you manage an inbox that speaks three languages at once —
English, Filipino, and Taglish — all arriving in the same thread?

This is CategorAIze: a live, running system that reads your email,
understands it in any language you write, and tells you exactly what to do next."

---

## SCENE 2 — System Tour (0:20–1:20)
**[M1]**

> 0:22 — Priority Inbox on screen
"This is the Priority Inbox — the main view of CategorAIze.
Every email you receive gets categorized automatically —
you define the categories, and the system learns what each one looks like
from your labeled examples.
Each email also gets a priority score from P1 — most urgent — down to P5."

> 0:35 — Email Detail on screen
"Opening an email shows you exactly why it was ranked the way it was.
Right here you can see the category the system assigned, the priority score,
and the deadline it detected — all computed in real time the moment the email arrived."

> 0:50 — Contacts page on screen
"The Contacts page is where sender roles are configured.
When an email comes in from a professor or department head,
the system gives it an automatic priority boost.
This is part of the scoring — it's not just what the email says, but who sent it."

> 1:05 — Classifier Tester on screen
"And this is the Classifier Tester — type any email text and the system returns
live SBERT output: the category it assigns, the detected language,
similarity scores for every category, and response latency.
This is how you verify the model is reading your emails the way you expect."

---

## SCENE 3 — NLP Pipeline (1:20–2:50)
**[M2]**

> 1:22 — SBERT score bars animating
"Here's what happens inside the system the moment an email arrives.

Step one: the email text is embedded using SBERT —
specifically, paraphrase-multilingual-MiniLM-L12-v2.
This model converts your email into a 384-dimensional vector —
a point in space — and that point is compared to the centroid of each category.

Watch the bars: each one is the cosine similarity between this email
and that category's learned center.
The highest score wins. In our demo, 'Work Tasks' scores 0.52 — so that's where this email lands.
Your own categories would show up here instead."

> 1:50 — BIO tag chips animating
"Step two: the Bi-LSTM-CRF tagger.

Watch the tokens for 'Could you review slides 6 and 7 next week?'
'Could you review slides' are tagged B-TASK, I-TASK, I-TASK, I-TASK — a task span.
'next' is B-DATE, 'week' is I-DATE — a deadline span.
Everything else is O — outside any named entity.

Finding 'next week' as a DATE triggers a plus-two priority boost automatically.
No rules, no keywords — the model learned what deadlines look like
from annotated Taglish, Filipino, and English examples."

> 2:20 — Rocchio formula + spotlight animation
"Step three: Rocchio Feedback.

This is what makes the system adaptive.
When you correct an email's category, the algorithm adjusts the category centroids —
alpha 0.20 pulls the correct centroid closer to this email's embedding,
beta 0.15 pushes the wrong centroid slightly away.

The result: 384 floating-point operations. No GPU. No retraining.
The transformer stays frozen — only the centroid positions move."

---

## SCENE 4 — Inbox Showcase (2:50–4:30)
**[M3]**

> 2:52 — Priority Inbox expanding, email list animating
"Now let's watch all three algorithms work together on a real email.

The inbox is live — these are actual emails flowing through the system.
Each row shows the category, the priority badge, and the computed score."

> 3:10 — Email detail panel slides in
"Clicking into an email opens the full breakdown.
The system shows you its work:
the SBERT category match, the BIO-detected deadline, the sender role weight,
and the final priority score — all computed in one pipeline pass."

> 3:30 — SBERT panel animates
"This email is a Lazada parcel notification — written in Taglish.
SBERT encodes it and compares against every category centroid.
Orders wins at 0.47 — the system recognized it as a delivery update.
The runner-up is Promotions at 0.22. Clear margin, confident result."

> 3:50 — BIO tagger section animates
"Then deadline detection: the Bi-LSTM-CRF scans every token.
Most are tagged O — outside any entity.
But 'today' gets B-DATE — a deadline detected right there.
That adds two points to the priority score. Final verdict: P4-High."

> 4:10 — Rocchio / full score section
"Finally the complete score: category base, deadline boost, sender role, VIP flag.
Everything adds up to the final priority badge you see in the inbox.

This isn't a rule engine. Each component is a trained model.
The only thing you configure is who gets a role boost in Contacts."

---

## SCENE 5 — Live Demo (4:30–5:40)
**[M3]**

> 4:32 — Label Studio with multilingual emails, language cards animating
"The system handles all three languages natively — no translation step.

Here are three semantically identical emails:
one in English, one in Filipino, one in Taglish.
All three get classified as 'work_tasks' — the system returns scores of 0.52, 0.49, and 0.51 respectively.

SBERT was trained on over fifty languages simultaneously —
so 'send the report' in English, 'ipadala ang ulat' in Filipino,
and 'pls send the rpt' in Taglish all map to roughly the same point in embedding space."

> 5:00 — Spotlight on "Correct label" button
"Now watch what happens when the system gets one wrong.

Say this email was classified as 'Meetings' — but it's actually a work task.
One click on 'Correct Label', select the right category,
and the Rocchio update fires immediately.

The Work Tasks centroid shifts 20% toward this email's embedding.
The Meetings centroid shifts 15% away.
Both are renormalized. And the classifier is already smarter for the next email."

> 5:20 — Score summary / final animation
"That feedback loop is the core design principle of CategorAIze:
the model improves through use, in real time, without touching any weights.

Every correction you make trains the system for everyone on the same inbox."

---

## SCENE 6 — Credits (5:40–6:00)
**[M1 leads, M2 and M3 join]**

> 5:42
"CategorAIze — multilingual, adaptive, live.
Built for Philippine academic email contexts.
DLSU-D NLP Final Project, 2025–2026.

Thank you."

---

## RECORDING NOTES

- **Pace**: 160–180 words per minute. Technical terms get a half-beat pause after them.
- **Numbers**: speak clearly — "zero point four seven", "three eighty-four dimensions", "plus two"
- **Taglish phrases**: pronounce naturally as you would in conversation
- **Handoff cues**: M1 ends at 1:20 (Label Studio on screen), M2 ends at 2:50 (Rocchio formula fading), M3 ends at 5:40 (credits appear)
- **File naming**: `audio/member-01.wav`, `audio/member-02.wav`, `audio/member-03.wav` — 44.1kHz 16-bit WAV
