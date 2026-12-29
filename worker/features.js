import { readFile } from "node:fs/promises"
import { extract } from '@context-dot-dev/tablextract'
import { createHash } from 'node:crypto'

export const commands = new Map([
  ...['markdown','text','links','metadata','html'].map(name => [name,[name]]),
  ['scrape',['render','--outputs','markdown,text,html']],
  ['tables',['html']], ['screenshot',['screenshot','--json']],
  ['audit',['metadata']], ['changes',['text']], ['crawl',['crawl']]
])

export async function collect(format, target, run, previous) {
  const raw = await run(commands.get(format), target)
  if (format === 'tables') return extract(raw, {model:await readFile(new URL('./node_modules/@context-dot-dev/tablextract/models/cursed.bin',import.meta.url))})
  if (format === 'changes') {
    const hash = createHash('sha256').update(raw).digest('hex')
    return {hash, changed: previous == null ? null : previous !== hash}
  }
  if (format === 'audit') {
    const metadata = JSON.parse(raw)
    const missing = ['title','description','canonical','language'].filter(k => !metadata[k]?.trim())
    return {metadata, missing}
  }
  return ['links','metadata','scrape','screenshot'].includes(format) ? JSON.parse(raw) : raw
}

export async function search(query,res) {
  if (typeof query !== 'string' || !query.trim() || query.length > 500)
    return res.status(400).json({error:'Invalid query'})
  try {
    const response = await fetch('https://api.context.dev/v1/search', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({query,index:{id:'web'},limit:5}),
      signal:AbortSignal.timeout(15000), redirect:'error'
    })
    if (!response.ok) return res.status(response.status === 429 ? 429 : 502).json({error:'Search unavailable'})
    return res.status(200).json({format:'search',data:await response.json()})
  } catch {
    return res.status(502).json({error:'Search unavailable'})
  }
}
