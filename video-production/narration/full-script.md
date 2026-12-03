# CategorAIze — Full Narration Script
# DLSU-D NLP Final Project · Dec 2025

## Usage
- Each scene timestamp is the **video time** when the narration line starts.
- Lines marked [M1], [M2], [M3] are for Member 1, 2, 3 respectively.
- Record each member's lines as one continuous audio file: `audio/member-01.wav`, `audio/member-02.wav`, `audio/member-03.wav`
- Run `npm run video:final` after placing audio files to produce `CategorAIze.mp4`

---

## SCENE 1 — Cold Open (0:00–0:20)

[M1] 0:03  
"Imagine receiving fifty emails a day — in English, Filipino, and Taglish — all mixed together.  
Which ones need action? Which ones can wait?  
This is the daily reality for students and staff in Philippine academic settings."

[M1] 0:14  
"CategorAIze is our answer: a multilingual email categorization system that understands  
the way Filipinos actually write."

---

## SCENE 2 — Research Problem (0:20–0:50)

[M1] 0:22  
"The problem has three parts.  
First: eight category types, from work tasks to promotions to job applications.  
Second: three languages — English, Filipino, and Taglish — the code-switched mix  
most Philippine professionals actually use.  
Third: 430 annotated emails, balanced across all three languages."

[M1] 0:38  
"Our hypothesis: a hybrid system combining SBERT embeddings with keyword signals  
will outperform a pure keyword baseline by at least five percentage points."

---

## SCENE 3 — Dataset (0:50–1:30)

[M2] 0:52  
"We built a dataset of 430 emails: 300 for training, 30 for development, and 100 for testing.  
The test set was frozen before any model training — no peeking."

[M2] 1:02  
"One third each: English, Filipino, and Taglish.  
Eight categories — alerts, finance, job search, meetings, personal, promotions,  
school, and work tasks.  
The distribution is intentionally balanced to avoid majority-class bias."

[M2] 1:18  
"All emails are either human-written from real academic contexts  
or synthetically generated to fill gaps — clearly labeled either way."

---

## SCENE 4 — NLP Pipeline (1:30–2:00)

[M2] 1:32  
"Before any classification, every email passes through our NLP pipeline:  
strip HTML tags, lowercase everything, remove punctuation, then tokenize."

[M2] 1:42  
"One important note: we did explore stop-word removal, stemming, and lemmatization  
as NLP course exercises — but we did NOT include them in the production classifier.  
Why? Negation. The phrase 'not available' becomes 'available' after stemming —  
completely reversing the meaning."

---

## SCENE 5 — Multilingual Embeddings (2:00–2:30)

[M2] 2:02  
"The core of our system is SBERT: paraphrase-multilingual-MiniLM-L12-v2.  
This model maps text from over fifty languages into the same 384-dimensional space."

[M2] 2:14  
"Watch what happens to these three semantically identical sentences —  
one in English, one in Filipino, one in Taglish.  
Despite different words, different scripts, different grammar —  
all three land close together in embedding space.  
That proximity is what allows our classifier to work across languages."

---

## SCENE 6 — System Comparison (2:30–3:10)

[M3] 2:32  
"Let's compare our baseline against the full system.  
Baseline B1 uses TF-IDF keyword matching plus sender role signals.  
It achieves 68% accuracy and a macro F1 of 0.725."

[M3] 2:46  
"Our full system — B4 — adds multilingual SBERT embeddings on top.  
Result: 77% accuracy, macro F1 of 0.770.  
That's a nine percentage point improvement in accuracy, four and a half points in F1,  
and a 13.2% relative gain."

[M3] 3:00  
"Why not just use SBERT alone?  
We tried. B2 — zero-shot SBERT with no keywords — classified 72 out of 100 emails  
as null: below threshold. The keywords are essential."

---

## SCENE 7 — Rocchio Feedback (3:10–3:40)

[M3] 3:12  
"What happens when the system gets it wrong?  
Take test email test-en-001: the subject line says 'submit the report' —  
but our system predicted 'meetings' because the email mentioned a deadline."

[M3] 3:24  
"The user corrects it to 'work_tasks'. Our Rocchio algorithm then adjusts:  
it pulls the work_tasks centroid slightly toward this email's embedding,  
and pushes the meetings centroid slightly away.  
Alpha is 0.20 for the positive update, beta is 0.15 for the negative push.  
Both centroids are L2-normalized after the update."

[M3] 3:35  
"The key insight: this costs only 384 floating-point operations.  
No retraining. No GPU. The transformer is never touched."

---

## SCENE 8 — Robustness Testing (3:40–4:10)

[M1] 3:42  
"We stress-tested the system with five types of real-world variation."

[M1] 3:46  
"Abbreviations — 'pls submit the rpt tmrw' — still correctly classified as work_tasks.  
Filipino misspellings — 'pksumit ang ulat bukas' — also correct."

[M1] 3:56  
"Negation is a known weakness: 'NOT available' still maps to meetings  
because the SBERT embedding for 'not available' is still closest to the meetings centroid.  
This is a limitation we document openly."

[M1] 4:04  
"By language: English tops at 79.4%, Taglish at 78.8%, pure Filipino at 72.7%.  
Filipino is hardest — fewer Filipino-specific anchors in training."

---

## SCENE 9 — Evaluation Results (4:10–5:00)

[M3] 4:12  
"Our main evaluation metric is macro F1, which weights all eight categories equally —  
preventing high-frequency categories from masking low-frequency ones."

[M3] 4:22  
"B4 achieves macro F1 of 0.770, compared to B1's 0.725.  
The 95% bootstrap confidence intervals — computed over 10,000 resamples —  
are 0.69 to 0.85 for B4, and 0.59 to 0.77 for B1."

[M3] 4:35  
"The intervals overlap. With only 100 test emails, we cannot claim  
statistical significance. But the nine-point point estimate improvement  
is consistent with our hypothesis."

[M3] 4:46  
"Our Bi-LSTM-CRF tagger achieves DATE entity F1 of 0.963 —  
nearly perfect. TASK entity F1 is 0.732, which is harder because  
task spans are longer and more variable."

---

## SCENE 10 — Contributions (5:00–5:20)

[M2] 5:02  
"To summarize our contributions:  
One — a multilingual hybrid classifier for Philippine academic email contexts.  
Two — a Bi-LSTM-CRF NER tagger for Taglish BIO sequences.  
Three — a Rocchio adaptation method that runs at O(d) with no retraining.  
Four — a balanced multilingual dataset of 430 annotated emails."

[M2] 5:14  
"Limitations: small test set, closed category system, negation handling, and  
SBERT inference latency of around 120 milliseconds without GPU."

---

## SCENE 11 — Final Demo (5:20–5:50)

[M1] 5:22  
"Let's see the system in action on our actual test results."

[M1] 5:26  
"Each email flows through the pipeline — cleaned, embedded, scored against  
all eight category centroids, with keyword and role boosts applied.  
The top category is returned in under a second."

[M1] 5:38  
"When the user disagrees, one correction triggers a Rocchio update.  
Next time a similar email arrives — the system does better."

---

## SCENE 12 — Credits (5:50–6:10)

[M1 + M2 + M3 together, or M1 solo] 5:52  
"CategorAIze — multilingual email categorization for Philippine academic contexts.  
DLSU-D, NLP Final Project, 2024–2025.  
Thank you."

---

## Technical Notes for Recording

- Target: 180–200 words per minute for clarity with technical terms
- Pause 0.5–1 second between bullets
- Emphasize numbers: "nine percentage points", "0.770", "10,000 resamples"
- Taglish terms: pronounce naturally as a Filipino would
- File format: 44.1kHz, 16-bit WAV, mono or stereo both fine
- Naming: `audio/member-01.wav`, `audio/member-02.wav`, `audio/member-03.wav`
