// All site content lives here. Every number comes from the project's own
// results (see resumes/Interview_Prep/Project_Guide.md). Do not round up or invent.

export const profile = {
  name: 'Saagnik Mondal',
  role: 'AI Engineer',
  roleLong: 'AI engineer · LLMs, retrieval, on-device vision',
  tagline: 'B.Tech CSE · JGEC · Class of 2027',
  email: 'sm2744@cse.jgec.ac.in',
  github: 'https://github.com/Saagnik-Mondal',
  linkedin: 'https://www.linkedin.com/in/saagnik-mondal/',
  status: 'Open to 2027 AI engineering internships and full-time roles',
}

export type ChapterId = 'scrag' | 'rag' | 'isl' | 'agent' | 'sentinel'
export type Step = { label?: string; value?: string; text: string }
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

// The AI systems, in the order the page plays them. Each is told as a short story anyone can
// follow: the problem, what was built, how it works, the result. Plain words; at most one
// number per project, and that number is real (resumes/Interview_Prep/Project_Guide.md).
export const chapters: Chapter[] = [
  {
    id: 'scrag',
    code: 'TEAM PROJECT',
    title: 'A chatbot that checks its own answers',
    kind: 'LLMs · RAG · JGEC team project',
    year: '2026',
    headline: '7 / 8',
    headlineLabel: 'made-up answers caught',
    summary: 'AI chatbots sometimes make things up. Our team built one that double-checks every sentence before you see it.',
    steps: [
      { label: 'The problem', text: 'An AI can sound completely sure of itself and still be wrong.' },
      { label: 'What we built', text: 'It first finds the right pages, then answers only from what those pages say.' },
      { label: 'How it checks', text: 'Every sentence is checked against the pages. If one isn’t backed up, it looks again and rewrites just that sentence.' },
      { label: 'The result', value: '7 / 8', text: 'made-up answers caught in a test. It is sometimes too careful, so that is what we are fixing next.' },
    ],
    tech: ['LangGraph', 'Ollama', 'Groq', 'Gemini', 'FastAPI'],
    note: 'Team project at JGEC',
  },
  {
    id: 'rag',
    code: 'RAGBENCH',
    title: 'Teaching AI search to find the right thing',
    kind: 'LLMs · Retrieval · Evaluation',
    year: '2026',
    headline: '54%',
    headlineLabel: 'answered, about 84% right',
    summary: 'Before an AI can answer, it has to find the right information. I built a fair test of which ways of searching actually work.',
    steps: [
      { label: 'The problem', text: 'If the search finds the wrong page, even the best AI gives a wrong answer.' },
      { label: 'What I built', text: 'A fair test: four ways of searching, all graded against answers written by experts.' },
      { label: 'What I found', text: 'Searching by words and by meaning together worked best. A slower “double-check” step didn’t help here.' },
      { label: 'The result', value: '54%', text: 'of questions answered, about 84% of them right. Before, only 15.7%. It learned to say “I don’t know”.' },
    ],
    tech: ['Python', 'Embeddings', 'Rerankers', 'FastAPI'],
    link: 'https://github.com/Saagnik-Mondal/ragbench',
  },
  {
    id: 'isl',
    code: 'ISL CALL',
    title: 'Video calls between Deaf and hearing people',
    kind: 'Computer vision · On-device AI',
    year: '2026',
    headline: '79.3%',
    headlineLabel: 'right on people it never saw',
    summary: 'Many Deaf people in India use Indian Sign Language, and most hearing people don’t know it. I built a video call that translates between them, live.',
    steps: [
      { label: 'The problem', text: 'A Deaf person and a hearing person can’t easily talk on a video call.' },
      { label: 'What I built', text: 'The app watches the hands, turns signs into text and speech, and turns speech back into signs.' },
      { label: 'How it learned', text: 'From thousands of videos of Deaf signers. My first try scored 97%, but it was memorising, not learning, so I tested it on new people.' },
      { label: 'The result', value: '79.3%', text: 'right on people it had never seen, across 262 signs. It runs in the browser; no video leaves your device.' },
    ],
    tech: ['PyTorch', 'MediaPipe', 'ONNX', 'Whisper'],
    note: 'Code private for now',
  },
  {
    id: 'agent',
    code: 'ODYSSEUS',
    title: 'Stopping an AI assistant from being tricked',
    kind: 'AI agents · Security · Open source',
    year: '2026',
    headline: '6',
    headlineLabel: 'problems reported, 2 serious',
    summary: 'Odysseus is a free AI assistant that can use your files and the web. I found a way a web page could trick it, and fixed it.',
    steps: [
      { label: 'The problem', text: 'AI assistants read web pages. A page can hide instructions, and the AI may follow them.' },
      { label: 'What I found', text: 'One bad page could make Odysseus hand over the keys to your account.' },
      { label: 'What I fixed', text: 'I locked those files away from the AI, and wrote tests to prove it stays locked.' },
      { label: 'The result', value: '6', text: 'problems written up in a full report for the project, 2 of them serious.' },
    ],
    tech: ['Prompt injection', 'Threat modelling', 'Ollama'],
    link: 'https://github.com/Saagnik-Mondal/odysseus-fixed',
  },
  {
    id: 'sentinel',
    code: 'ML SENTINEL',
    title: 'An AI that notices when it gets worse',
    kind: 'MLOps · Production ML',
    year: '2026',
    headline: '16',
    headlineLabel: 'live dashboard panels',
    summary: 'AI models get worse over time, because the world changes. This one watches itself and keeps itself up to date.',
    steps: [
      { label: 'The problem', text: 'A fraud detector trained on last year’s data can miss this year’s fraud.' },
      { label: 'What I built', value: '16', text: 'live dashboard panels watch every decision the fraud model makes.' },
      { label: 'How it fixes itself', text: 'When the data changes too much, it trains a new version and tests it.' },
      { label: 'The result', text: 'The new version goes live only if it is better, without anyone restarting anything.' },
    ],
    tech: ['FastAPI', 'LightGBM', 'MLflow', 'Grafana', 'Docker'],
    link: 'https://github.com/Saagnik-Mondal/ai-platform',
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

// Also built: smaller systems, same standard.
export const systems: Project[] = [
  {
    title: 'leakcheck',
    file: 'leakcheck',
    kind: 'Evaluation · Open source',
    summary:
      'A tool that catches the mistakes that make a model look better than it is, like test data that is already in the training set.',
    metrics: [
      { value: '69.6%', label: 'of one public dataset’s test file was already in its training file' },
      { value: '77.0% → 66.5%', label: 'a nearest-neighbour model, once duplicates were kept out of the test set (247k-row dataset)' },
    ],
    tech: ['Python', 'Pandas', 'pytest'],
    link: 'https://github.com/Saagnik-Mondal/leakcheck',
  },
  {
    title: 'Fraud & mule-account detection',
    file: 'fraud',
    kind: 'Machine learning · Finance',
    summary:
      'Finds fraud in bank accounts, and explains every flag. A column that gave the answer away was caught and removed first.',
    metrics: [
      { value: '0.914', label: 'PR-AUC, XGBoost, 5-fold cross-validation' },
      { value: '68 / 81', label: 'fraud cases caught, with 1 false alarm in 9,001 normal rows' },
    ],
    tech: ['XGBoost', 'SHAP', 'Pandas'],
    link: 'https://github.com/Saagnik-Mondal/-Detection-of-Suspicious-Transactions-and-Mule-Accounts',
  },
  {
    title: 'Smart Buddy',
    file: 'smart_buddy',
    kind: 'Local LLM · Voice',
    summary:
      'An Amazon Echo that answers from an LLM running on my own Mac, with web search and memory for follow-ups.',
    metrics: [],
    tech: ['Ollama', 'Qwen3 4B', 'Python'],
  },
]

export const moreWork: { title: string; text: string; tag: string; link?: string }[] = [
  { title: 'Rookery', text: 'A chess engine written from scratch in Rust; every change is kept only if a statistical match test (SPRT) proves it stronger.', tag: 'private' },
  { title: 'Personal Chess Coach', text: 'Reviews my games with my own engine. It found 92% of my recent losses were on time.', tag: 'private' },
  { title: 'Chest X-Ray Pneumonia CNN', text: 'An early CNN project classifying chest X-rays.', tag: '40 ★', link: 'https://github.com/Saagnik-Mondal/Chest-X-Ray-Images-Pneumonia-' },
]

export const publications = [
  {
    title: 'Calibrated Tropical Disease Diagnosis: A Multi-Layer Framework with Explainability and Temporal Reasoning',
    authors: 'Saagnik Mondal, et al.',
    venue: 'National Conference on Advanced Computing in Sustainable Development',
    year: '2025',
    status: 'Accepted',
    role: 'Lead author',
    story: '',
    abstract:
      'An AI that suggests which tropical disease a patient may have from their symptoms, and is honest about how sure it is. When it says it is 90% sure, it should be right about 9 times in 10, and it explains every answer.',
    results: [
      { value: '1.02%', label: 'gap between how sure it says it is and how often it is right' },
      { value: '89.96%', label: 'right on 1,635 patients it had not seen' },
      { value: '100%', label: 'no mistakes on malaria, dengue and typhoid' },
    ],
  },
  {
    title: 'An Empirical Study of Cross-Encoder Reranking for Evidence-Grounded Retrieval-Augmented Generation',
    authors: 'Co-author',
    venue: 'ICRCICN',
    year: '2027',
    status: 'Submitted',
    role: 'Co-author',
    story: 'rag',
    abstract:
      'Does an extra “double-check” step make AI answers stick to their sources? A study from our JGEC team. In my own tests, the answer depended on the data.',
    results: [] as { value: string; label: string }[],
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
  { group: 'llms & rag', items: ['RAG', 'Hybrid search (BM25 + embeddings)', 'Cross-encoder reranking', 'Claim verification (NLI)', 'LangGraph', 'Ollama', 'Groq & Gemini APIs'] },
  { group: 'agents & safety', items: ['Prompt-injection review', 'Tool permissions', 'Threat modelling'] },
  { group: 'models', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'LightGBM', 'SHAP'] },
  { group: 'vision & on-device', items: ['MediaPipe', 'ONNX', 'Whisper', 'Vosk'] },
  { group: 'evaluation', items: ['nDCG, MRR, recall', 'Calibration (ECE)', 'Cross-validation', 'Leakage audits', 'A/B test design'] },
  { group: 'mlops', items: ['FastAPI', 'Docker', 'MLflow', 'Evidently', 'Prometheus', 'Grafana', 'PostgreSQL', 'GitHub Actions', 'pytest'] },
  { group: 'data', items: ['Python', 'SQL', 'Pandas', 'NumPy', 'DuckDB'] },
]

export const navLinks = [
  { label: 'Systems', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Experience', href: '#experience' },
  { label: 'References', href: '#references' },
  { label: 'Contact', href: '#contact' },
]
