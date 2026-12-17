import {Chess, DEFAULT_POSITION} from './chess.mjs'
import {pack,unpack,replay,start} from './position.mjs'

const $=id=>document.getElementById(id)
const all=selector=>[...document.querySelectorAll(selector)]
const names={analysis:'Clarity',competitive:'Eclipse',creative:'Rift'}
const token=location.hash.slice(1)
const white=c=>c==='w'?'White':'Black'
const other=c=>c==='w'?'b':'w'
const seed=()=>1+crypto.getRandomValues(new Uint32Array(1))[0]%2147483647
let choice='competitive',selected='',drag='',working=false
const fresh=()=>({fen:DEFAULT_POSITION,list:[],i:0,reports:[],flip:false,role:'analysis',nodes:+$('budget').value,seed:seed()})
let match={...fresh(),role:choice,side:'w',nodes:+$('power').value}, study=fresh(), g=match
const analysis=()=>g===study
const pos=(s=g,i=s.i)=>replay(s.fen,s.list.slice(0,i).map(pack))
const ourTurn=()=>analysis()||g.i===g.list.length && board.turn()===g.side
let board=pos()
const number=v=>v>0?'+'+v.toFixed(2):v.toFixed(2)
const title=(side)=>analysis()?white(side):side===g.side?'You':'Rookline '+names[g.role]
const end=b=>b.isCheckmate()?white(other(b.turn()))+' wins by mate':b.isStalemate()?'Stalemate':b.isInsufficientMaterial()?'Insufficient material':b.isThreefoldRepetition()?'Draw by repetition':b.isDrawByFiftyMoves()?'50-move draw':''
const result=b=>b.isCheckmate()?b.turn()==='w'?'0-1':'1-0':b.isDraw()?'1/2-1/2':'*'

function drawBoard(){
  const bottom=g.flip?'b':'w'
  for(const [id,c] of [['north',other(bottom)],['south',bottom]]){
    $(id).textContent=title(c)
    $(id).className=c
  }
  const legal=selected?board.moves({square:selected,verbose:true}).map(m=>m.to):[]
  const last=g.list[g.i-1]
  const tiles=[]
  for(let i=0;i<64;i++){
    const j=g.flip?63-i:i, f='abcdefgh'[j%8], r=8-Math.floor(j/8), sq=f+r, piece=board.get(sq)
    const t=document.createElement('button')
    t.dataset.sq=sq
    if((j%8+r)%2) t.className='dark'
    if(last && (last.from===sq||last.to===sq))t.classList.add('last')
    if(selected===sq)t.classList.add('selected')
    if(legal.includes(sq))t.classList.add('target')
    if(i>55)t.innerHTML='<i>'+f+'</i>'
    if(i%8===0)t.innerHTML+='<i class="rank">'+r+'</i>'
    let label=sq
    if(piece){
      if(piece.type==='k' && piece.color===board.turn() && board.inCheck())t.classList.add('check')
      t.classList.add('capture')
      const img=document.createElement('img')
      img.src='assets/'+piece.color+piece.type.toUpperCase()+'.svg'
      img.alt=''
      img.draggable=true
      t.append(img)
      label+=' '+white(piece.color)+' '+({q:'queen',p:'pawn',b:'bishop',k:'king',n:'knight',r:'rook'}[piece.type])
    }
    t.setAttribute('aria-label',label)
    tiles.push(t)
  }
  $('board').replaceChildren(...tiles)
}
function moveList(){
  const box=$('moves')
  box.replaceChildren()
  if(!g.list.length) box.innerHTML='<p>'+(analysis()?'Move either side to build a line.':'Play a move to start the game.')+'</p>'
  let row
  g.list.forEach((m,i)=>{
    if(!i||m.color==='w'){
      row=document.createElement('div')
      row.innerHTML='<span>'+m.before.split(' ')[5]+'.</span>'+(m.color==='b'?'<span>…</span>':'')
      box.append(row)
    }
    const item=document.createElement('button')
    item.textContent=m.san
    item.onclick=()=>jump(i+1)
    if(g.i===i+1)item.className='active'
    row.append(item)
  })
  const active=box.querySelector('.active')
  box.scrollTop=active?active.offsetTop-box.offsetTop-box.clientHeight/2+14:0
  $('first').disabled=$('back').disabled=g.i===0
  $('last').disabled=$('next').disabled=g.i===g.list.length
  $('undo').disabled=!g.list.length || (g.side==='b' && g.list.length===1)
}
function paintStats(){
  const over=end(board)
  const following=g.i===g.list.length
  const status=over||(!analysis()&&!following?'Reviewing move '+g.i:
      !ourTurn()?names[g.role]+' is thinking…':(analysis()?white(board.turn())+' to move':'Your move')+(board.inCheck()?' · Check':''))
  if($('status').textContent!==status)$('status').textContent=status
  if(!analysis())return
  const a=g.reports[g.i], e=a?.exact
  $('score').textContent=over?result(board):!e?(a?'—':'…'):e.type==='mate'?(e.score<0?'−':'')+'M'+Math.abs(e.score):number(e.score/100)
  $('best').textContent=over?'Game over':a?'Best  '+a.san:'Calculating…'
  $('line').textContent=e?(a.provisional?'Provisional line · ':'')+e.line.join('  '):over||'Scores are shown from White’s side.'
  const n=g.list.length
  const x=i=>n?4+392*i/n:4
  let svg='<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50H400" stroke="#62786f" stroke-dasharray="4 4"/>'
  let prev
  for(let i=0;i<=n;i++){
    const v=g.reports[i], c=v?.exact
    if(!c && v?.terminal===undefined){prev=null;continue}
    const value=c?(c.type==='mate'?Math.sign(c.score)*4:c.score/100):v.terminal
    const y=50-Math.min(4,Math.max(-4,value))*11, u=x(i)
    if(prev){
      svg+='<path d="M'+prev.x+' 50V'+prev.y+'L'+u+' '+y+'V50Z" fill="#8de6b34a"/>'
      svg+='<path d="M'+prev.x+' '+prev.y+'L'+u+' '+y+'" stroke="#aff3bc" stroke-width="2.1" />'
    }
    if(i===g.i || !prev) svg+='<circle cx="'+u+'" cy="'+y+'" r="3.4" fill="#f7f5df"/>'
    prev={x:u,y}
  }
  svg+='<path d="M'+x(g.i)+' 0V100" stroke="#f4f7f2" opacity=".65"/></svg>'
  $('graph').innerHTML=svg
  $('meta').innerHTML='<span>'+g.reports.filter(Boolean).length+' / '+(n+1)+' positions</span><span>'+(e?'Depth '+e.depth+' · ':'')+'White +  /  Black −</span>'
}
function show(message=''){
  selected=''
  board=pos()
  $('notice').textContent=message
  $('retry').hidden=true
  $('analysisTools').hidden=!analysis()
  $('playTools').hidden=$('actions').hidden=analysis()
  $('study').setAttribute('aria-pressed',analysis())
  $('play').setAttribute('aria-pressed',!analysis())
  drawBoard()
  moveList()
  paintStats()
  run()
}
function jump(i){g.i=Math.min(g.list.length,Math.max(0,i));show()}
function append(m){
  if(g.i>=600){$('notice').textContent='This board supports 600 half-moves.';return}
  g.list.splice(g.i,Infinity,m)
  g.reports.splice(g.i+1)
  g.i++
  delete g.importedResult
  show()
}
function tap(s){
  if(!ourTurn() || board.isGameOver())return
  const moves=selected?board.moves({square:selected,verbose:true}).filter(m=>m.to===s):[]
  if(moves.length>1){
    for(const btn of all('[data-p]'))btn.onclick=()=>{
      $('promote').close()
      append(moves.find(m=>m.promotion===btn.dataset.p))
    }
    $('promote').showModal()
    return
  }
  if(moves.length)return append(moves[0])
  selected=s!==selected&&board.get(s)?.color===board.turn()?s:''
  drawBoard()
}
const tile=e=>e.target.closest('button')?.dataset.sq
$('board').onclick=e=>{if(tile(e))tap(tile(e))}
$('board').ondragstart=e=>{
  drag=tile(e)
  if(!ourTurn() || board.get(drag)?.color!==board.turn()){e.preventDefault();return}
  e.dataTransfer.setData('text/plain',drag)
}
$('board').ondragover=e=>e.preventDefault()
$('board').ondragend=()=>{drag=''}
$('board').ondrop=e=>{
  e.preventDefault()
  if(drag && tile(e)){selected=drag;drag='';tap(tile(e))}
}
async function run(){
  if(working || !$('retry').hidden)return
  const s=g, review=analysis(), reports=s.reports
  let i=s.i
  if(review){
    if(reports[i]) i=Array.from({length:s.list.length+1},(_,k)=>k).find(k=>!reports[k])
    if(i===undefined)return
  }else if(ourTurn() || i<s.list.length || board.isGameOver() || i>=600) return
  const moves=s.list.slice(0,i).map(pack)
  const unchanged=()=>s===g && reports===s.reports && i<=s.list.length &&
    (i===0 || moves.every((m,j)=>pack(s.list[j])===m))
  working=true
  try{
    const b=pos(s,i)
    if(b.isGameOver()){
      reports[i]={terminal:b.isCheckmate()?(b.turn()==='w'?-4:4):0}
      paintStats()
      return
    }
    const r=await fetch('/search',{method:'POST',headers:{'Content-Type':'application/json','X-Rookline':token},
      body:JSON.stringify({role:s.role,seed:s.seed,nodes:s.nodes,fen:s.fen,moves})})
    if(!r.ok)throw Error((await r.text())||'Reopen the board from the launcher.')
    const data=await r.json()
    if(!unchanged())return
    if(review){reports[i]=data;paintStats()}
    else if(i===s.i && s.i===s.list.length){
      append(b.move(unpack(data.best)))
      if(data.alternative)$('notice').textContent='Rift chose its second candidate on this turn.'
    }
  }catch(e){
    if(unchanged()){
      $('notice').textContent=e.message
      $('retry').hidden=false
      $('status').textContent='Search paused'
    }
  }finally{working=false;setTimeout(run,0)}
}
$('retry').onclick=()=>show()
$('first').onclick=()=>jump(0)
$('last').onclick=()=>jump(g.list.length)
$('next').onclick=()=>jump(g.i+1)
$('back').onclick=()=>jump(g.i-1)
$('flip').onclick=()=>{g.flip=!g.flip;drawBoard()}
$('play').onclick=()=>{g=match;show()}
$('study').onclick=()=>{g=study;show()}
$('review').onclick=()=>{
  g=study={...fresh(),list:match.list.slice(),i:match.i,flip:match.flip,players:match.side==='w'?['You',names[match.role]]:[names[match.role],'You']}
  show()
}
$('budget').onchange=()=>{study.nodes=+$('budget').value;study.reports=[];show()}
$('graph').onclick=e=>{
  const rect=$('graph').getBoundingClientRect()
  jump(Math.round(((e.clientX-rect.left)*400/rect.width-4)*g.list.length/392))
}
for(const btn of all('[data-role]'))btn.onclick=()=>{
  choice=btn.dataset.role
  for(const item of all('[data-role]'))item.setAttribute('aria-pressed',choice===item.dataset.role)
  settings()
}
function settings(){
  const side=$('side').value,power=+$('power').value
  if(!match.list.length && side==='w' && match.side==='w'){
    match.role=choice;match.nodes=power;drawBoard()
  }
  $('notice').textContent=(choice!==match.role||side!==match.side||power!==match.nodes)?'Choose New game to apply these settings.':''
}
$('power').onchange=$('side').onchange=settings
$('newgame').onclick=()=>{
  const side=$('side').value
  g=match={...fresh(),role:choice,side,nodes:+$('power').value,flip:side==='b'}
  show()
}
$('undo').onclick=()=>{
  g.list.splice(Math.max(g.side==='b'?1:0,g.list.length-(pos(g,g.list.length).turn()===g.side?2:1)))
  jump(g.list.length)
}
$('reset').onclick=()=>{g=study=fresh();show()}
function load(text){
  if(text.length>500000)throw Error('Choose one game under 500 KB.')
  const data=text.trim().replace(/^\uFEFF/,'')
  if(!data)throw Error('Choose a PGN or enter a position.')
  const next=fresh()
  if(/^[rnbqkpRNBQKP1-8/]+ [wb] /.test(data)){
    next.fen=start(data).fen()
  }else{
    const b=new Chess()
    b.loadPgn(data)
    next.list=b.history({verbose:true})
    const h=b.getHeaders()
    next.fen=start(next.list[0]?.before || b.fen()).fen()
    if(!next.list.length && !h.FEN)throw Error('No game found.')
    next.i=next.list.length
    if(next.i>600) throw Error('Up to 600 half-moves supported.')
    pos(next)
    if(['1-0','0-1','1/2-1/2'].includes(h.Result))next.importedResult=h.Result
    next.players=[h.White,h.Black].map(x=>x?.replace(/["\\\r\n]/g,'').slice(0,100)||'?')
  }
  study=g=next
  show()
}
$('load').onclick=()=>{$('problem').textContent='';$('import').showModal()}
$('cancel').onclick=()=>$('import').close()
$('file').onchange=async()=>{
  const f=$('file').files[0]
  if(!f)return
  if(f.size>500000){$('problem').textContent='Choose a single game up to 500 KB.';return}
  $('pgn').value=await f.text()
}
$('apply').onclick=()=>{
  try{load($('pgn').value);$('import').close()}
  catch(e){$('problem').textContent='Check the PGN or FEN. '+e.message.slice(0,160)}
}
$('sample').onclick=async()=>{
  try{load(await (await fetch('/sample.pgn')).text());jump(Math.max(0,g.i-6))}
  catch(e){$('notice').textContent=e.message}
}
$('save').onclick=()=>{
  const b=pos(g,g.list.length)
  b.setHeader('Event',analysis()?'Rookline Analysis':'Rookline Game')
  b.setHeader('White',g.players?.[0]||title('w'))
  b.setHeader('Black',g.players?.[1]||title('b'))
  b.setHeader('Result',g.importedResult||result(b))
  if(!analysis()&&g.role==='creative')b.setHeader('CreativeSeed',String(g.seed))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([b.pgn()+'\n'],{type:'application/x-chess-pgn'}))
  a.download='Rookline.pgn'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || e.target.matches('select,input,textarea') || e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='ArrowLeft')jump(g.i-1)
  if(e.key==='ArrowRight')jump(g.i+1)
  if(e.key==='f')$('flip').click()
})
show()
