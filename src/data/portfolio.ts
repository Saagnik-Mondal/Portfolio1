// All site content lives here. Every number comes from the project's own
// results (see resumes/Interview_Prep/Project_Guide.md). Do not round up or invent.

export const profile = {
  name: 'Saagnik Mondal',
  role: 'AI / ML Engineer',
  roleLong: 'Machine learning engineer & researcher',
  tagline: 'B.Tech CSE · JGEC · Class of 2027',
  email: 'sm2744@cse.jgec.ac.in',
  github: 'https://github.com/Saagnik-Mondal',
  linkedin: 'https://www.linkedin.com/in/saagnik-mondal/',
  status: 'Open to 2027 internships and full-time roles',
}

export type ChapterId = 'isl' | 'medical' | 'rag' | 'leak' | 'fraud'
export type Step = { value?: string; text: string }
export type Chapter = {
  id: ChapterId
  code: string
  title: string
  kind: string
  year: string
  summary: string
  headline: string
  headlineLabel: string
  steps: Step[]
  tech: string[]
  link?: string
  note?: string
}

export const chapters: Chapter[] = [
  {
    id: 'medical',
    code: 'MEDICAL_AI',
    title: 'Calibrated Tropical Disease Diagnosis',
    kind: 'Medical AI · Lead researcher',
    year: '2024–25',
    headline: '1.02%',
    headlineLabel: 'calibration error',
    summary:
      'A diagnosis model whose confidence can be trusted, with an explanation for every prediction. Accepted at a national conference.',
    steps: [
      { value: '5', text: 'clinical datasets merged into one table' },
      { value: '7,368', text: 'duplicate records removed; they were inflating the results' },
      { value: '10,895 × 468', text: 'unique rows × features left to learn from' },
      { value: '33', text: 'diseases to tell apart' },
      { value: '500 trees', text: 'Random Forest, max depth 20' },
      { value: '1.02%', text: 'expected calibration error after isotonic regression and histogram binning' },
      { value: '89.96%', text: 'accuracy on 1,635 held-out cases' },
      { value: '100%', text: 'F1 on malaria, dengue and typhoid' },
      { value: 'SHAP', text: 'explains every single prediction' },
      { value: 'Accepted', text: 'National Conference on Advanced Computing in Sustainable Development, 2025' },
    ],
    tech: ['scikit-learn', 'SHAP', 'Pandas', 'Calibration'],
    note: 'Paper accepted, 2025',
  },
  {
    id: 'rag',
    code: 'RETRIEVAL',
    title: 'ragbench: retrieval for RAG',
    kind: 'LLMs · Retrieval · Research',
    year: '2026',
    headline: '0.726',
    headlineLabel: 'nDCG@10, hybrid',
    summary:
      'A benchmark of four ways to find the right passages for an LLM (BM25, dense, hybrid, reranked), with a FastAPI service and calibrated confidence so the system knows when not to answer.',
    steps: [
      { text: 'Every document becomes a point in embedding space' },
      { text: 'A question arrives and is embedded the same way' },
      { value: '0.669', text: 'nDCG@10 with BM25 keyword search alone' },
      { value: '0.726', text: 'nDCG@10 with hybrid search: keywords plus embeddings' },
      { text: 'A cross-encoder re-reads and reorders the shortlist, the subject of my co-authored paper (submitted to ICRCICN 2027)' },
      { value: '84%', text: 'precision while answering 54% of questions with calibrated confidence, instead of 16%' },
    ],
    tech: ['Python', 'scikit-learn', 'FastAPI'],
    link: 'https://github.com/Saagnik-Mondal/ragbench',
  },
  {
    id: 'isl',
    code: 'ISL_CALL',
    title: 'ISL Call',
    kind: 'Computer vision · Real-time',
    year: '2026',
    headline: '79.3%',
    headlineLabel: 'on unseen signers',
    summary:
      'A private browser video-call app for a hearing person and a Deaf person. Speech is shown as Indian Sign Language clips; signs become text and speech.',
    steps: [
      { value: '4,284', text: 'sign videos (58 GB), with resumable, CRC-checked downloads' },
      { value: '21', text: 'hand landmarks per frame, extracted with MediaPipe' },
      { text: 'The browser computes features exactly as training did; a shared test fixture proves it' },
      { value: '262', text: 'signs the recognizer knows' },
      { value: '79.3%', text: 'top-1 accuracy on signers it never saw in training' },
      { value: '44.9 → 57.4%', text: 'on webcam-quality video, after training on degraded copies' },
      { value: 'ONNX', text: 'runs in the browser during end-to-end encrypted calls; nothing is stored' },
    ],
    tech: ['PyTorch', 'MediaPipe', 'ONNX', 'WebRTC'],
    note: 'Code private for now',
  },
  {
    id: 'leak',
    code: 'LEAKCHECK',
    title: 'leakcheck: is that accuracy real?',
    kind: 'Data quality · Open source',
    year: '2026',
    headline: '69.6%',
    headlineLabel: 'test rows already in train',
    summary:
      'A command-line auditor that finds duplicate rows, conflicting labels and train/test overlap, the mistakes that make a model look better than it is.',
    steps: [
      { text: 'Two files: the training set and the test set' },
      { text: 'leakcheck compares every row across both files' },
      { value: '69.6%', text: 'of one public dataset’s test file was already in its training file' },
      { value: '23.2%', text: 'duplicate rows in another public dataset of 247k rows' },
      { text: 'Rows with the same features but different labels are flagged too' },
    ],
    tech: ['Python', 'Pandas', 'pytest'],
    link: 'https://github.com/Saagnik-Mondal/leakcheck',
  },
  {
    id: 'fraud',
    code: 'FRAUD_SCAN',
    title: 'Suspicious Transactions & Mule Accounts',
    kind: 'Machine learning · Finance',
    year: '2026',
    headline: '0.914',
    headlineLabel: 'PR-AUC',
    summary:
      'Finding the few fraud cases in a huge, very imbalanced banking dataset, and refusing a score that was too good to be true.',
    steps: [
      { value: '111 : 1', text: 'normal to fraud: 81 fraud cases among 9,001 normal ones' },
      { value: '3,923 → 3,117', text: 'columns after cleaning (28% missing on average)' },
      { text: 'A leaky “account blocked” column faked a perfect score; it was detected and removed' },
      { value: '0.914', text: 'PR-AUC with XGBoost and 5-fold cross-validation' },
      { value: '68 / 81', text: 'fraud cases caught' },
      { value: '1', text: 'false alarm in 9,001 normal transactions' },
      { value: 'SHAP', text: 'explains why each account was flagged' },
    ],
    tech: ['XGBoost', 'SHAP', 'Pandas'],
    link: 'https://github.com/Saagnik-Mondal/-Detection-of-Suspicious-Transactions-and-Mule-Accounts',
  },
]

export type Project = {
  title: string
  file: string
  kind: string
  summary: string
  metrics: { value: string; label: string }[]
  tech: string[]
  link?: string
}

export const systems: Project[] = [
  {
    title: 'ML Sentinel',
    file: 'ml_sentinel',
    kind: 'MLOps',
    summary:
      'Serves a fraud model behind an API, logs every prediction to PostgreSQL, detects data drift (KS, chi-square) and retrains automatically, with versioned models and live dashboards.',
    metrics: [],
    tech: ['FastAPI', 'Docker', 'MLflow', 'PostgreSQL', 'Grafana'],
    link: 'https://github.com/Saagnik-Mondal/ai-platform',
  },
  {
    title: 'India Payments Growth Case',
    file: 'india_payments',
    kind: 'Analytics · Product',
    summary:
      'SQL on 34 quarters of PhonePe Pulse data across 783 districts; CI rebuilds every result on each push. Recommends a growth change, a north-star metric and a sized A/B test.',
    metrics: [
      { value: '170', label: 'large districts with low usage per user' },
      { value: '0.10', label: 'Spearman: merchant density barely predicts usage' },
    ],
    tech: ['SQL', 'DuckDB', 'Python'],
    link: 'https://github.com/Saagnik-Mondal/india-payments-product-case',
  },
  {
    title: 'Olist Review Drivers',
    file: 'olist_reviews',
    kind: 'Analytics · Product',
    summary: 'About 100,000 marketplace orders: what drives 1–2 star reviews, where the delay happens, and which fix to test first.',
    metrics: [{ value: '8% → 34%', label: '8% of orders arrive late, yet cause 34% of 1–2 star reviews' }],
    tech: ['SQL', 'DuckDB', 'Python'],
    link: 'https://github.com/Saagnik-Mondal/olist-product-analytics',
  },
]

export const moreWork: { title: string; text: string; tag: string; link?: string }[] = [
  { title: 'Rookery', text: 'Chess engine written from scratch; every change is checked with statistical match tests.', tag: 'private' },
  { title: 'Personal Chess Coach', text: 'Imports 118,000+ games and reviews mine with my own engine. Found 92% of my recent losses were on time.', tag: 'private' },
  { title: 'Self-Correcting RAG', text: 'Splits an answer into claims, checks each against the sources and rewrites only the unsupported ones.', tag: 'college' },
  { title: 'Smart Buddy', text: 'Amazon Echo answers from a local LLM (Qwen3 4B via Ollama) with web search and follow-up memory.', tag: 'personal' },
  { title: 'Chest X-Ray Pneumonia CNN', text: 'Early CNN project classifying chest X-rays.', tag: '40 ★', link: 'https://github.com/Saagnik-Mondal/Chest-X-Ray-Images-Pneumonia-' },
]

export const publications = [
  {
    title: 'Calibrated Tropical Disease Diagnosis: A Multi-Layer Framework with Explainability and Temporal Reasoning',
    authors: 'Saagnik Mondal, et al.',
    venue: 'National Conference on Advanced Computing in Sustainable Development',
    year: '2025',
    status: 'Accepted',
    role: 'Lead author',
    story: '#medical',
    results: [
      { value: '89.96%', label: 'accuracy on 1,635 held-out cases' },
      { value: '1.02%', label: 'expected calibration error' },
      { value: '100%', label: 'F1 on malaria, dengue and typhoid' },
    ],
  },
  {
    title: 'An Empirical Study of Cross-Encoder Reranking for Evidence-Grounded Retrieval-Augmented Generation',
    authors: 'Co-author',
    venue: 'ICRCICN',
    year: '2027',
    status: 'Submitted',
    role: 'Co-author',
    story: '#rag',
    results: [
      { value: '0.669 → 0.726', label: 'nDCG@10, keyword search → hybrid' },
      { value: '84%', label: 'precision with calibrated abstention' },
      { value: '54%', label: 'of questions answered, up from 16%' },
    ],
  },
]

export const experience = [
  {
    role: 'Lead Researcher, Medical AI',
    org: 'Independent research · JGEC',
    period: 'Jun 2024 – Dec 2025',
    points: [
      'Merged five clinical datasets into 10,895 unique rows, removing 7,368 duplicates that inflated results.',
      'Built and calibrated the diagnosis model (89.96% accuracy, 1.02% ECE) and wrote the accepted paper.',
    ],
  },
  {
    role: 'Project Manager Intern',
    org: 'Pehchaan The Street School · Remote',
    period: 'Jun 2025 – Aug 2025',
    points: ['Tracked timelines and volunteer performance across centers; wrote impact reports that guided program decisions.'],
  },
]

export const education = [
  { title: 'B.Tech, Computer Science & Engineering', org: 'Jalpaiguri Government Engineering College', period: '2023 – 2027' },
  {
    title: 'Certification Program in AI & ML',
    org: 'Vishlesan i-Hub, IIT Patna, with Masai · Certificate of Excellence in Evaluation',
    period: '2025 – 2026',
  },
]

export const toolkit = [
  { group: 'machine-learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'LightGBM', 'SHAP', 'MediaPipe', 'ONNX'] },
  { group: 'llm', items: ['RAG', 'Retrieval evaluation', 'Structured output', 'Ollama', 'LangGraph'] },
  { group: 'data', items: ['Python', 'SQL', 'Pandas', 'NumPy', 'DuckDB', 'PostgreSQL', 'SQLite'] },
  { group: 'engineering', items: ['FastAPI', 'Docker', 'MLflow', 'Git', 'GitHub Actions', 'pytest'] },
  { group: 'analysis', items: ['Statistics', 'A/B test design', 'Calibration', 'Matplotlib', 'Grafana', 'Streamlit'] },
]

export const navLinks = [
  { label: 'Research', href: '#research' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'References', href: '#references' },
  { label: 'Contact', href: '#contact' },
]
