"""Spelling/slang robustness and text-cleaning check. Development-style examples written for this test; no test-split emails are used."""
import json, os, sys, unicodedata, re
os.environ["HF_HUB_OFFLINE"] = "1"
sys.path.insert(0, "/home/user/categoraize/fastapi_core")
from sentence_transformers import SentenceTransformer
from app.nlp.tokens import tokenize
cats = json.load(open("/home/user/categoraize/fastapi_core/data/categoraize-dataset/data/categories.json", encoding="utf-8"))
cat_names = [c["slug"] for c in cats] if isinstance(cats, list) else list(cats)
cat_desc = [(c["slug"], c["description"]) for c in cats] if isinstance(cats, list) else [(k, v["description"]) for k, v in cats.items()]
model = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2", local_files_only=True)
desc_vecs = model.encode([d for _, d in cat_desc], normalize_embeddings=True)
def zero_shot(text):
    v = model.encode([text], normalize_embeddings=True)[0]
    sims = desc_vecs @ v
    return cat_desc[int(sims.argmax())][0], round(float(sims.max()), 3)
def cos(a, b): return float(sum(x*y for x, y in zip(a, b)))

SPELL = [
 ("Please submit the report by Friday.", "Pls sbmt the rprt by Fri."),
 ("Meeting tomorrow at 10 AM.", "Mtg tmrw at 10am"),
 ("Your invoice is overdue.", "ur invoce is overdue"),
 ("Kailangan mong isumite ang report bukas.", "Kailangan mo isumite report bukas"),
 ("Pakisend ang resume mo.", "pa-send ung resume mo"),
 ("Congratulations, you got the job!", "congrats u got the jb!!"),
 ("Please review the contract today.", "pls rvw the contrct today"),
 ("Your password was changed.", "pswd changed, not u?"),
 ("Magkita tayo bukas ng alas-tres.", "magkita tayo bkas ng alas3"),
 ("Deadline ng thesis draft bukas ng hapon.", "deadline ng thesis drft bukas ng hapon"),
]
spell_rows = []
for orig, var in SPELL:
    eo, ev = model.encode([orig, var], normalize_embeddings=True)
    co, so = zero_shot(orig); cv, sv = zero_shot(var)
    spell_rows.append({"original": orig, "variant": var, "cosine": round(cos(eo, ev), 3),
                       "zero_shot_original": co, "zero_shot_variant": cv, "category_changed": co != cv})

def clean(t):
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"<[^>]+>", "", t)
    t = t.replace("​", "").replace("‌", "").replace("‍", "")
    t = t.replace("“", '"').replace("”", '"').replace("’", "'").replace("–", "-")
    t = re.sub(r"\s+", " ", t).strip()
    return t
CLEAN = [
 "Hi  Alex,\n\nthe report   is\tready.",
 "IMPORTANT!!! SUBMIT NOW",
 "Re: “Deadline” – don’t miss it",
 "<b>Meeting</b> at 3 PM",
 "Ang report ay​ ready na",
 "Café review tomorrow",
]
clean_rows = []
for raw in CLEAN:
    cl = clean(raw)
    er, ec = model.encode([raw, cl], normalize_embeddings=True)
    clean_rows.append({"raw": raw, "cleaned": cl, "cosine": round(cos(er, ec), 3), "changed": raw != cl})

out = {"spelling": spell_rows, "cleaning": clean_rows}
json.dump(out, open("noise_results.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for r in spell_rows: print(r)
for r in clean_rows: print(r)
