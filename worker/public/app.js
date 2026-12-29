const $ = id => document.getElementById(id)
let token='', mode='scrape', active, retry=false, file
const hashes=new Map()
function status(message,error=false){
  $('status').textContent=message
  $('status').classList.toggle('error',error)
}
function clear(){
  file=null
  $('save').disabled=$('copy').disabled=true
  $('empty').hidden=$('shot').hidden=true
  $('shot').removeAttribute('src')
  $('result').textContent=''
}
function show(data,format){
  const png=format==='screenshot'
  const text=typeof data==='string'?data:JSON.stringify(data,null,2)
  const extension={markdown:'md',text:'txt',html:'html',screenshot:'png',crawl:'jsonl'}[format]||'json'
  file={text,extension}
  $('save').disabled=false
  $('copy').disabled=png
  if(png){
    $('shot').src='data:image/png;base64,'+data.base64
    $('shot').hidden=false
  }else $('result').textContent=text.length>100000?text.slice(0,100000)+'\n… Volledig resultaat via Downloaden.':text
}
const tabs=document.querySelectorAll('[data-mode]')
const inputs={scrape:'',search:'',crawl:''}
for(const button of tabs) button.onclick=()=>{
  inputs[mode]=$('url').value
  mode=button.dataset.mode
  $('url').value=inputs[mode]
  for(const tab of tabs) tab.setAttribute('aria-pressed',String(tab===button))
  $('output').hidden=mode!=='scrape'
  $('limitbox').hidden=mode!=='crawl'
  $('limit').disabled=mode!=='crawl'
  $('prompt').textContent=mode==='search'?'Zoekopdracht':'Webadres'
  $('url').placeholder=mode==='search'?'Waar zoek je naar?':'https://www.iana.org/'
  $('hint').textContent={crawl:'Leeg = onbeperkt. Elke batch verbruikt Vercel-capaciteit.',search:'Je zoekterm gaat naar Context.dev.',scrape:'Gebruik een openbaar webadres.'}[mode]
  $('go').textContent={crawl:'Crawlen →',search:'Zoeken →',scrape:'Ophalen →'}[mode]
}
$('example').onclick=()=>{$('url').value={search:'Nederlandse open source software',crawl:'https://books.toscrape.com/',scrape:'https://www.iana.org/'}[mode]}
$('access').onclick=()=>{retry=false;$('auth').showModal()}
$('auth').onclose=()=>{$('key').value=''}
$('cancel').onclick=()=>$('auth').close()
function forget(){token='';$('access').textContent='API-token'}
$('forget').onclick=()=>{forget();$('auth').close();clear();hashes.clear();status('Token en resultaten gewist')}
$('login').onsubmit=e=>{
  e.preventDefault()
  token=$('key').value.trim()
  if(!token)return
  $('access').textContent='Token ingesteld'
  $('auth').close()
  if(retry)$('job').requestSubmit()
}
async function request(body){
  const response=await fetch('/api/render',{method:'POST',redirect:'error',signal:active.signal,
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
  if(response.status===401) forget()
  if(!response.ok)throw Error(({401:'Token ongeldig. Vul je API-token opnieuw in.',403:'Dit adres is niet openbaar.',400:'Controleer je invoer.',413:'Resultaat te groot. Kies een ander formaat.',429:'Te veel verzoeken. Probeer het later opnieuw.',504:'De website reageerde te langzaam.'})[response.status]||'Ophalen mislukt (HTTP '+response.status+').')
  return response.json()
}
async function crawl(url){
  const limit=Number($('limit').value)||Infinity
  const queue=new Set([url]), seen=new Set(), lines=[]
  let errors=0
  try{
    while(queue.size && seen.size<limit){
      status(seen.size+' verwerkt · '+queue.size+' in de wachtrij')
      const pending=[]
      for(const link of queue){pending.push(link);if(pending.length>=100)break}
      const {data,pending:more}=await request({format:'crawl',url,pending,seen:[...seen].slice(-1000),maxPages:Math.min(100,limit-seen.size)})
      for(const link of pending)queue.delete(link)
      for(const row of data){
        if(seen.has(row.url))continue
        seen.add(row.url)
        if(row.error||row.status>=400)errors++
        lines.push(JSON.stringify(row))
      }
      for(const link of more)if(!seen.has(link))queue.add(link)
      if(!data.length&&more.length)throw Error('Geen voortgang. Controleer het startadres.')
      $('result').textContent=lines.slice(-5).join('\n').slice(0,10000)
    }
    status(seen.size+' pagina’s verwerkt · '+errors+' fouten'+(queue.size?' · paginalimiet bereikt':''))
  }finally{if(lines.length)show(lines.join('\n')+'\n','crawl')}
}
$('stop').onclick=()=>active?.abort()
$('job').onsubmit=async e=>{
  e.preventDefault()
  if(active)return
  const input=$('url').value.trim()
  let url
  if(mode!=='search'){
    try{
      const parsed=new URL(input.includes('://')?input:'https://'+input)
      if(!['http:','https:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error()
      parsed.hash=''
      url=parsed.href
    }catch{return status('Vul een geldig openbaar webadres in.',true)}
  }
  if(!token){retry=true;return $('auth').showModal()}
  const format=mode==='scrape'?$('format').value:mode
  active=new AbortController()
  clear()
  const controls=[...tabs,$('access'),$('format'),$('example'),$('url'),$('limit')]
  for(const item of controls)item.disabled=true
  $('stop').hidden=false
  $('go').hidden=true
  status('Bezig met ophalen…')
  try{
    if(mode==='crawl')return await crawl(url)
    const {data}=await request(mode==='search'?{format,query:input}:{format,url,previous:hashes.get(url)})
    if(format==='changes')hashes.set(url,data.hash)
    show(data,format)
    status(format==='changes'?(data.changed===null?'Eerste meting. Herhaal om te vergelijken.':data.changed?'Tekst gewijzigd':'Tekst ongewijzigd'):'Opgehaald · '+format)
  }catch(err){status(active.signal.aborted?'Gestopt. Afgeronde batches blijven beschikbaar.':err.message,true)}
  finally{
    active=null
    for(const item of controls)item.disabled=false
    $('limit').disabled=mode!=='crawl'
    $('stop').hidden=true
    $('go').hidden=false
  }
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(file.text);status('Gekopieerd')}
  catch{status('Kopiëren geweigerd. Gebruik Downloaden.',true)}
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.download='blood-worker-'+Date.now()+'.'+file.extension
  const blob=URL.createObjectURL(new Blob([file.text],{type:'text/plain;charset=utf-8'}))
  a.href=file.extension==='png'?$('shot').src:blob
  a.click()
  setTimeout(()=>URL.revokeObjectURL(blob),30000)
}
