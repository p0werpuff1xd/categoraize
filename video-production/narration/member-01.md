# Member 01 — Narration Lines

## Scenes: 1, 2, 8, 11, 12

### SCENE 1 (0:03–0:17)
"Imagine receiving fifty emails a day — in English, Filipino, and Taglish — all mixed together.  
Which ones need action? Which ones can wait?  
This is the daily reality for students and staff in Philippine academic settings.

CategorAIze is our answer: a multilingual email categorization system that understands  
the way Filipinos actually write."

---

### SCENE 2 (0:22–0:46)
"The problem has three parts.  
First: eight category types, from work tasks to promotions to job applications.  
Second: three languages — English, Filipino, and Taglish — the code-switched mix  
most Philippine professionals actually use.  
Third: 430 annotated emails, balanced across all three languages.

Our hypothesis: a hybrid system combining SBERT embeddings with keyword signals  
will outperform a pure keyword baseline by at least five percentage points."

---

### SCENE 8 (3:42–4:08)
"We stress-tested the system with five types of real-world variation.

Abbreviations — 'pls submit the rpt tmrw' — still correctly classified as work_tasks.  
Filipino misspellings — 'pksumit ang ulat bukas' — also correct.

Negation is a known weakness: 'NOT available' still maps to meetings  
because the SBERT embedding for 'not available' is still closest to the meetings centroid.  
This is a limitation we document openly.

By language: English tops at 79.4%, Taglish at 78.8%, pure Filipino at 72.7%.  
Filipino is hardest — fewer Filipino-specific anchors in training."

---

### SCENE 11 (5:22–5:48)
"Let's see the system in action on our actual test results.

Each email flows through the pipeline — cleaned, embedded, scored against  
all eight category centroids, with keyword and role boosts applied.  
The top category is returned in under a second.

When the user disagrees, one correction triggers a Rocchio update.  
Next time a similar email arrives — the system does better."

---

### SCENE 12 (5:52–6:08)
"CategorAIze — multilingual email categorization for Philippine academic contexts.  
DLSU-D, NLP Final Project, 2024–2025.  
Thank you."
