# Member 02 — Narration Lines

## Scenes: 3, 4, 5, 10

### SCENE 3 (0:52–1:28)
"We built a dataset of 430 emails: 300 for training, 30 for development, and 100 for testing.  
The test set was frozen before any model training — no peeking.

One third each: English, Filipino, and Taglish.  
Eight categories — alerts, finance, job search, meetings, personal, promotions,  
school, and work tasks.  
The distribution is intentionally balanced to avoid majority-class bias.

All emails are either human-written from real academic contexts  
or synthetically generated to fill gaps — clearly labeled either way."

---

### SCENE 4 (1:32–1:58)
"Before any classification, every email passes through our NLP pipeline:  
strip HTML tags, lowercase everything, remove punctuation, then tokenize.

One important note: we did explore stop-word removal, stemming, and lemmatization  
as NLP course exercises — but we did NOT include them in the production classifier.  
Why? Negation. The phrase 'not available' becomes 'available' after stemming —  
completely reversing the meaning."

---

### SCENE 5 (2:02–2:28)
"The core of our system is SBERT: paraphrase-multilingual-MiniLM-L12-v2.  
This model maps text from over fifty languages into the same 384-dimensional space.

Watch what happens to these three semantically identical sentences —  
one in English, one in Filipino, one in Taglish.  
Despite different words, different scripts, different grammar —  
all three land close together in embedding space.  
That proximity is what allows our classifier to work across languages."

---

### SCENE 10 (5:02–5:18)
"To summarize our contributions:  
One — a multilingual hybrid classifier for Philippine academic email contexts.  
Two — a Bi-LSTM-CRF NER tagger for Taglish BIO sequences.  
Three — a Rocchio adaptation method that runs at O(d) with no retraining.  
Four — a balanced multilingual dataset of 430 annotated emails.

Limitations: small test set, closed category system, negation handling, and  
SBERT inference latency of around 120 milliseconds without GPU."
