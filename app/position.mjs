import { Chess, DEFAULT_POSITION } from './chess.mjs'

export const unpack = u => ({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
export const pack = m => m.from + m.to + (m.promotion || '')
export function start(fen=DEFAULT_POSITION) {
  const fail = () => { throw Error('Check the starting FEN, kings, pieces and move counters.') }
  if(typeof fen !== 'string' || fen.length>120 ||
     !/^[prnbqkPRNBQK1-8/]+ [wb] (?:-|K?Q?k?q?) (?:-|[a-h][36]) \d{1,3} [1-9]\d{0,3}$/.test(fen)) fail()
  const b = new Chess(fen)
  const [layout,side,castle,ep] = fen.split(' ')
  const pieces=b.board().flat().filter(Boolean)
  const is=(s,c,t)=>b.get(s)?.type===t && b.get(s).color===c
  for(const color of ['w','b']){
    const army=pieces.filter(x=>x.color===color)
    const count=t=>army.filter(x=>x.type===t).length
    const king=army.find(x=>x.type==='k')
    if(!king || count('k')!==1 || army.length>16 ||
       count('p')+['q','b','n','r'].reduce((sum,t)=>sum+Math.max(0,count(t)-(t==='q'?1:2)),0)>8) fail()
    if(color!==side && b.isAttacked(king.square,side)) fail()
    const rank=color==='w'?'1':'8'
    for(const [right,file] of [['K','h'],['Q','a']]){
      if(castle.includes(color==='w'?right:right.toLowerCase()) &&
        (!is('e'+rank,color,'k') || !is(file+rank,color,'r'))) fail()
    }
  }
  if(ep!=='-' && (b.get(ep) || b.get(ep[0]+(side==='w'?7:2)) ||
      !is(ep[0]+(side==='w'?5:4),side==='w'?'b':'w','p'))) fail()
  if (b.fen().split(' ')[0]!==layout) fail()
  return b
}

export function replay(fen,moves) {
  const b=start(fen)
  if(!Array.isArray(moves)||moves.length>600) throw Error('Up to 600 half-moves supported.')
  for(const u of moves) {
    if(typeof u!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) throw Error('Invalid move')
    if(pack(b.move(unpack(u)))!==u) throw Error('Illegal move')
  }
  return b
}
