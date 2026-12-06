// Writes public/llms.txt and public/cv.json from src/data/portfolio.ts,
// so the files agents read always match the site. Runs before every build.
import { buildSync } from 'esbuild'
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = join(root, 'node_modules', '.cache', 'portfolio-data.mjs')
mkdirSync(dirname(tmp), { recursive: true })
buildSync({ entryPoints: [join(root, 'src/data/portfolio.ts')], outfile: tmp, format: 'esm', bundle: true, logLevel: 'silent' })
const d = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`)
rmSync(tmp)

const site = 'https://www.saagnik-mondal.me'
const p = d.profile

const cv = {
  name: p.name,
  role: p.roleLong,
  education: d.education,
  status: p.status,
  contact: { email: p.email, github: p.github, linkedin: p.linkedin, site },
  publications: d.publications.map(({ story, ...x }) => x),
  projects: d.chapters.map((c) => ({
    title: c.title,
    kind: c.kind,
    year: c.year,
    summary: c.summary,
    headline: `${c.headline} ${c.headlineLabel}`,
    results: c.steps.filter((s) => s.value).map((s) => `${s.value}: ${s.text}`),
    stack: c.tech,
    code: c.link ?? c.note,
  })),
  other_systems: d.systems.map((s) => ({ title: s.title, kind: s.kind, summary: s.summary, stack: s.tech, code: s.link })),
  experience: d.experience,
  toolkit: Object.fromEntries(d.toolkit.map((g) => [g.group, g.items])),
  note: 'Every number is a real result from the project’s own evaluation.',
}

const lines = [
  `# ${p.name}`,
  '',
  `> ${p.roleLong}. ${p.tagline}. ${p.status}.`,
  '',
  'Every number below is real, from the project’s own files and evaluations; model results are on data the model did not train on.',
  '',
  '## Research',
  ...d.publications.map(
    (x) => `- ${x.title}. ${x.role}, ${x.venue}, ${x.year} (${x.status}). ${x.results.length ? `Results: ${x.results.map((r) => `${r.value} ${r.label}`).join('; ')}.` : x.abstract}`,
  ),
  '',
  '## Projects',
  ...d.chapters.map((c) => `- ${c.title} (${c.kind}, ${c.year}): ${c.summary} Headline: ${c.headline} ${c.headlineLabel}.${c.link ? ` Code: ${c.link}` : ''}`),
  '',
  '## Other systems',
  ...d.systems.map((s) => `- ${s.title} (${s.kind}): ${s.summary}${s.link ? ` Code: ${s.link}` : ''}`),
  '',
  '## Experience',
  ...d.experience.map((e) => `- ${e.role}, ${e.org} (${e.period}). ${e.points.join(' ')}`),
  '',
  '## Education',
  ...d.education.map((e) => `- ${e.title}, ${e.org} (${e.period})`),
  '',
  '## Contact',
  `- Email: ${p.email}`,
  `- GitHub: ${p.github}`,
  `- LinkedIn: ${p.linkedin}`,
  `- Machine-readable CV: ${site}/cv.json`,
  '',
]

writeFileSync(join(root, 'public/cv.json'), JSON.stringify(cv, null, 2) + '\n')
writeFileSync(join(root, 'public/llms.txt'), lines.join('\n'))
console.log('agent files: public/llms.txt, public/cv.json')
