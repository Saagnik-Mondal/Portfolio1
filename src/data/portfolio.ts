// All site content lives here. Every number comes from the project's own
// results (see resumes/Interview_Prep/Project_Guide.md). Do not round up.

export const profile = {
  name: 'Saagnik Mondal',
  role: 'AI / ML Engineer',
  tagline: 'B.Tech CSE, JGEC · Class of 2027',
  email: 'sm2744@cse.jgec.ac.in',
  github: 'https://github.com/Saagnik-Mondal',
  linkedin: 'https://www.linkedin.com/in/saagnik-mondal/',
  status: 'Open to 2027 internships and full-time roles',
}

export const heroStats = [
  { value: '79.3%', label: 'top-1 accuracy on signers the model never saw', source: 'ISL Call' },
  { value: '1.02%', label: 'calibration error across 33 diseases', source: 'Medical AI paper' },
  { value: '0.914', label: 'PR-AUC on 111:1 imbalanced fraud data', source: 'Fraud detection' },
  { value: '23.2%', label: 'duplicate rows found in a public 247k-row dataset', source: 'leakcheck' },
]

export type Metric = { value: string; label: string }
export type Project = {
  slug: string
  title: string
  kind: string
  year: string
  summary: string
  metrics: Metric[]
  tech: string[]
  link?: string
  note?: string
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: 'isl-call',
    title: 'ISL Call',
    kind: 'Computer vision · Real-time',
    year: '2026',
    summary:
      'A private browser video-call app for a hearing person and a Deaf person. Speech is shown as Indian Sign Language clips, and signs become text and speech. I built the video pipeline, trained the recognizer and run it in the browser.',
    metrics: [
      { value: '262', label: 'signs recognized' },
      { value: '79.3%', label: 'top-1 on held-out signers' },
      { value: '44.9 → 57.4%', label: 'on webcam-quality video, after training on degraded copies' },
      { value: '4,284', label: 'videos (58 GB) processed' },
    ],
    tech: ['PyTorch', 'MediaPipe', 'ONNX', 'WebRTC'],
    note: 'Code private for now',
    featured: true,
  },
  {
    slug: 'medical-ai',
    title: 'Calibrated Tropical Disease Diagnosis',
    kind: 'Medical AI · Research',
    year: '2024–25',
    summary:
      'Lead researcher. Merged five clinical datasets, removed the duplicates that were inflating results, and built a Random Forest whose confidence can be trusted, with SHAP explanations for every prediction. Accepted at a national conference.',
    metrics: [
      { value: '89.96%', label: 'accuracy across 33 diseases' },
      { value: '1.02%', label: 'expected calibration error' },
      { value: '100%', label: 'F1 on malaria, dengue and typhoid' },
      { value: '7,368', label: 'duplicate records removed' },
    ],
    tech: ['scikit-learn', 'SHAP', 'Pandas', 'Calibration'],
    note: 'Paper accepted, 2025',
    featured: true,
  },
  {
    slug: 'ragbench',
    title: 'ragbench',
    kind: 'LLMs · Retrieval',
    year: '2026',
    summary:
      'Benchmark of four retrieval methods for RAG (BM25, dense, hybrid, reranked), with a FastAPI service and calibrated confidence so the system knows when not to answer.',
    metrics: [
      { value: '0.726', label: 'nDCG@10 for hybrid, vs 0.669 for BM25' },
      { value: '84%', label: 'precision while answering 54% of questions (was 16%)' },
    ],
    tech: ['Python', 'scikit-learn', 'FastAPI'],
    link: 'https://github.com/Saagnik-Mondal/ragbench',
  },
  {
    slug: 'leakcheck',
    title: 'leakcheck',
    kind: 'Data quality · Open source',
    year: '2026',
    summary:
      '“Is that accuracy real?” A command-line auditor for duplicate rows, conflicting labels and train/test overlap in labelled datasets.',
    metrics: [
      { value: '23.2%', label: 'duplicates in a public 247k-row dataset' },
      { value: '69.6%', label: 'of another test set already in its training set' },
    ],
    tech: ['Python', 'Pandas', 'pytest'],
    link: 'https://github.com/Saagnik-Mondal/leakcheck',
  },
  {
    slug: 'fraud',
    title: 'Suspicious Transactions & Mule Accounts',
    kind: 'Machine learning · Finance',
    year: '2026',
    summary:
      'XGBoost on a 111:1 imbalanced banking dataset with 3,923 features. Found and removed a leaky “account blocked” column that faked a perfect score; SHAP explains each flag.',
    metrics: [
      { value: '0.914', label: 'PR-AUC, 5-fold cross-validation' },
      { value: '68 / 81', label: 'fraud cases caught, 1 false alarm in 9,001' },
    ],
    tech: ['XGBoost', 'SHAP', 'Pandas'],
    link: 'https://github.com/Saagnik-Mondal/-Detection-of-Suspicious-Transactions-and-Mule-Accounts',
  },
  {
    slug: 'ml-sentinel',
    title: 'ML Sentinel',
    kind: 'MLOps',
    year: '2026',
    summary:
      'Serves a fraud model behind an API, logs every prediction to PostgreSQL, detects data drift (KS, chi-square) and retrains automatically, with versioned models and live dashboards.',
    metrics: [],
    tech: ['FastAPI', 'Docker', 'MLflow', 'PostgreSQL', 'Grafana'],
    link: 'https://github.com/Saagnik-Mondal/ai-platform',
  },
  {
    slug: 'payments',
    title: 'India Payments Growth Case',
    kind: 'Analytics · Product',
    year: '2026',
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
    slug: 'olist',
    title: 'Olist Marketplace Review Drivers',
    kind: 'Analytics · Product',
    year: '2026',
    summary:
      'About 100,000 marketplace orders: what actually drives 1–2 star reviews, where the delay happens, and which fix to test first.',
    metrics: [
      { value: '8% → 34%', label: '8% of orders arrive late, yet cause 34% of 1–2 star reviews' },
    ],
    tech: ['SQL', 'DuckDB', 'Python'],
    link: 'https://github.com/Saagnik-Mondal/olist-product-analytics',
  },
]

export const moreWork: { title: string; text: string; tag: string; link?: string }[] = [
  { title: 'Rookery', text: 'Chess engine written from scratch; every change is checked with statistical match tests.', tag: 'Private' },
  { title: 'Personal Chess Coach', text: 'Imports 118,000+ games and reviews mine with my own engine. Found 92% of my recent losses were on time.', tag: 'Private' },
  { title: 'Self-Correcting RAG', text: 'Splits an answer into claims, checks each against the sources and rewrites only the unsupported ones.', tag: 'College project' },
  { title: 'Smart Buddy', text: 'Amazon Echo answers from a local LLM (Qwen3 4B via Ollama) with web search and follow-up memory.', tag: 'Personal' },
  { title: 'Chest X-Ray Pneumonia CNN', text: 'Early CNN project classifying chest X-rays.', tag: '40 ★ on GitHub', link: 'https://github.com/Saagnik-Mondal/Chest-X-Ray-Images-Pneumonia-' },
]

export const publications = [
  {
    title: 'Calibrated Tropical Disease Diagnosis: A Multi-Layer Framework with Explainability and Temporal Reasoning',
    authors: 'Saagnik Mondal, et al.',
    venue: 'National Conference on Advanced Computing in Sustainable Development, 2025',
    status: 'Accepted',
  },
  {
    title: 'An Empirical Study of Cross-Encoder Reranking for Evidence-Grounded Retrieval-Augmented Generation',
    authors: 'Co-author',
    venue: 'ICRCICN 2027',
    status: 'Submitted',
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
    points: [
      'Tracked timelines and volunteer performance across centers; wrote impact reports that guided program decisions.',
    ],
  },
]

export const education = [
  {
    title: 'B.Tech, Computer Science & Engineering',
    org: 'Jalpaiguri Government Engineering College',
    period: '2023 – 2027',
  },
  {
    title: 'Certification Program in AI & ML',
    org: 'Vishlesan i-Hub, IIT Patna, with Masai · Certificate of Excellence in Evaluation',
    period: '2025 – 2026',
  },
]

export const toolkit = [
  { group: 'Machine learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'LightGBM', 'SHAP', 'MediaPipe', 'ONNX'] },
  { group: 'LLMs', items: ['RAG', 'Retrieval evaluation', 'Structured output', 'Ollama', 'LangGraph'] },
  { group: 'Data', items: ['Python', 'SQL', 'Pandas', 'NumPy', 'DuckDB', 'PostgreSQL', 'SQLite'] },
  { group: 'Engineering', items: ['FastAPI', 'Docker', 'MLflow', 'Git', 'GitHub Actions', 'pytest'] },
  { group: 'Analysis', items: ['Statistics', 'A/B test design', 'Calibration', 'Matplotlib', 'Grafana', 'Streamlit'] },
]

export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'Research', href: '#research' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]
