import { commands, collect, search } from '../features.js'
import {browser} from '../browser.js'
import {crawl} from '../crawl.js'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export default async function render(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({error:'POST required'})
  const token = process.env.WORKER_TOKEN?.trim()
  if (!token || req.headers.authorization !== 'Bearer ' + token)
    return res.status(401).json({error:'Unauthorized'})
  const { url, format = 'markdown' } = req.body ?? {}
  if (format === 'search') return search(req.body.query,res)
  if (typeof url !== 'string' || url.length > 2048 || !URL.canParse(url) ||
      !commands.has(format))
    return res.status(400).json({error:'Invalid URL or format'})
  const target = new URL(url)
  if (!['http:','https:'].includes(target.protocol) || target.username || target.password || /^(localhost|.*\.localhost|127\..*|0\.0\.0\.0|\[::1\])\.?$/i.test(target.hostname))
    return res.status(403).json({error:'Origin denied'})
  const {maxPages}=req.body
  if(maxPages!==undefined && (!Number.isSafeInteger(maxPages)||maxPages<1))
    return res.status(400).json({error:"Invalid page count"})
  for(const list of [req.body.pending,req.body.seen]){
    if(list!==undefined && (!Array.isArray(list)||list.some(x=>typeof x!=='string')))
      return res.status(400).json({error:'Invalid crawl state'})
  }
  const cwd = await mkdtemp(join(tmpdir(), 'blood-'))
  let engine
  try {
    engine=await browser(cwd)
    const payload=format==='crawl'?await crawl(target,engine.invoke,req.body):
      {data:await collect(format,target,engine.invoke,req.body.previous)}
    const result = JSON.stringify({format,...payload})
    if (Buffer.byteLength(result) > 4000000) return res.status(413).json({error:'Result too large'})
    res.setHeader('Content-Type','application/json; charset=utf-8')
    return res.status(200).end(result)
  } catch (e) {
    console.error('Browser error', e.code, e.signal, e.path, process.cwd(), import.meta.url)
    return res.status(e.killed || e.code === 5 ? 504 : 502).json({error:'Render failed'})
  } finally {
    await engine?.close()
    await rm(cwd, {recursive:true, force:true})
  }
}
