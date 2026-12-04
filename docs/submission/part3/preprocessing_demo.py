"""Part 3 demonstration: preprocessing steps on development emails (M02).

Uses only code in the repository plus NLTK's stemmers (no data downloads),
scikit-learn's English stopword list, and the cached SBERT model.
Development split only; the frozen test split is not read.
"""
import json, math, sys
from pathlib import Path

sys.path.insert(0, "/home/user/categoraize/fastapi_core")
from nltk.stem import PorterStemmer, SnowballStemmer
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
from app.nlp.pii import mask_pii
from app.nlp.taglish_cleaner import normalize as taglish_normalize
from app.nlp.tokens import tokenize
from app.services.embeddings import _email_units

DEV = Path("/home/user/categoraize/fastapi_core/data/categoraize-dataset/data/dev.jsonl")
OUT = Path("/tmp/claude-0/-home-user-categoraize/7c9522e2-795f-5399-984d-da01d274f454/scratchpad/part3")
porter, snow = PorterStemmer(), SnowballStemmer("english")

# Table 3.2 check
task_vocab = ["submitted","submitting","deadlines","reviewing","attached","meetings",
              "approving","preferences","extended","updates","requirements"]
stems = [{"original": w, "porter": porter.stem(w), "snowball": snow.stem(w)} for w in task_vocab]

records = [json.loads(l) for l in DEV.open(encoding="utf-8")]
examples = []
picked = [r for lang in ("en","mixed","tl") for r in [x for x in records if x["language"]==lang][:4]]
for r in picked:
    raw_body = r["body"]
    masked = mask_pii(raw_body)
    masked_text = getattr(masked, "text", masked)
    units = _email_units(r["subject"], masked_text)
    toks = [t.text for t in tokenize(masked_text)]
    no_stop = [t for t in toks if t.lower() not in ENGLISH_STOP_WORDS]
    examples.append({
        "id": r["id"], "language": r["language"], "gold": r["gold_category"],
        "subject": r["subject"], "body": raw_body,
        "pii_masked": masked_text != raw_body,
        "units": units[:3],
        "tokens_first12": toks[:12],
        "stopwords_removed_first12": no_stop[:12],
        "stopword_drop_count": len(toks) - len(no_stop),
        "token_count": len(toks),
        "porter_first8": [porter.stem(t.lower()) for t in toks[:8]],
        "snowball_first8": [snow.stem(t.lower()) for t in toks[:8]],
        "taglish_normalized": taglish_normalize(raw_body)[:200],
    })

# SBERT effect of stopword removal, cached model only
import os
os.environ["HF_HUB_OFFLINE"] = "1"
from sentence_transformers import SentenceTransformer
model = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2", local_files_only=True)
def cos(a, b): return sum(x*y for x, y in zip(a, b))
for ex, r in zip(examples, picked):
    masked_text = getattr(mask_pii(r["body"]), "text", r["body"])
    raw_text = None
    all_toks = [t.text for t in tokenize(masked_text)]
    baseline = " ".join(all_toks)
    stripped = " ".join(t for t in all_toks if t.lower() not in ENGLISH_STOP_WORDS)
    e1, e2 = model.encode([baseline, stripped], normalize_embeddings=True)
    ex["cosine_raw_vs_no_stopwords"] = round(float(cos(e1, e2)), 4)

(OUT / "results.json").write_text(json.dumps({"stems": stems, "examples": examples}, ensure_ascii=False, indent=1), encoding="utf-8")
print("stems:"); [print(s) for s in stems]
print("examples:", len(examples))
for ex in examples[:3]:
    print(json.dumps(ex, ensure_ascii=False)[:500])
