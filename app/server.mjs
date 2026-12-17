// The local board only talks to standalone engines via standard UCI pipes.
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { readFileSync } from 'node:fs'
import { randomBytes, createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { join, extname } from 'node:path'
import { Chess, DEFAULT_POSITION } from './chess.mjs'
import { replay, unpack } from './position.mjs'

const root=fileURLToPath(new URL('../',import.meta.url)), files=new Map()
const engines=new Map(), key=randomBytes(24).toString('hex')
const hashes=JSON.parse(readFileSync(join(root,'engines/manifest.json')))
for(const role of ['analysis','competitive','creative']){
  const exe=join(root,'engines','Rookline-'+role+'.exe')
  if(createHash('sha256').update(readFileSync(exe)).digest('hex')!==hashes[role])
    throw Error('File check failed for '+role+'. Extract the full release again.')
  engines.set(role,exe)
}
for(const name of ['index.html','style.css','board.mjs','position.mjs','chess.mjs','assets/rook.svg'])
  files.set('/'+name,'app/'+name)
for(const c of 'wb') for(const t of 'PRNBQK'){
  const name='/assets/'+c+t+'.svg'
  files.set(name,'app'+name)
}
files.set('/','app/index.html')
files.set('/sample.pgn','records/win.pgn')
for(const trial of ['test-01','stc']){
  for(const file of ['Report.html','Tournament.pgn','Tournament.csv','Wins.pgn','results.json','First-1000.pgn']){
    const path='records/'+trial+'/'+file
    files.set('/'+path,path)
  }
}
const mime={'.html':'text/html','.svg':'image/svg+xml','.css':'text/css','.mjs':'text/javascript','.pgn':'text/plain'}
let child,origin,lastUse=Date.now()
const send=(res,code,text='',type='text/plain')=>{
  res.writeHead(code,{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff',
    'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
  res.end(text)
}
function search(role,seed,nodes,fen,moves,b,res) {
  return new Promise((ok,fail)=>{
    const p=child=spawn(engines.get(role),[],{cwd:join(root,'engines'),windowsHide:true,stdio:['pipe','pipe','ignore']})
    const lines=createInterface({input:p.stdout})
    let exact,provisional=false,result,alternative=false
    const stop=()=>{if(p.exitCode===null) p.kill()}
    const timer=setTimeout(stop,30000)
    res.once('close',stop)
    p.on('error',()=>{})
    p.stdin.on('error',stop)
    p.once('close',code=>{
      clearTimeout(timer)
      res.off('close',stop)
      child=null
      if(code===0 && result) ok(result)
      else fail(Error('Search failed or timed out. Check your CPU and try the quick setting.'))
    })
    const write=s=>p.stdin.write(s+'\n')
    write('uci')
    lines.on('line',line=>{
      try {
        if(line==='uciok'){
          const opts={Threads:1,Hash:64,MultiPV:1,Ponder:false,UCI_Chess960:false,SyzygyProbeLimit:0,
            EvoClock:100,EvoWindow:0,MoveOverhead:10,Minimal:false,Datagen:false}
          if(role!=='analysis') Object.assign(opts,{Bastion:3,BastionTrace:0})
          if(role==='creative') Object.assign(opts,{Creative:1,CreativeSeed:seed})
          for(const [k,v] of Object.entries(opts)) write('setoption name '+k+' value '+v)
          write('ucinewgame')
          write('isready')
        } else if(line==='readyok'){
          write('position '+(fen===DEFAULT_POSITION?'startpos':'fen '+fen)+(moves.length?' moves '+moves.join(' '):''))
          write('go nodes '+nodes)
        } else if(line.startsWith('info string V01 pair ')){
          const a=line.split(/\s+/)
          alternative=a[14]===a[9]
        } else if(line.startsWith('info ') && line.includes(' score ') && line.includes(' pv ')){
          provisional=/upperbound|lowerbound/.test(line)
          if(provisional) return
          const cols=line.trim().split(/\s+/), i=cols.indexOf('score')
          const pv=cols.slice(cols.indexOf('pv')+1,cols.indexOf('pv')+9)
          const pos=new Chess(b.fen())
          const san=pv.map(move=>pos.move(unpack(move)).san)
          exact={score:Number(cols[i+2])*(b.turn()==='w'?1:-1),type:cols[i+1],depth:+cols[cols.indexOf('depth')+1],
            nodes:+cols[cols.indexOf('nodes')+1],line:san,first:pv[0]}
        } else if(line.startsWith('bestmove ')){
          const best=line.split(' ')[1]
          const san=b.move(unpack(best)).san
          result={best,san,alternative,exact,provisional:provisional || best!==exact?.first}
          write('quit')
        }
      } catch { stop() }
    })
  })
}
const server=createServer(async(req,res)=>{
  if(req.headers.host!==origin.slice(7) || (req.headers.origin && req.headers.origin!==origin)) return send(res,403)
  const file=files.get(req.url)
  if(req.method==='GET' && file){
    if(!file.endsWith('/Report.html')) res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; form-action 'none'")
    lastUse=Date.now()
    if(file.startsWith('records/') && req.url!=='/sample.pgn' && !file.endsWith('/Report.html'))
      res.setHeader('Content-Disposition','attachment; filename="'+file.split('/').at(-1)+'"')
    try { return send(res,200,readFileSync(join(root,file)),mime[extname(file)]) }
    catch {return send(res,404,'File missing. Extract the complete release.')}
  }
  if(req.method!=='POST' || req.url!=='/search') return send(res,404)
  if(req.headers['x-rookline']!==key || req.headers['content-type']!=='application/json')return send(res,403)
  if(!(+req.headers['content-length']<=10000) || req.headers['transfer-encoding'])return send(res,413)
  let args
  try {
    let body=''
    for await(const chunk of req) body+=chunk
    const {role,seed,nodes,fen,moves}=JSON.parse(body)
    if(!engines.has(role) || !Number.isInteger(seed)||seed<1||seed>2147483647||
       ![15000,50000,250000,1000000].includes(nodes)||typeof fen!=='string')throw Error()
    if(child)return send(res,409,'Another board is searching.')
    const b=replay(fen,moves)
    if(b.isGameOver())throw Error()
    args=[role,seed,nodes,fen,moves,b,res]
  } catch {return send(res,400,'Invalid or finished game.')}
  lastUse=Date.now()
  try {send(res,200,JSON.stringify(await search(...args)),'application/json')}
  catch(e){if(!res.destroyed)send(res,500,e.message)}
})
function close(){child?.kill(); server.close();server.closeAllConnections()}
process.on('SIGINT',close)
process.on('SIGTERM',close)
setInterval(()=>{if(Date.now()-lastUse>2*3600000)close()},60000).unref()
server.requestTimeout=10000
server.listen(0,'127.0.0.1',()=>{
  origin='http://127.0.0.1:'+server.address().port
  const url=origin+'/#'+key
  console.log(url)
  console.log('Rookline  |  Open the link above. Keep this window open while playing.\nPress Ctrl+C to exit. The board will close after two hours of inactivity.')
  if(!process.argv.includes('--test')) spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).on('error',()=>{}).unref()
})
