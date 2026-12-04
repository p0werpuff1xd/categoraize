# Member 02 — Demo Script
# Scenes: NLP Pipeline (1:20 – 2:50)

---

## SCENE 3 — NLP Pipeline (1:20–2:50)

> 1:22 *(SBERT score bars animating)*
"Here's what happens inside the system the moment an email arrives.

Step one: the email text is embedded using SBERT —
specifically, paraphrase-multilingual-MiniLM-L12-v2.
This model converts your email into a 384-dimensional vector —
a point in space — and that point is compared to the centroid of each category.

Watch the bars: each one is the cosine similarity between this email
and that category's learned center.
The highest score wins. In our demo, 'Work Tasks' scores 0.52 — so that's where this email lands.
Your own categories would show up here instead."

> 1:50 *(BIO tag chips animating)*
"Step two: the Bi-LSTM-CRF tagger.

While SBERT handles the category, a separate neural network reads the email
word by word and labels each token with a BIO tag:
B-TASK marks the beginning of a task, I-TASK continues it.
B-DATE and I-DATE capture deadlines.
Everything else is O — outside any named entity.

If a deadline is detected, the priority score gets a plus-two boost automatically.
No rules, no keywords — the model learned what deadlines look like
from annotated Taglish, Filipino, and English examples."

> 2:20 *(Rocchio formula + spotlight animation)*
"Step three: Rocchio Feedback.

This is what makes the system adaptive.
When you correct an email's category, the algorithm adjusts the category centroids —
alpha 0.20 pulls the correct centroid closer to this email's embedding,
beta 0.15 pushes the wrong centroid slightly away.

The result: 384 floating-point operations. No GPU. No retraining.
The transformer stays frozen — only the centroid positions move."

---

**Handoff to M3 at 2:50** *(Rocchio formula fades, Inbox Showcase begins)*
