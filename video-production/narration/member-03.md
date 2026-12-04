# Member 03 — Demo Script
# Scenes: Inbox Showcase + Live Demo + Credits (2:50 – 6:00)

---

## SCENE 4 — Inbox Showcase (2:50–4:30)

> 2:52 *(Priority Inbox expanding, email list animating)*
"Now let's watch all three algorithms work together on a real email.

The inbox is live — these are actual emails flowing through the system.
Each row shows the category, the priority badge, and the computed score."

> 3:10 *(Email detail panel slides in)*
"Clicking into an email opens the full breakdown.
The system shows you its work:
the SBERT category match, the BIO-detected deadline, the sender role weight,
and the final priority score — all computed in one pipeline pass."

> 3:30 *(SBERT panel animates)*
"This email is a Lazada parcel notification — written in Taglish.
SBERT encodes it and compares against every category centroid.
Orders wins at 0.47 — the system recognized it as a delivery update.
The runner-up is Promotions at 0.22. Clear margin, confident result."

> 3:50 *(BIO tagger section animates)*
"Then deadline detection: the Bi-LSTM-CRF scans every token.
Most are tagged O — outside any entity.
But 'today' gets B-DATE — a deadline detected right there.
That adds two points to the priority score. Final verdict: P4-High."

> 4:10 *(Full score section animates)*
"Finally the complete score: category base, deadline boost, sender role, VIP flag.
Everything adds up to the final priority badge you see in the inbox.

This isn't a rule engine. Each component is a trained model.
The only thing you configure is who gets a role boost in Contacts."

---

## SCENE 5 — Live Demo (4:30–5:40)

> 4:32 *(Label Studio, language cards animating)*
"The system handles all three languages natively — no translation step.

Here are three semantically identical emails:
one in English, one in Filipino, one in Taglish.
All three get classified as 'work_tasks' — the system returns scores of 0.52, 0.49, and 0.51 respectively.

SBERT was trained on over fifty languages simultaneously —
so 'send the report' in English, 'ipadala ang ulat' in Filipino,
and 'pls send the rpt' in Taglish all map to roughly the same point in embedding space."

> 5:00 *(Spotlight on "Correct label" button)*
"Now watch what happens when the system gets one wrong.

Say this email was classified as 'Meetings' — but it's actually a work task.
One click on 'Correct Label', select the right category,
and the Rocchio update fires immediately.

The Work Tasks centroid shifts 20% toward this email's embedding.
The Meetings centroid shifts 15% away.
Both are renormalized. And the classifier is already smarter for the next email."

> 5:20 *(Score summary / final animation)*
"That feedback loop is the core design principle of CategorAIze:
the model improves through use, in real time, without touching any weights.

Every correction you make trains the system for everyone on the same inbox."

---

## SCENE 6 — Credits (5:40–6:00)
*(M1 leads, M2 and M3 join)*

> 5:42
"CategorAIze — multilingual, adaptive, live.
Built for Philippine academic email contexts.
DLSU-D NLP Final Project, 2025–2026.

Thank you."

---

**Takes over from M2 at 2:50** *(Inbox Showcase begins)*
