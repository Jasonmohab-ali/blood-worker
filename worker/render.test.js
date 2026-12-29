import test from 'node:test'
import assert from 'node:assert/strict'
import render from './api/render.js'

process.env.WORKER_TOKEN = 'fixture'
import {crawl} from './crawl.js'
for (const [url, format, status, authorization = 'Bearer fixture'] of [
  ['https://example.com','text',401,''],
  ['http://127.0.0.1','text',403],
  ['https://user@example.com','text',403],
  ['http://localhost','html',403],
  ['invalid','markdown',400],
  ['https://example.com','eval',400]
]) test(status + ' ' + url + ' ' + format, async () => {
  const response = {setHeader(){},status(code){this.code=code;return this},json(){}}
  await render({method:'POST',headers:{authorization},body:{url,format}},response)
  assert.equal(response.code,status)
})

import {collect} from './features.js'
const page = new URL('https://example.com/')
test('recurses past four pages and deduplicates', async ()=>{
  const result=await crawl(page,async (_,u)=>({markdown:'ok',links:u.pathname==='/'?['/a','/a#x','https://other.example/','/b','/c']:['/d','/']}))
  assert.deepEqual(result.data.map(r=>new URL(r.url).pathname),['/','/a','/b','/c','/d'])
  assert.deepEqual(result.pending,[])
})
test('compares snapshots', async () => {
  const {hash} = await collect('changes',page,async ()=>'abc')
  assert.equal((await collect('changes',page,async ()=>'abc',hash)).changed,false)
  assert.equal((await collect('changes',page,async ()=>'xyz',hash)).changed,true)
})
test('table records', async () => {
  const result = await collect('tables',page,async ()=>
    '<table><tr><th>Item</th><th>Price</th></tr><tr><td>Tea</td><td>15</td></tr><tr><td>Coffee</td><td>20</td></tr></table>')
  assert.equal(result[0].records[0].cells.Item,'Tea')
})

test('optional page budget preserves pending URLs for the next batch', async()=>{
  const run=async()=>({markdown:'ok',links:['/a','/b']})
  const first=await crawl(page,run,{maxPages:1})
  assert.equal(first.data.length,1)
  assert.equal(first.pending.length,2)
  const second=await crawl(page,run,{pending:first.pending,seen:[page.href]})
  assert.equal(second.data.length,2)
  assert.deepEqual(second.pending,[])
})
