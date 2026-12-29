export async function crawl(target,run,{pending,seen=[],maxPages=Infinity}={}) {
  const queue=new Set()
  const visited=new Set(seen)
  function add(value,base=target){
    if(typeof value!=='string'||!URL.canParse(value,base)) return
    const u=new URL(value,base)
    u.hash=''
    if(u.origin===target.origin && !u.username && !u.password && !visited.has(u.href))
      queue.add(u.href)
  }
  for(const item of pending??[target.href]) add(item)
  const data=[]
  const deadline=Date.now()+14000
  let size=0
  for(const url of queue){
    if(data.length>=maxPages || Date.now()>deadline || size>2600000) break
    queue.delete(url)
    visited.add(url)
    try{
      const {markdown,links,final,status}=await run(['crawl'],new URL(url))
      const row={url,markdown,status}
      const bytes=Buffer.byteLength(JSON.stringify(row))
      if(size+bytes>3500000 && data.length){
        visited.delete(url)
        queue.add(url)
        break
      }
      if(bytes>3500000) data.push({url,error:'Page too large'})
      else { data.push(row); size+=bytes }
      for(const link of links??[]) add(link,final||url)
    }catch{data.push({url,error:'Page failed'})}
  }
  return {data,pending:[...queue]}
}
