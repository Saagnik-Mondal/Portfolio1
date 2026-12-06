// What a note says. Select any text on the site and press Explain: the words you picked are
// matched against these terms, and the best match is shown. If nothing matches, the note
// explains the part of the page the words came from (`data-explain` on a section). Everything
// is written here in advance and nothing is sent anywhere. Numbers are real (see portfolio.ts).
export type Entry = { text: string; more?: string; from: string }
type Note = Entry & { terms: string[] }

export const NOTES: Note[] = [
  {
    terms: ['rag', 'retrieval-augmented', 'retrieval augmented', 'finds the right pages'],
    text: 'RAG, retrieval-augmented generation: before the AI writes an answer, it searches a library of documents for the pages that matter, and answers only from what those pages say. It cuts down on made-up answers.',
    more: 'what-is-rag',
    from: 'Self-checking AI',
  },
  {
    terms: ['ai agent', 'agents', 'agent'],
    text: 'An AI that doesn’t just reply. It takes steps on its own, like reading pages, opening files and using tools, to get a job done. The hard part is keeping it safe.',
    more: 'what-makes-an-ai-an-agent',
    from: 'Safe agents',
  },
  {
    terms: ['llm', 'large language model', 'language model'],
    text: 'A large language model, the kind of AI behind chatbots. It writes text by predicting what comes next. On its own it can be confidently wrong, so I make LLM apps answer from real sources and check what they say.',
    more: 'why-ai-makes-things-up',
    from: 'Self-checking AI',
  },
  {
    terms: ['on-device', 'on device', 'runs on your device', 'in the browser', 'in your browser', 'leaves your device', 'leaves the device'],
    text: 'AI that runs on your own phone or laptop instead of a far-away server. It’s quick, and your data stays with you. ISL Call’s sign model runs inside the browser; the video is never uploaded.',
    more: 'ai-on-your-own-device',
    from: 'On-device vision',
  },
  {
    terms: ['checks its own answers', 'checks every sentence', 'check what they say', 'double-checks every sentence', 'self-checking', 'checking'],
    text: 'Each sentence of the answer is compared with the pages it came from. A sentence with no support is caught: the chatbot searches again for that one sentence and rewrites just that part. In a test it caught 7 of 8 made-up answers.',
    more: 'self-checking-chatbot',
    from: 'Self-checking AI',
  },
  {
    terms: ['can’t be tricked', "can't be tricked", 'trick it', 'tricked', 'prompt injection', 'hide instructions', 'hidden', 'open-source assistant', 'ai assistant', 'assistant', 'assistants', 'odysseus', 'account keys'],
    text: 'Prompt injection: a web page hides instructions in its text, and an AI reading the page may follow them as if you had asked. I found one that could make an open-source assistant hand over your account keys, and blocked it.',
    more: 'prompt-injection',
    from: 'Safe agents',
  },
  {
    terms: ['deny-list', 'deny list', 'locked', 'secrets', 'keys'],
    text: 'A deny-list is a list of places the AI is never allowed to read, whatever it is told. I used one to lock the account keys away from the Odysseus assistant, and wrote tests that replay the attack to prove it stays locked.',
    more: 'stopping-prompt-injection',
    from: 'Safe agents',
  },
  {
    terms: ['make things up', 'made-up', 'made up', 'hallucination', 'hallucinate'],
    text: 'Hallucination: the AI writes something that sounds right but isn’t in any source. It can be completely sure of itself and still be wrong.',
    more: 'why-ai-makes-things-up',
    from: 'Self-checking AI',
  },
  {
    terms: ['retrieval', 'searching', 'search', 'find the right information', 'find the right thing'],
    text: 'Retrieval is the search step. Before answering, the AI searches a library of documents. If it pulls the wrong page, even a great model gives a wrong answer.',
    more: 'testing-ai-search',
    from: 'ragbench',
  },
  {
    terms: ['by words and by meaning', 'by meaning', 'by words', 'hybrid', 'bm25', 'embeddings'],
    text: 'Searching by words catches exact names; searching by meaning catches the same idea said differently. In my tests on SciFact, the two together scored best: 0.726 nDCG@10, against 0.669 by words alone.',
    more: 'searching-by-words-and-by-meaning',
    from: 'ragbench',
  },
  {
    terms: ['fair test', 'benchmark', 'ndcg', 'evaluation', 'graded'],
    text: 'Four ways of searching, all run on the same 300 science claims and graded against answers written by experts. With the best one, the system answered 54% of questions, about 84% of them right. Before, only 15.7%.',
    more: 'testing-ai-search',
    from: 'ragbench',
  },
  {
    terms: ['double-check step', 'double-check', 'reranker', 'reranking', 'cross-encoder'],
    text: 'A reranker: after the first search, a second model re-reads the results and puts the best first. In my tests on SciFact it didn’t help and took far longer (3,145 ms against 59 ms). In our team’s paper, whether it helped depended on the data.',
    more: 'what-a-reranker-does',
    from: 'ragbench',
  },
  {
    terms: ['indian sign language', 'sign language', 'isl', 'deaf', 'signs', 'sign'],
    text: 'Indian Sign Language is a full language with its own grammar, used by many Deaf people in India. It isn’t English spelled out with the hands. ISL Call reads 262 signs, and was right 79.3% of the time on people it had never seen.',
    more: 'sign-language-video-call',
    from: 'ISL Call',
  },
  {
    terms: ['21 points', 'hand points', 'landmarks', 'mediapipe', 'vision', 'hands'],
    text: 'The camera image is turned into 21 points on each hand with MediaPipe. A small model reads the sign from how those points move, right in your browser, and turns it into text and speech.',
    more: 'ai-on-your-own-device',
    from: 'ISL Call',
  },
  {
    terms: ['onnx', 'private', 'no video'],
    text: 'The sign model is exported to ONNX, a format that runs inside the web browser. The camera video is handled on your device and never uploaded.',
    more: 'ai-on-your-own-device',
    from: 'ISL Call',
  },
  {
    terms: ['get worse over time', 'gets worse', 'drift', 'drifts'],
    text: 'Drift: the world changes, so the data a model sees stops looking like the data it learned from, and its guesses get worse. A fraud model trained on last year can miss this year’s fraud.',
    more: 'why-models-get-worse',
    from: 'ML Sentinel',
  },
  {
    terms: ['keeps itself up to date', 'retrain', 'quality gate', 'goes live', 'restart'],
    text: 'When the data drifts too far, ML Sentinel trains a new version and tests it. A quality gate lets it go live only if it is better than the current one, with no restart.',
    more: 'ai-that-notices-drift',
    from: 'ML Sentinel',
  },
  {
    terms: ['dashboard', 'panels', 'grafana'],
    text: '16 live dashboard panels watch every decision the fraud model makes, so a change shows up as it happens, not weeks later.',
    more: 'ai-that-notices-drift',
    from: 'ML Sentinel',
  },
  {
    terms: ['calibration', 'calibrated', 'how sure it is', 'honest about'],
    text: 'Calibration: when the model says it is 90% sure, it should be right about 9 times in 10. In my diagnosis paper the gap was 1.02%, and it was right on 89.96% of 1,635 patients it hadn’t seen.',
    more: 'when-ai-says-90-percent-sure',
    from: 'Papers',
  },
  {
    terms: ['tropical disease', 'diagnosis', 'symptoms'],
    text: 'A model that suggests which tropical disease a patient may have from their symptoms, explains every answer, and is honest about how sure it is. It made no mistakes on malaria, dengue and typhoid in the test.',
    more: 'when-ai-says-90-percent-sure',
    from: 'Papers',
  },
  {
    terms: ['memorising', 'memorizing', 'never seen', 'never seen before', 'unseen', 'leakage', 'leak', 'data leakage', 'overfitting', '97%'],
    text: 'A model can score well by memorising instead of learning. My first sign model scored 97%, but it was memorising the people in the videos. On people it had never seen, it was right 79.3% of the time.',
    more: 'testing-on-unseen-data',
    from: 'Evaluation',
  },
  {
    terms: ['open source', 'open-source', 'github', 'git clone', 'clone'],
    text: 'ragbench, odysseus-fixed, ai-platform (ML Sentinel) and leakcheck are open on GitHub. Clone one and run it. ISL Call’s code is private for now.',
    from: 'Code',
  },
]

/** When the selection matches no term: what that part of the page is about. */
export const SECTIONS: Record<string, Entry> = {
  scrag: { text: 'A chatbot our team built that finds the right pages first, answers only from them, and checks every sentence before you see it. It caught 7 of 8 made-up answers in a test.', more: 'self-checking-chatbot', from: 'Self-checking AI' },
  rag: { text: 'A fair test of four ways an AI can search for information, graded against experts. Words and meaning together worked best, and the system went from answering 15.7% of questions to 54%.', more: 'testing-ai-search', from: 'ragbench' },
  isl: { text: 'A video call that reads Indian Sign Language from 21 points on each hand, in the browser, and turns speech back into signing. Right 79.3% of the time on people it had never seen.', more: 'sign-language-video-call', from: 'ISL Call' },
  agent: { text: 'I found that a hidden instruction on one web page could make the Odysseus AI assistant hand over your account keys. I locked the keys away and wrote tests to prove it.', more: 'stopping-prompt-injection', from: 'Safe agents' },
  sentinel: { text: 'A system around a fraud model that watches every decision on 16 live panels, notices when the data drifts, and swaps in a better version only after it passes a test.', more: 'ai-that-notices-drift', from: 'ML Sentinel' },
  how: { text: 'The three kinds of AI I build: models that check their answers against sources, agents that can’t be tricked into leaking secrets, and vision that runs on your own device.', from: 'How I build' },
  code: { text: 'Four of the projects are open on GitHub. The table shows the real result from each one, measured on data the model did not train on.', from: 'Code' },
  papers: { text: 'Two papers: one I led, on a diagnosis model that is honest about how sure it is (accepted, 2025), and one I co-wrote with our JGEC team, on whether a reranking step makes answers stick to their sources (submitted).', from: 'Papers' },
  work: { text: 'Five AI systems, each shown doing its job in a live window: a chatbot that checks itself, a test of AI search, a sign-language video call, an agent that can’t be tricked, and a model that notices when it gets worse.', from: 'Work' },
  faq: { text: 'My own short answers about what I built, my code and my numbers. Every number on the site comes from my projects’ own files and tests.', from: 'FAQs' },
  notes: { text: 'Explainers and project write-ups. Each one says what the idea is, where I used it, and the real numbers from that project.', from: 'Notes' },
  contact: { text: 'I’m a B.Tech CSE student at JGEC, class of 2027, open to 2027 AI engineering internships and full-time roles. The email button copies my address.', from: 'Contact' },
}

export const FALLBACK: Entry = {
  text: 'Notes here come from this site’s own explanations, written in advance; nothing you select is sent anywhere. Try a word like RAG, agent, drift or calibration.',
  from: 'this site',
}

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// whole words only: "sign" shouldn't match "design"
const has = (hay: string, needle: string) => new RegExp(`(^|[^a-z0-9])${esc(needle)}($|[^a-z0-9])`).test(hay)

/** The best note for the words someone selected, in the part of the page they selected them. */
export function explain(selected: string, where: Element | null): Entry {
  const s = selected.toLowerCase().replace(/\s+/g, ' ').trim()
  let best: Note | null = null
  let score = 0
  for (const n of NOTES)
    for (const t of n.terms) {
      // a term inside the selection counts most; a selection inside a longer term counts too
      const sc = has(s, t) ? t.length * 2 : s.length >= 3 && has(t, s) ? s.length : 0
      if (sc > score) {
        score = sc
        best = n
      }
    }
  if (best) return best
  const id = where?.closest<HTMLElement>('[data-explain]')?.dataset.explain
  return (id && SECTIONS[id]) || FALLBACK
}
