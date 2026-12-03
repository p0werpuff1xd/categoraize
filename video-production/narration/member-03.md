# Member 03 — Narration Lines

## Scenes: 6, 7, 9

### SCENE 6 (2:32–3:08)
"Let's compare our baseline against the full system.  
Baseline B1 uses TF-IDF keyword matching plus sender role signals.  
It achieves 68% accuracy and a macro F1 of 0.725.

Our full system — B4 — adds multilingual SBERT embeddings on top.  
Result: 77% accuracy, macro F1 of 0.770.  
That's a nine percentage point improvement in accuracy, four and a half points in F1,  
and a 13.2% relative gain.

Why not just use SBERT alone?  
We tried. B2 — zero-shot SBERT with no keywords — classified 72 out of 100 emails  
as null: below threshold. The keywords are essential."

---

### SCENE 7 (3:12–3:38)
"What happens when the system gets it wrong?  
Take test email test-en-001: the subject line says 'submit the report' —  
but our system predicted 'meetings' because the email mentioned a deadline.

The user corrects it to 'work_tasks'. Our Rocchio algorithm then adjusts:  
it pulls the work_tasks centroid slightly toward this email's embedding,  
and pushes the meetings centroid slightly away.  
Alpha is 0.20 for the positive update, beta is 0.15 for the negative push.  
Both centroids are L2-normalized after the update.

The key insight: this costs only 384 floating-point operations.  
No retraining. No GPU. The transformer is never touched."

---

### SCENE 9 (4:12–4:58)
"Our main evaluation metric is macro F1, which weights all eight categories equally —  
preventing high-frequency categories from masking low-frequency ones.

B4 achieves macro F1 of 0.770, compared to B1's 0.725.  
The 95% bootstrap confidence intervals — computed over 10,000 resamples —  
are 0.69 to 0.85 for B4, and 0.59 to 0.77 for B1.

The intervals overlap. With only 100 test emails, we cannot claim  
statistical significance. But the nine-point point estimate improvement  
is consistent with our hypothesis.

Our Bi-LSTM-CRF tagger achieves DATE entity F1 of 0.963 —  
nearly perfect. TASK entity F1 is 0.732, which is harder because  
task spans are longer and more variable."
