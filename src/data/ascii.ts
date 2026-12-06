/** A small box-drawn table, for write-ups. */
export const ascii = (rows: string[][], w: number[]) => {
  const bar = (l: string, m: string, r: string) => l + w.map((x) => '─'.repeat(x + 2)).join(m) + r
  const row = (r: string[]) => '│ ' + r.map((c, i) => c.padEnd(w[i])).join(' │ ') + ' │'
  return [bar('┌', '┬', '┐'), row(rows[0]), bar('├', '┼', '┤'), ...rows.slice(1).map(row), bar('└', '┴', '┘')].join('\n')
}


/** The same, with each column as wide as its longest cell. */
export const table = (rows: string[][]) => ascii(rows, rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length))))
