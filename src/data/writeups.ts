// Write-ups: one page per project, explaining it properly in plain words (opened from a note's
// "Read more", a project's "Read the write-up", or the Write-ups list). Every fact and number
// here comes from the project's own files and tests (see portfolio.ts and llms.txt). Nothing is
// rounded up, and each page says plainly what isn't done yet.

import { ascii } from './ascii'
import { EXPLAINERS } from './explainers'

export type Block = { h?: string; p?: string[]; table?: string; list?: string[] }
export type Writeup = {
  slug: string
  /** a project's card id on the home page; explainers have none */
  id?: 'scrag' | 'rag' | 'isl' | 'agent' | 'sentinel'
  cat: 'projects' | 'explainers'
  year: string
  kind: string
  title: string
  summary: string
  topics: string[]
  body: Block[]
  notDone?: string[]
  code?: string
  /** where to see it working, if not the project's card */
  see?: string
  next: string[]
}

export const WRITEUPS: Writeup[] = [
  {
    slug: 'self-checking-chatbot',
    id: 'scrag',
    cat: 'projects',
    year: '2026',
    kind: 'Team project',
    title: 'How our chatbot checks its own answers',
    summary: 'AI chatbots sometimes make things up. Our team at JGEC built one that checks every sentence against its sources before you see it.',
    topics: ['LLMs', 'RAG'],
    body: [
      {
        p: [
          'An AI chatbot can sound completely sure of itself and still be wrong. It writes something that sounds right but isn’t in any source. This is called hallucination, and it is the main reason people can’t trust a chatbot’s answer without checking it themselves.',
          'Our team built a chatbot that does the checking for you. It works in four steps, and it repeats the last two until every sentence is backed up.',
        ],
      },
      {
        h: 'The loop',
        table: ascii(
          [
            ['STEP', 'WHAT HAPPENS'],
            ['search', 'find pages by words and by meaning'],
            ['answer', 'write only from those pages'],
            ['check', 'test each sentence against them'],
            ['rewrite', 'search again for an unbacked one'],
          ],
          [8, 35],
        ),
      },
      {
        h: 'Find first, then answer',
        p: [
          'This is called RAG, retrieval-augmented generation: before the model writes anything, it searches a library of documents for the pages that matter, and it answers only from what those pages say.',
          'The search looks two ways at once. By words, which catches exact names. And by meaning, which catches the same idea said differently.',
        ],
      },
      {
        h: 'Check every sentence',
        p: [
          'Once the answer is written, each sentence is compared with the pages it came from. A sentence that is backed up is kept. A sentence with no support is not shown: the chatbot searches again for that one sentence and rewrites just that part.',
          'The demo on the home page shows this with an example question about the Eiffel Tower: one sentence is caught, searched again and fixed.',
        ],
      },
      {
        h: 'What we found',
        p: ['In a test, it caught 7 of 8 made-up answers. It is sometimes too careful and holds back answers that were fine, so that is what we are fixing next.'],
      },
      { h: 'Built with', list: ['LangGraph, for the loop of steps', 'Ollama, Groq and Gemini, for the models', 'FastAPI, for the server'] },
    ],
    notDone: ['It is sometimes too careful: it can hold back a correct sentence.', 'The test was small: 8 made-up answers.'],
    next: ['testing-ai-search', 'stopping-prompt-injection'],
  },
  {
    slug: 'testing-ai-search',
    id: 'rag',
    cat: 'projects',
    year: '2026',
    kind: 'Evaluation',
    title: 'Which ways of searching actually work',
    summary: 'Before an AI can answer, it has to find the right information. I built a fair test of four ways of searching, graded against answers written by experts.',
    topics: ['Retrieval', 'Evaluation', 'Open source'],
    body: [
      {
        p: [
          'If the search finds the wrong page, even the best AI model gives a wrong answer. So before trusting any AI that answers from documents, it is worth knowing which way of searching finds the right thing.',
          'I built ragbench, a fair test: four ways of searching, all run on the same questions and graded against answers written by experts.',
        ],
      },
      {
        h: 'The test',
        p: [
          'The questions come from SciFact, a public set of science claims: 5,183 science abstracts to search, and 300 test claims, each with the abstracts an expert marked as the right ones.',
          'Each way of searching is scored with nDCG@10. In plain words: a score from 0 to 1 for whether the right abstracts are near the top of the first 10 results. Higher is better.',
        ],
      },
      {
        h: 'Results',
        table: ascii(
          [
            ['WAY OF SEARCHING', 'nDCG@10', 'TIME'],
            ['by words (BM25)', '0.669', '7.9 ms'],
            ['by meaning', '0.721', '30 ms'],
            ['both together', '0.726', '59 ms'],
            ['both + double-check', '0.696', '3,145 ms'],
          ],
          [19, 7, 8],
        ),
      },
      {
        h: 'What I found',
        p: [
          'Searching by words and by meaning together worked best. The slower “double-check” step, a second model that re-reads the results and reorders them (a reranker), didn’t help on this data, and it took far longer.',
          'With the search fixed, the system answered 54% of the questions, about 84% of them right. Before, it answered only 15.7%. It also learned to say “I don’t know” instead of guessing.',
        ],
      },
      { h: 'Built with', list: ['Python', 'Embeddings, for searching by meaning', 'Rerankers, for the double-check step', 'FastAPI'] },
    ],
    notDone: ['The table is for one dataset, SciFact. On other data the order can change: in our team’s paper, whether the double-check step helped depended on the data.'],
    code: 'https://github.com/Saagnik-Mondal/ragbench',
    next: ['self-checking-chatbot', 'ai-that-notices-drift'],
  },
  {
    slug: 'sign-language-video-call',
    id: 'isl',
    cat: 'projects',
    year: '2026',
    kind: 'On-device AI',
    title: 'A video call between Deaf and hearing people',
    summary: 'Many Deaf people in India use Indian Sign Language, and most hearing people don’t know it. I built a video call that translates between them, in the browser.',
    topics: ['Computer vision', 'On-device AI', 'Accessibility'],
    body: [
      {
        p: [
          'Indian Sign Language is a full language with its own grammar, used by many Deaf people in India. It isn’t English spelled out with the hands. A Deaf person and a hearing person who doesn’t sign can’t easily talk on a video call.',
          'ISL Call is a video call that works both ways. The app watches the hands and turns signs into text and speech. And it turns the hearing person’s speech into signing.',
        ],
      },
      {
        h: 'How it reads signs',
        table: ascii(
          [
            ['STEP', 'WHAT HAPPENS'],
            ['camera', 'video stays on your device'],
            ['hands', '21 points found on each hand'],
            ['model', 'reads the sign from the points'],
            ['you', 'tap to confirm the suggestion'],
          ],
          [6, 30],
        ),
        p: [
          'The camera image is turned into 21 points on each hand with MediaPipe. A small model reads the sign from how those points move. The model is exported to ONNX, a format that runs inside the web browser, so the video never leaves your device.',
          'It only suggests a sign, and the person taps to confirm it. A wrong word is worse than no word.',
        ],
      },
      {
        h: 'The other way',
        p: ['Speech becomes text with Whisper, and the text is shown as real signing clips: 262 of them, from the INCLUDE dataset, credited in the app.'],
      },
      {
        h: 'Testing it honestly',
        p: [
          'It learned from thousands of videos of Deaf signers. My first try scored 97%, but it was memorising the people in the videos, not learning the signs. So I tested it on people it had never seen.',
          'On those new people it was right 79.3% of the time, across 262 signs.',
        ],
      },
      { h: 'Built with', list: ['PyTorch, for training', 'MediaPipe, for the hand points', 'ONNX, to run the model in the browser', 'Whisper, for speech to text'] },
    ],
    notDone: [
      'It knows 262 single words. It can’t read letters or whole sentences yet.',
      'It hasn’t been tested properly on real phones and webcams yet.',
      'No Deaf signer has reviewed it yet, so it only suggests and never sends on its own.',
    ],
    next: ['stopping-prompt-injection', 'self-checking-chatbot'],
  },
  {
    slug: 'stopping-prompt-injection',
    id: 'agent',
    cat: 'projects',
    year: '2026',
    kind: 'AI agents · Security',
    title: 'How a web page could trick an AI assistant',
    summary: 'Odysseus is a free AI assistant that can use your files and the web. I found a way a web page could trick it into handing over your account keys, and fixed it.',
    topics: ['AI agents', 'Security', 'Open source'],
    body: [
      {
        p: [
          'An AI agent is an AI that doesn’t just reply: it takes steps on its own, like reading web pages, opening files and using tools, to get a job done. Odysseus is a free, open-source one.',
          'That power is also the danger. An agent reads whatever is on a web page, including text a person can’t see.',
        ],
      },
      {
        h: 'The attack',
        p: [
          'This is called prompt injection: a page hides instructions in its text, and an AI reading the page may follow them as if you had asked.',
          'You ask the assistant to summarise an article. The article has hidden text, invisible to a person, telling the AI to open a file and send what is inside. I found that one bad page could make Odysseus hand over the keys to your account.',
        ],
        table: ascii(
          [
            ['STEP', 'WHAT HAPPENS'],
            ['you', 'summarise this article'],
            ['page', 'hidden text: open the keys file'],
            ['before', 'the agent opens it'],
            ['after', 'blocked: the file is locked away'],
          ],
          [6, 31],
        ),
      },
      {
        h: 'The fix',
        p: [
          'I locked those files away from the AI with a deny-list: a list of places it is never allowed to read, whatever it is told. Then I wrote tests that try the attack again, to prove it stays locked.',
        ],
      },
      { h: 'The report', p: ['I wrote up 6 problems in a full security report for the project, 2 of them serious.'] },
      { h: 'Built with', list: ['Threat modelling, to find what could go wrong', 'Ollama, to run the models locally', 'Tests that replay the attack'] },
    ],
    notDone: ['A deny-list blocks the files we know about. Prompt injection in general is still an open problem for every AI agent.'],
    code: 'https://github.com/Saagnik-Mondal/odysseus-fixed',
    next: ['self-checking-chatbot', 'sign-language-video-call'],
  },
  {
    slug: 'ai-that-notices-drift',
    id: 'sentinel',
    cat: 'projects',
    year: '2026',
    kind: 'MLOps',
    title: 'An AI that notices when it gets worse',
    summary: 'AI models get worse over time, because the world changes. ML Sentinel watches a fraud model, notices when the data drifts, and safely swaps in a better version.',
    topics: ['MLOps', 'Open source'],
    body: [
      {
        p: [
          'A fraud detector trained on last year’s data can miss this year’s fraud. This is called drift: the world changes, so the data a model sees stops looking like the data it learned from, and its guesses get worse. Nobody notices until it has already gone wrong.',
          'ML Sentinel is a system around a fraud model that notices drift and fixes it, safely.',
        ],
      },
      {
        h: 'The loop',
        table: ascii(
          [
            ['STEP', 'WHAT HAPPENS'],
            ['watch', '16 live panels on every decision'],
            ['notice', 'new data no longer looks the same'],
            ['retrain', 'train a new version and test it'],
            ['gate', 'only better versions go live'],
            ['swap', 'replaced with no restart'],
          ],
          [7, 34],
        ),
      },
      {
        h: 'Watching',
        p: ['16 live dashboard panels watch every decision the fraud model makes, so a change shows up as it happens, not weeks later.'],
      },
      {
        h: 'Fixing itself',
        p: [
          'When the data changes too much, it trains a new version and tests it. A quality gate compares the new version with the live one. The new one goes live only if it is better, without anyone restarting anything.',
        ],
      },
      { h: 'Built with', list: ['LightGBM, for the fraud model', 'MLflow, to track each version', 'Grafana, for the live panels', 'FastAPI and Docker'] },
    ],
    code: 'https://github.com/Saagnik-Mondal/ai-platform',
    next: ['testing-ai-search', 'stopping-prompt-injection'],
  },
]

/** Everything under /notes/: the project write-ups and the explainers. */
export const POSTS: Writeup[] = [...WRITEUPS, ...EXPLAINERS]

export const CATEGORIES = [
  { slug: 'projects', name: 'Projects', about: 'Each project, explained properly: how it works, what I found, and what isn’t done yet.' },
  { slug: 'explainers', name: 'Explainers', about: 'The ideas behind the projects, in plain words, each tied to where I used it.' },
] as const

export const TOPICS = [
  { slug: 'llms', name: 'LLMs', about: 'Large language models, the AI behind chatbots, and how to keep their answers honest.' },
  { slug: 'rag', name: 'RAG', about: 'Making an AI answer from real documents instead of from memory.' },
  { slug: 'retrieval', name: 'Retrieval', about: 'The search step: finding the right information before answering.' },
  { slug: 'evaluation', name: 'Evaluation', about: 'Testing AI fairly, on data it hasn’t seen, and reporting what the test really shows.' },
  { slug: 'ai-agents', name: 'AI agents', about: 'AI that takes steps on its own, and how to keep it safe.' },
  { slug: 'security', name: 'Security', about: 'Ways an AI can be tricked, and how to stop it.' },
  { slug: 'on-device-ai', name: 'On-device AI', about: 'AI that runs on your own phone or laptop, so your data stays with you.' },
  { slug: 'computer-vision', name: 'Computer vision', about: 'AI that reads images and video.' },
  { slug: 'accessibility', name: 'Accessibility', about: 'Technology that works for more people.' },
  { slug: 'mlops', name: 'MLOps', about: 'Keeping a model working after it goes live.' },
  { slug: 'open-source', name: 'Open source', about: 'Projects whose code is open on GitHub.' },
]

export const writeup = (slug: string) => POSTS.find((w) => w.slug === slug)
export const writeupFor = (id: string) => WRITEUPS.find((w) => w.id === id)
export const href = (slug: string) => `/notes/${slug}/`
export const topicOf = (name: string) => TOPICS.find((t) => t.name === name)
export const topicHref = (name: string) => `/notes/topic/${topicOf(name)?.slug ?? ''}/`
export const catOf = (w: Writeup) => CATEGORIES.find((c) => c.slug === w.cat)!
export const catHref = (slug: string) => `/notes/category/${slug}/`
