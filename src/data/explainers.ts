// Explainers: the ideas behind the projects, in plain words, each tied to where I used it. A note's
// "Read more" opens one of these when the words someone selected are a general idea (RAG, drift,
// calibration …) rather than one project. Every number is a real one from the projects (see
// portfolio.ts and writeups.ts); the rest is the idea itself, explained.
import type { Writeup } from './writeups'
import { table } from './ascii'

export const EXPLAINERS: Writeup[] = [
  {
    slug: 'what-is-rag',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'RAG: find the pages first, then answer',
    summary: 'A language model answers from what it learned in training, which can be out of date or wrong. RAG makes it look things up first, and answer only from what it found.',
    topics: ['RAG', 'LLMs', 'Retrieval'],
    body: [
      {
        p: [
          'A large language model learns from a huge amount of text, then answers from memory. That memory can be out of date, and it can be wrong without the model knowing.',
          'RAG, retrieval-augmented generation, adds a step before the answer. Search a library of documents, hand the best pages to the model, and ask it to answer only from those pages.',
        ],
      },
      {
        h: 'The steps',
        table: table([
          ['STEP', 'WHAT HAPPENS'],
          ['question', 'someone asks something'],
          ['search', 'find the pages that matter'],
          ['context', 'give those pages to the model'],
          ['answer', 'write only from those pages'],
        ]),
      },
      {
        h: 'Why it helps',
        p: [
          'The answer can be checked against real pages. And the library can be updated at any time, without training the model again.',
        ],
      },
      {
        h: 'Where it still goes wrong',
        p: [
          'If the search finds the wrong page, the answer is wrong too, however good the model is. And a model can still add things the pages don’t say.',
          'That is why ragbench tests the search step on its own, and why our team’s chatbot checks every sentence before you see it.',
        ],
      },
      {
        h: 'Where I used it',
        list: [
          'Our team’s self-checking chatbot: RAG, plus a check on every sentence. In a test it caught 7 of 8 made-up answers.',
          'ragbench: a fair test of four ways to do the search step, graded against answers written by experts.',
        ],
      },
    ],
    see: '/#card-scrag',
    next: ['self-checking-chatbot', 'testing-ai-search'],
  },
  {
    slug: 'why-ai-makes-things-up',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'Why AI makes things up',
    summary: 'A language model can write something that sounds right, with total confidence, and still be wrong. Why that happens, and what actually helps.',
    topics: ['LLMs', 'RAG'],
    body: [
      {
        p: [
          'A language model writes by predicting the next word, again and again. It learns what text usually looks like, not which statements are true. So when it doesn’t know something, it can still write something that sounds right.',
          'This is called hallucination. The hard part is that a made-up answer reads exactly like a true one: the same tone, the same confidence.',
        ],
      },
      {
        h: 'What helps',
        list: [
          'Answer from sources: search real documents first, and answer only from them (RAG).',
          'Check every sentence: compare each one with the pages it came from, and fix the ones with no support.',
          'Allow “I don’t know”: an answer that admits it can’t find something is better than a guess.',
        ],
      },
      {
        h: 'What we measured',
        p: [
          'Our team’s chatbot checks every sentence against its sources before you see it. A sentence with no support is caught, searched for again and rewritten. In a test it caught 7 of 8 made-up answers.',
          'In ragbench, once the search step was fixed, the system also learned to say “I don’t know” instead of guessing.',
        ],
      },
    ],
    notDone: ['Checking catches most made-up sentences, not all of them: 7 of 8 in our test, not 8 of 8.'],
    see: '/#card-scrag',
    next: ['self-checking-chatbot', 'what-is-rag'],
  },
  {
    slug: 'searching-by-words-and-by-meaning',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'Searching by words, and by meaning',
    summary: 'There are two common ways for an AI to search documents. One matches words, the other matches ideas. What each is good at, and what I measured when I used both.',
    topics: ['Retrieval', 'Evaluation'],
    body: [
      {
        p: [
          'By words: find the documents that share the exact words of the question. The classic method is called BM25. It is fast, and good with names, codes and rare terms.',
          'By meaning: turn the question and every document into a list of numbers, called an embedding, so that texts about the same idea end up close together. It finds a match even when the words differ, like “heart attack” and “myocardial infarction”.',
          'Hybrid search runs both and merges the two lists of results.',
        ],
      },
      {
        h: 'What I measured',
        p: ['On SciFact (5,183 science abstracts, 300 test claims), scored with nDCG@10: 0 to 1, for whether the right abstracts are near the top of the first 10 results.'],
        table: table([
          ['WAY OF SEARCHING', 'nDCG@10', 'TIME'],
          ['by words (BM25)', '0.669', '7.9 ms'],
          ['by meaning', '0.721', '30 ms'],
          ['both together', '0.726', '59 ms'],
        ]),
      },
      {
        h: 'What it means',
        p: ['Both together scored best, but only a little better than meaning alone, and it was the slowest of the three. Whether that is worth it depends on how much a missed document costs.'],
      },
    ],
    notDone: ['These numbers are for one dataset. On a different set of documents the order can change, so it is worth testing on your own data.'],
    code: 'https://github.com/Saagnik-Mondal/ragbench',
    see: '/#card-rag',
    next: ['testing-ai-search', 'what-a-reranker-does'],
  },
  {
    slug: 'what-a-reranker-does',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'What a reranker does, and when it doesn’t help',
    summary: 'A reranker is a second, slower model that re-reads the top search results and puts the best first. It sounds like it should always help. In my tests it didn’t.',
    topics: ['Retrieval', 'Evaluation'],
    body: [
      {
        p: [
          'A first search has to be fast, so it looks at the question and each document separately. A reranker is a second step: a model that reads the question and each of the top results together, and reorders them.',
          'The usual kind is a cross-encoder. Reading each pair together is more careful, but it costs one model run for every result.',
        ],
      },
      {
        h: 'What I measured',
        table: table([
          ['ON SCIFACT', 'nDCG@10', 'TIME'],
          ['words + meaning', '0.726', '59 ms'],
          ['words + meaning + reranker', '0.696', '3,145 ms'],
        ]),
        p: ['On this data the reranker made the order a little worse, and the search more than 50 times slower.'],
      },
      {
        h: 'It depends on the data',
        p: [
          'In our JGEC team’s paper on reranking for RAG (submitted to ICRCICN), whether the reranker helped depended on the data. So the honest answer is: test it on your own documents before paying for it.',
        ],
      },
    ],
    code: 'https://github.com/Saagnik-Mondal/ragbench',
    see: '/#card-rag',
    next: ['testing-ai-search', 'searching-by-words-and-by-meaning'],
  },
  {
    slug: 'prompt-injection',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'Prompt injection, in plain words',
    summary: 'An AI reads your request and a web page as the same thing: text. Someone can hide instructions in the page, and the AI may follow them as if you had asked.',
    topics: ['AI agents', 'Security'],
    body: [
      {
        p: [
          'A language model has no sure way to tell your request apart from words that happen to be inside a web page, an email or a file it was asked to read. To the model it is all text.',
          'Prompt injection uses that. Someone hides instructions in content the AI will read, for example white text on a white background, and the AI may follow them.',
        ],
      },
      {
        h: 'Why agents make it worse',
        p: ['A chatbot that only writes text can be tricked into saying something wrong. An agent that can open files, browse and use tools can be tricked into doing something.'],
      },
      {
        h: 'What I found',
        p: ['In the Odysseus assistant, one bad web page could make it hand over your account keys. I wrote up 6 problems in a security report for the project, 2 of them serious.'],
        table: table([
          ['STEP', 'WHAT HAPPENS'],
          ['you', 'summarise this article'],
          ['page', 'hidden text: open the keys file'],
          ['before', 'the agent opens it'],
          ['after', 'blocked: the file is locked away'],
        ]),
      },
      {
        h: 'What helps',
        list: [
          'Lock away what matters: a deny-list of places the AI may never read, whatever it is told.',
          'Give it only the tools the job needs.',
          'Keep tests that replay the attack, so a later change can’t quietly reopen the hole.',
        ],
      },
    ],
    notDone: ['There is no complete fix yet. Locking known files away stops this attack, not every possible one.'],
    code: 'https://github.com/Saagnik-Mondal/odysseus-fixed',
    see: '/#card-agent',
    next: ['stopping-prompt-injection', 'what-makes-an-ai-an-agent'],
  },
  {
    slug: 'what-makes-an-ai-an-agent',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'What makes an AI an agent',
    summary: 'A chatbot replies. An agent acts: it takes steps on its own, with tools, until a job is done. That is what makes it useful, and what makes it harder to trust.',
    topics: ['AI agents', 'LLMs'],
    body: [
      {
        p: ['An agent is given a goal. It decides on a step, uses a tool (search the web, read a file, run code), looks at the result, and decides the next step, until the job is done.'],
        table: table([
          ['STEP', 'WHAT HAPPENS'],
          ['goal', 'summarise these three reports'],
          ['decide', 'first, open report one'],
          ['act', 'use the file tool'],
          ['look', 'read what came back'],
          ['repeat', 'until the job is done'],
        ]),
      },
      {
        h: 'Why it is harder to trust',
        p: ['Every step is a chance to go wrong, and the agent acts with your permissions. It also reads text from places you don’t control, which is how prompt injection gets in.'],
      },
      {
        h: 'What I check',
        list: ['What can it read? Keep secrets out of reach.', 'What can it do? Only the tools the job needs.', 'Can a test prove it? Replay known attacks after every change.'],
      },
      {
        h: 'Where I used it',
        p: ['I audited Odysseus, a free, open-source AI assistant that uses your files and the web, and locked its account keys away from a prompt injection attack.'],
      },
    ],
    see: '/#card-agent',
    next: ['stopping-prompt-injection', 'prompt-injection'],
  },
  {
    slug: 'why-models-get-worse',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'Why models get worse over time',
    summary: 'A model learns from the past, and the world keeps changing. Slowly, the data it sees stops looking like the data it learned from. This is called drift.',
    topics: ['MLOps'],
    body: [
      {
        p: [
          'When a model goes live, the world keeps moving: new customers, new products, new tricks. The data it sees drifts away from the data it learned from, and its guesses get worse.',
          'A fraud model is a clear example. Fraudsters change what they do once they are caught, so a model trained on last year can miss this year’s fraud.',
        ],
      },
      {
        h: 'Why it is easy to miss',
        p: ['A drifting model doesn’t crash or show an error. It keeps answering, a little worse each week. And the right answers (was it really fraud?) often arrive much later.'],
      },
      {
        h: 'What ML Sentinel does',
        table: table([
          ['STEP', 'WHAT HAPPENS'],
          ['watch', '16 live panels on every decision'],
          ['notice', 'new data no longer looks the same'],
          ['retrain', 'train a new version and test it'],
          ['gate', 'only better versions go live'],
          ['swap', 'replaced with no restart'],
        ]),
      },
      {
        h: 'Why a quality gate',
        p: ['Newer isn’t always better: a model trained on bad or unusual data can be worse than the one it replaces. So a new version goes live only if it beats the current one on the test.'],
      },
    ],
    code: 'https://github.com/Saagnik-Mondal/ai-platform',
    see: '/#card-sentinel',
    next: ['ai-that-notices-drift', 'testing-on-unseen-data'],
  },
  {
    slug: 'when-ai-says-90-percent-sure',
    cat: 'explainers',
    year: '2025',
    kind: 'Explainer',
    title: 'When an AI says it is 90% sure',
    summary: 'Many models give a confidence with each answer. Calibration asks whether that number can be trusted. It was the heart of my paper on diagnosing tropical diseases.',
    topics: ['Evaluation'],
    body: [
      {
        p: [
          'Of all the times a model says it is 90% sure, it should be right about 9 times in 10. That is calibration.',
          'A model can be accurate and still badly calibrated, for example right 80% of the time while always claiming 99%. For a doctor deciding whether to order another test, how sure the model is matters as much as its answer.',
        ],
      },
      {
        h: 'How it is measured',
        p: ['Group the answers by how sure the model said it was, then compare each group’s stated confidence with how often it was really right. The average gap, weighted by the size of each group, is called ECE, expected calibration error. Lower is better; 0 would be perfect.'],
      },
      {
        h: 'In my paper',
        table: table([
          ['MEASURE', 'RESULT'],
          ['calibration gap (ECE)', '1.02%'],
          ['right on unseen patients', '89.96% of 1,635'],
          ['malaria, dengue, typhoid', 'no mistakes'],
        ]),
        p: ['The model suggests which tropical disease a patient may have from their symptoms, explains every answer, and is honest about how sure it is. I was the lead author; the paper was accepted at the National Conference on Advanced Computing in Sustainable Development (2025).'],
      },
    ],
    notDone: ['Good calibration on one set of patients doesn’t promise good calibration on patients from a different place or season. It has to be checked again there.'],
    see: '/#papers',
    next: ['testing-on-unseen-data', 'why-ai-makes-things-up'],
  },
  {
    slug: 'ai-on-your-own-device',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'AI that runs on your own device',
    summary: 'Most AI apps send your data to a server. On-device AI runs the model on your own phone or laptop instead. Why that matters for a video call, and what it costs.',
    topics: ['On-device AI', 'Computer vision'],
    body: [
      {
        p: ['Most AI apps send your data to a server, run the model there, and send the answer back. On-device AI runs the model on your own phone or laptop instead.'],
      },
      {
        h: 'Why bother',
        list: [
          'Privacy: the data never leaves your device. For a camera feed, that matters.',
          'Speed: no trip to a server and back, which matters for something live like a video call.',
          'Cost: no server running a model for every user.',
        ],
      },
      {
        h: 'The catch',
        p: ['A phone is much smaller than a server, so the model has to be small. That usually means doing cheap steps first, and giving the model a simpler job.'],
      },
      {
        h: 'How ISL Call does it',
        table: table([
          ['STEP', 'WHAT HAPPENS'],
          ['camera', 'video stays on your device'],
          ['hands', '21 points found on each hand'],
          ['model', 'reads the sign from the points'],
          ['you', 'tap to confirm the suggestion'],
        ]),
        p: ['MediaPipe turns each frame into 21 points per hand, so the sign model reads a few numbers instead of whole images. It is exported to ONNX, a format that runs inside the web browser. The video is never uploaded.'],
      },
    ],
    notDone: ['ISL Call hasn’t been tested properly on real phones and webcams yet, so how well it runs on a cheap phone is still unmeasured.'],
    see: '/#card-isl',
    next: ['sign-language-video-call', 'testing-on-unseen-data'],
  },
  {
    slug: 'testing-on-unseen-data',
    cat: 'explainers',
    year: '2026',
    kind: 'Explainer',
    title: 'Why I test on data the model has never seen',
    summary: 'A model can score well by memorising instead of learning. Two times a score looked better than it was, and what the honest number turned out to be.',
    topics: ['Evaluation'],
    body: [
      {
        p: [
          'A model can do well on a test by memorising its training data instead of learning the pattern. The only fair test is on data it has never seen.',
          'If test data leaks into the training data, the score looks better than the model really is. Nobody notices until it meets real data.',
        ],
      },
      {
        h: 'Two real examples',
        table: table([
          ['CHECK', 'BEFORE', 'AFTER'],
          ['ISL Call, new signers', '97%', '79.3%'],
          ['leakcheck, no duplicates', '77.0%', '66.5%'],
        ]),
        p: [
          'ISL Call: my first sign model scored 97%, but it was memorising the people in the videos, not the signs. Tested on people it had never seen, it was right 79.3% of the time, across 262 signs.',
          'leakcheck: in one public dataset, 69.6% of the test file was already in its training file. Once duplicates were kept out of the test set, a nearest-neighbour model went from 77.0% to 66.5% (a 247k-row dataset).',
        ],
      },
      {
        h: 'What I do now',
        list: [
          'Split by person, not by video, when the same person can appear more than once.',
          'Look for duplicates between the training and test data before trusting a score.',
          'Report the lower, honest number.',
        ],
      },
    ],
    code: 'https://github.com/Saagnik-Mondal/leakcheck',
    see: '/#code',
    next: ['sign-language-video-call', 'when-ai-says-90-percent-sure'],
  },
]
