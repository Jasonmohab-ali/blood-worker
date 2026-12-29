import {spawn} from 'node:child_process'
import {randomBytes,randomInt} from 'node:crypto'
import {createRequire} from 'node:module'
import {once} from 'node:events'

export async function browser(cwd) {
  const port = randomInt(20000,60000)
  const token = randomBytes(32).toString('hex')
  const binary = createRequire(import.meta.url).resolve('@context-dot-dev/blood-browser-linux-x64/bin/blood-browser')
  const proc = spawn(binary,['serve','--port',String(port),'-j','1'],{
    cwd,env:{HOME:cwd,TMPDIR:cwd,BLOOD_BROWSER_TOKEN:token},stdio:['ignore','pipe','pipe']
  })
  const close = () => proc.kill('SIGTERM')
  proc.stderr.resume()
  try {
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('startup timeout')),3500)
      proc.once('error',reject)
      proc.once('exit',()=>{clearTimeout(timer);reject(Error('browser exited'))})
      const ready = chunk=>{
        if (chunk.toString().includes('listening')) {clearTimeout(timer);resolve()}
      }
      proc.stdout.on('data',ready)
      proc.stderr.on('data',ready)
    })
  } catch(e) {close();throw e}
  async function invoke([cmd],page) {
    const crawl = cmd === 'crawl'
    const route = crawl ? 'render' : cmd
    const body = {url:page.href,json:true,timeout_ms:crawl?7000:18000}
    if (crawl) {
      body.outputs=['markdown','data']
      body.script='Array.from(document.querySelectorAll("a[href]"),a=>a.href)'
    } else if (cmd==='render') body.outputs=['markdown','text','html']
    const response=await fetch('http://127.0.0.1:'+port+'/v1/'+route,{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(body.timeout_ms+1000)
    })
    if (!response.ok) throw Error('Browser rejected request '+response.status)
    const result=await response.json()
    if (crawl) return {markdown:result.data.markdown,links:result.data.data,final:result.url,status:result.status}
    return cmd==='screenshot'?JSON.stringify(result):result.content??JSON.stringify(result.data)
  }
  return {invoke,close:async()=>{
    if(proc.exitCode===null && proc.signalCode===null){
      const ended=once(proc,'exit')
      const timer=setTimeout(()=>proc.kill('SIGKILL'),500)
      close()
      await ended
      clearTimeout(timer)
    }
  }}
}
