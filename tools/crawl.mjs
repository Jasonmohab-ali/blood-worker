import {readFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {once} from 'node:events'
const endpoint=new URL('/api/render',process.env.WORKER_URL || (process.env.WORKER_TOKEN ? undefined : 'https://blood-worker.vercel.app'))
if(endpoint.protocol!=='https:') throw Error('WORKER_URL requires HTTPS')
const token=process.env.WORKER_TOKEN || (await readFile(homedir()+'/.config/blood-worker/token','utf8')).trim()
const url=new URL(process.argv[2]).href
const seen=new Set()
const queue=new Set([url])
while(queue.size){
  const pending=[]
  for(const item of queue){
    pending.push(item)
    if(pending.length>=100) break
  }
  const response=await fetch(endpoint,{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({url,format:'crawl',pending,seen:[...seen].slice(-1000)})
  })
  if(!response.ok) throw Error('Worker HTTP '+response.status)
  const result=await response.json()
  for(const item of pending) queue.delete(item)
  for(const row of result.data){
    if(seen.has(row.url)) continue
    seen.add(row.url)
    if(!process.stdout.write(JSON.stringify(row)+'\n')) await once(process.stdout,'drain')
  }
  for(const item of result.pending) if(!seen.has(item)) queue.add(item)
}
