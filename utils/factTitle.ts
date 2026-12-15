// Page <title> for a single fact. The statement is a joke with a punchline and often runs to
// 100+ characters, so Google cut it mid-joke and dropped the brand. Put the claim first (the words
// people search for) and keep it short: the full statement stays in the page's main heading.
const MAX_CLAIM = 62
const ABBREV = /(?:\b[A-Z]|\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc|No|approx))\.$/
const DANGLING = /\s+(?:a|an|the|and|or|but|of|to|in|on|at|for|with|by|from|as|that|than|so|is|was|were|are|its|their|his|her)$/i

function firstSentence(text: string): string {
  const re = /[.!?]+(?=\s+[A-Z“"‘'])/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const candidate = text.slice(0, m.index + m[0].length)
    if (!ABBREV.test(candidate)) return candidate // skip "U.S." / "St." / "Dr."
  }
  return text
}

export function buildFactTitle(statement: string): string {
  const text = statement.replace(/\s+/g, ' ').trim()
  let claim = firstSentence(text)
  if (claim.length > MAX_CLAIM) {
    const head = claim.slice(0, MAX_CLAIM + 1)
    const clause = Math.max(head.lastIndexOf(', '), head.lastIndexOf('—'), head.lastIndexOf(' – '), head.lastIndexOf('; '))
    if (clause >= 32) {
      claim = head.slice(0, clause).trimEnd() // a whole clause reads cleanly without "…"
    } else {
      let cut = head.slice(0, Math.max(head.lastIndexOf(' '), 30))
      while (DANGLING.test(cut)) cut = cut.replace(DANGLING, '') // never end on "and a", "of the"
      claim = cut.replace(/[\s,;:—–-]+$/, '') + '…'
    }
  }
  return `${claim} | SmartAss Facts`
}
