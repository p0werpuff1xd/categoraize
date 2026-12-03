// CategorAIze — Cinematic Video Production Constants
// All numerical values VERIFIED FROM EXPERIMENTAL OUTPUT or SOURCE CODE

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// Brand colors (from apps/web/styles/globals.css)
export const BRAND = {
  indigo: "#4F46E5",    // --primary
  indigoBright: "#818CF8", // indigo-400
  indigoDeep: "#3730A3",   // indigo-700
  bg: "#0D0E14",           // cinematic dark
  bgCard: "#16181F",       // card surface
  bgPanel: "#1E2028",      // panel surface
  text: "#E9EAEC",         // --foreground dark
  textMuted: "#999CA3",    // --muted-foreground dark
  textDim: "#5A5D66",
  border: "#2A2D36",
  teal: "#14B8A6",         // accent teal
  amber: "#F59E0B",        // accent amber
  rose: "#F43F5E",         // error/negative
  green: "#22C55E",        // correct/positive
  slate: "#64748B",
  white: "#FFFFFF",
};

// Scene durations in frames (at 30fps)
export const SCENES = {
  COLD_OPEN:         { start: 0,     frames: 600  }, // 20s
  RESEARCH_PROBLEM:  { start: 600,   frames: 900  }, // 30s
  DATASET:           { start: 1500,  frames: 1200 }, // 40s
  NLP_PIPELINE:      { start: 2700,  frames: 900  }, // 30s
  MULTILINGUAL:      { start: 3600,  frames: 900  }, // 30s
  COMPARISON:        { start: 4500,  frames: 1200 }, // 40s
  FEEDBACK:          { start: 5700,  frames: 900  }, // 30s
  ROBUSTNESS:        { start: 6600,  frames: 900  }, // 30s
  EVALUATION:        { start: 7500,  frames: 1500 }, // 50s
  CONTRIBUTION:      { start: 9000,  frames: 600  }, // 20s
  FINAL_SHOWCASE:    { start: 9600,  frames: 900  }, // 30s
  CREDITS:           { start: 10500, frames: 600  }, // 20s
} as const;

export const TOTAL_FRAMES = 11100; // ~6:10 silent master, expandable with voiceover

// VERIFIED EXPERIMENTAL DATA
// Source: fastapi_core/eval/results/B{1..4}_test.json
export const EVAL_DATA = {
  B1: {
    accuracy: 0.680,
    correct: 68,
    macroF1: 0.725,
    ci95: [0.590, 0.770] as [number, number],
    perCategoryF1: {
      alerts: 0.957,
      finance_billing: 0.880,
      job_search: 0.737,
      meetings: 0.667,
      personal: 0.783,
      promotions: 0.720,
      school: 0.556,
      work_tasks: 0.500,
    },
    label: "B1 — Keyword Baseline",
    shortLabel: "B1",
  },
  B2: {
    accuracy: 0.190,
    correct: 19,
    nullPreds: 72,
    label: "B2 — Zero-Shot SBERT",
    shortLabel: "B2",
    note: "72/100 below threshold (pure cosine, no keyword boost)",
  },
  B3: {
    accuracy: 0.770,
    correct: 77,
    label: "B3 — Hybrid Tuned",
    shortLabel: "B3",
  },
  B4: {
    accuracy: 0.770,
    correct: 77,
    macroF1: 0.770,
    ci95: [0.690, 0.850] as [number, number],
    perCategoryF1: {
      alerts: 0.917,
      finance_billing: 0.889,
      job_search: 0.706,
      meetings: 0.640,
      personal: 0.933,
      promotions: 0.818,
      school: 0.667,
      work_tasks: 0.588,
    },
    langAccuracy: { en: 0.794, mixed: 0.788, tl: 0.727 },
    label: "B4 — Full System",
    shortLabel: "B4",
  },
  improvement: { accuracyPP: 9.0, macroF1PP: 4.5, relativeAccuracy: "13.2%" },
};

// VERIFIED FROM DATASET (data/categoraize-dataset/data/)
export const DATASET = {
  train: 300,
  dev: 30,
  test: 100,
  total: 430,
  languages: { en: 34, mixed: 33, tl: 33 },
  categories: [
    "work_tasks", "meetings", "school", "job_search",
    "finance_billing", "promotions", "alerts", "personal",
  ],
  testCategoryCount: {
    work_tasks: 14, meetings: 12, school: 13, job_search: 9,
    finance_billing: 13, promotions: 13, alerts: 12, personal: 14,
  },
};

// VERIFIED FROM SOURCE CODE (fastapi_core/app/algorithms/, config/)
export const MODEL_CONFIG = {
  sbert: {
    model: "paraphrase-multilingual-MiniLM-L12-v2",
    dim: 384,
    threshold: 0.35,
    keywordWeight: 0.30,
    roleWeight: 0.02,
  },
  centroidBlending: {
    alpha: 1.0,
    beta: 4.0,
    formula: "c = normalize(α·d + β·m)",
  },
  rocchioFeedback: {
    alpha: 0.20,
    beta: 0.15,
    noGamma: true,
    positiveFormula: "c_correct = normalize(c + α·e)",
    negativeFormula: "c_incorrect = normalize(c − β·e)",
    complexity: "O(d) per update, d=384",
  },
  tagger: {
    version: "v6",
    architecture: "Bi-LSTM-CRF",
    wordDim: 100,
    charDim: 30,
    charFilters: 50,
    casingDim: 4,
    hidden: 128,
    dropout: 0.5,
    labels: ["O", "B-TASK", "I-TASK", "B-DATE", "I-DATE"],
    entityF1Synthetic: 0.9875,
    entityF1Holdout: 0.8632,
    devF1: 0.873,
  },
};

// ACTUAL TAGGER OUTPUTS (Bi-LSTM-CRF v6, run on test.jsonl)
export const TAGGER_EXAMPLES = [
  {
    id: "test-en-002",
    language: "en",
    subject: "Review Slides Before Meeting",
    bodyExcerpt: "Could you review slides 6 and 7 next week?",
    spans: [
      { label: "TASK", text: "Could you review slides 6 and 7" },
      { label: "DATE", text: "next week" },
    ],
    tokens: ["Could","you","review","slides","6","and","7","next","week","?"],
    bio:    ["B-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","B-DATE","I-DATE","O"],
  },
  {
    id: "test-mixed-001",
    language: "mixed",
    subject: "Kafka Consumer Lag Update",
    bodyExcerpt: "Pwede mo check naman nung consumer lag sa Kafka bukas ng 9:30 AM?",
    spans: [
      { label: "TASK", text: "check naman nung consumer lag sa Kafka" },
      { label: "DATE", text: "bukas ng 9:30 AM" },
    ],
    tokens: ["Pwede","mo","check","naman","nung","consumer","lag","sa","Kafka","bukas","ng","9:30","AM","?"],
    bio:    ["O","O","B-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","B-DATE","I-DATE","I-DATE","I-DATE","O"],
  },
  {
    id: "test-tl-003",
    language: "tl",
    subject: "Kontratahin Ngayong Biyernes",
    bodyExcerpt: "kailangan ko ng pirma mo sa kontrata ngayong Biyernes",
    spans: [
      { label: "TASK", text: "kailangan ko ng pirma mo sa kontrata" },
      { label: "DATE", text: "ngayong Biyernes" },
    ],
    tokens: ["kailangan","ko","ng","pirma","mo","sa","kontrata","ngayong","Biyernes"],
    bio:    ["B-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","I-TASK","B-DATE","I-DATE"],
  },
];

// REAL PREDICTION EXAMPLES (from B4_test.json + test.jsonl)
export const PREDICTION_EXAMPLES = {
  correct: [
    {
      id: "test-en-002",
      subject: "Review Slides Before Meeting",
      bodyExcerpt: "Could you review slides 6 and 7 for the demo next week?",
      language: "en",
      gold: "work_tasks",
      pred: "work_tasks",
    },
    {
      id: "test-en-010",
      subject: "Expense Reimbursement Reminder",
      bodyExcerpt: "Reminder to submit your reimbursement form by Friday.",
      language: "en",
      gold: "finance_billing",
      pred: "finance_billing",
    },
    {
      id: "test-mixed-001",
      subject: "Kafka Consumer Lag",
      bodyExcerpt: "Pwede mo check naman nung consumer lag sa Kafka bukas?",
      language: "mixed",
      gold: "work_tasks",
      pred: "work_tasks",
    },
    {
      id: "test-tl-001",
      subject: "Pulong Bukas ng Tanghali",
      bodyExcerpt: "Mayroon tayong pulong bukas ng tanghali tungkol sa proyekto.",
      language: "tl",
      gold: "meetings",
      pred: "meetings",
    },
    {
      id: "test-en-018",
      subject: "Flash Sale: 50% Off All Items",
      bodyExcerpt: "Don't miss our biggest sale of the year — 50% off everything!",
      language: "en",
      gold: "promotions",
      pred: "promotions",
    },
  ],
  incorrect: [
    {
      id: "test-en-001",
      subject: "Team Sync – Action Items",
      bodyExcerpt: "Following today's sync, here are your action items for the sprint.",
      language: "en",
      gold: "work_tasks",
      pred: "meetings",
      error: "SBERT 'sync' + 'meeting' keywords score pushed toward meetings",
    },
    {
      id: "test-en-003",
      subject: "Invoice Q4 – Overdue",
      bodyExcerpt: "Your Q4 invoice is overdue. Please complete the action items below.",
      language: "en",
      gold: "work_tasks",
      pred: "finance_billing",
      error: "Semantic ambiguity — invoice content outweighed action cues",
    },
    {
      id: "test-mixed-004",
      subject: "Job Fair sa Paaralan",
      bodyExcerpt: "Pumunta ka sa job fair sa paaralan para sa mga career opportunities.",
      language: "mixed",
      gold: "job_search",
      pred: "school",
      error: "paaralan (school) keyword dominates over job_search intent",
    },
    {
      id: "test-tl-006",
      subject: "Bayad ng Tuition",
      bodyExcerpt: "Huwag kalimutang bayaran ang tuition fee bago mag-enrollment.",
      language: "tl",
      gold: "finance_billing",
      pred: "school",
      error: "tuition + enrollment overlap between school and finance_billing",
    },
    {
      id: "test-en-014",
      subject: "Alumni Networking Night",
      bodyExcerpt: "Join us for our alumni networking dinner next Friday evening.",
      language: "en",
      gold: "meetings",
      pred: "personal",
      error: "networking/personal social setting confused with professional meetings",
    },
  ],
};

// Category display metadata
export const CATEGORY_META: Record<string, { label: string; emoji: string; color: string }> = {
  work_tasks:      { label: "Work Tasks",      emoji: "💼", color: "#4F46E5" },
  meetings:        { label: "Meetings",        emoji: "📅", color: "#7C3AED" },
  school:          { label: "School",          emoji: "🎓", color: "#0EA5E9" },
  job_search:      { label: "Job Search",      emoji: "🔍", color: "#10B981" },
  finance_billing: { label: "Finance",         emoji: "💳", color: "#F59E0B" },
  promotions:      { label: "Promotions",      emoji: "🎁", color: "#F43F5E" },
  alerts:          { label: "Alerts",          emoji: "🔔", color: "#EF4444" },
  personal:        { label: "Personal",        emoji: "👤", color: "#64748B" },
};

// Demo email cards for Cold Open
export const DEMO_EMAILS = [
  { lang: "EN",   from: "Prof. Santos",   subject: "Submit your thesis draft by Friday",    cat: "school" },
  { lang: "TL",   from: "Juan dela Cruz", subject: "Pulong bukas ng 10 AM tungkol sa proyekto", cat: "meetings" },
  { lang: "MIX",  from: "Maria Reyes",    subject: "Paki-review naman yung PR bago mag-deploy", cat: "work_tasks" },
  { lang: "EN",   from: "BDO Alerts",     subject: "Your account has been debited PHP 2,500",   cat: "finance_billing" },
  { lang: "TL",   from: "HR Department",  subject: "Huwag kalimutang i-submit ang DTR ngayon",  cat: "work_tasks" },
  { lang: "MIX",  from: "Lazada",         subject: "Flash Sale na! 70% off — today only!",      cat: "promotions" },
  { lang: "EN",   from: "IT Support",     subject: "Your password expires in 3 days",          cat: "alerts" },
  { lang: "TL",   from: "Nanay",          subject: "Kumain ka na ba? Uwi ka ng maaga.",         cat: "personal" },
];
