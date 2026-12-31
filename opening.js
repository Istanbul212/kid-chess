// Each row is one practice route. Players can leave it at any time.
const routes=[
 ['Explore',''],
 ['Italian Game','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3'],
 ['Ruy Lopez','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O'],
 ['Scotch Game','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5'],
 ['Sicilian Defense','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7'],
 ['French Defense','e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5'],
 ['French Advance','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 Nh6 b4 cxd4 cxd4 Nf5'],
 ['Caro-Kann Defense','e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6 Be3 cxd4 Nxd4 Nge7'],
 ['Queen’s Gambit','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4'],
 ['London System','d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6']
]
let route,labPast,labFuture,labReview
function labSettings(){
 modal.innerHTML='<h2>Opening Lab</h2><p>Start fresh as White or Black. Explore freely or follow a line with Zayn.</p>'
 for(const [i,[name]] of routes.entries()){
  const row=document.createElement('div')
  row.className='routeChoice'
  row.textContent=name
  for(const side of ['w','b']){
   const b=document.createElement('button')
   b.textContent=side==='w'?'♔ White':'♚ Black'
   b.onclick=()=>openLab(i,side)
   row.append(b)
  }
  modal.append(row)
 }
 modal.insertAdjacentHTML('beforeend','<button onclick="modal.close()">Back</button>')
 modal.showModal()
}
function openLab(index=0,side='w'){
 start(-4,side)
 route=index
 labReview=null
 labFuture=[]
 labPast=[]
 modeName.textContent=routes[index][0]+' ▾'
 modeName.onclick=labSettings
 again.onclick=()=>openLab(index,side)
 zaynFace.setAttribute('aria-label','Replay opening advice')
 if(side==='b')game.move(routeMove()||'e4')
 labPast.push({text:index?'Follow the line or surprise me. Tap the light bulb for your next move!':'Think you can steal my center? Try a pawn or knight. Tap Explore to pick a line.',line:''})
 renderLab()
 warmVoice()
 speakLab()
}
function routeMove(){
 const history=game.history(),moves=routes[route][1].split(' ')
 return history.every((m,i)=>moves[i]===m)?moves[history.length]:null
}
function bookName(g){return openingBook[g.fen().split(' ').slice(0,3).join(' ')]}
function labTitle(){
 const g=new Chess()
 let name='',exact=''
 for(const move of game.history()){
  g.move(move)
  exact=bookName(g)
  if(exact)name=exact
 }
 openingName.textContent=(exact?'':name?'From ':'')+(name||(!game.history().length?'Opening Lab':'Your own line'))
 openingMoves.textContent=game.pgn()||'Play 8 moves · You’re White'
}
function speakLab(){
 if(voice.textContent)speakLine(voice.textContent.replace(/\b([a-h])([1-8])\b/g,(_,f,r)=>f.toUpperCase()+r))
}
function renderLab(){
 const state=labPast.at(-1)
 selected=null
 busy=false
 done=game.game_over()||labPast.length>8
 labActions.hidden=true
 hint.disabled=false
 hint.hidden=done
 draw()
 labTitle()
 undoButton.disabled=labPast.length===1
 redoButton.disabled=!labFuture.length
 const target=routeMove()
 msg.textContent=done?'':target?'Try '+target:game.in_check()?'Check!':''
 turn.textContent=done?'★ Finished':'Your turn'
 voice.textContent=(done?(game.in_checkmate()?'Checkmate! ':game.in_draw()?'Draw! ':'Eight moves down! '):'')+state.text
 labLines.textContent=state.line
 zaynFace.dataset.mood=done?'panic':'smug'
 refreshEval()
}
function labHistory(redo){
 if(labReview&&!redo)return retryLab()
 if(busy||(redo?!labFuture.length:labPast.length===1))return
 silence()
 round++
 if(redo){
  const entry=labFuture.pop()
  for(const m of entry.moves)game.move(m)
  labPast.push(entry)
 }else{
  const entry=labPast.pop()
  for(const m of entry.moves)game.undo()
  labFuture.push(entry)
 }
 renderLab()
}
function labLine(fen,pv){
 const g=new Chess(fen),result=[]
 for(const s of pv.slice(0,4)){
  const move=g.move(decode(s))
  if(!move)break
  result.push(move.san)
 }
 return result.join('  ')
}
const advanceIdeas={
 e6:'Your pawn on e6 backs up d5. That’s where you’ll challenge my center.',
 d5:'You attack my pawn on e4. If I push it forward, aim for the pawn behind it!',
 c5:'My pawn on d4 holds up e5. Attack the base of my pawn chain!',
 Nc6:'Your knight and pawn both attack d4. Now I need more defenders!',
 Qb6:'Your queen eyes b2 and lines up behind your pawn on c5. Trade on d4 to open that diagonal.',
 Nh6:'Your knight is heading for f5, where it can pile more pressure on d4.',
 cxd4:'Trade pawns to clear the diagonal from your queen to d4.',
 Nf5:'Your knight, queen and other knight all aim at d4. Give my pawn a break!'
}
function labIdea(m){
 if(routes[route][0]==='French Advance'&&routeMove()===m.san&&m.color==='b')return advanceIdeas[m.san]
 const sq=m.to,who=names[m.piece].toLowerCase()
 if(m.san.endsWith('#'))return 'That’s checkmate. Where did my escape squares go?!'
 if(m.flags.match(/[kq]/))return 'Castle to tuck your king away and bring your rook closer to the center.'
 if(m.captured)return 'Take my '+names[m.captured].toLowerCase()+' on '+sq+'. Check what I can take back!'
 if(m.san.endsWith('+'))return 'Check on '+sq+' forces me to deal with my king first.'
 if(m.piece==='p'&&/^[de][45]$/.test(sq))return 'Your pawn on '+sq+' grabs space in the center and opens a path for your bishop.'
 if(m.piece==='p'&&/^[cf][45]$/.test(sq))return 'Your pawn on '+sq+' fights for '+(sq[0]==='c'?'d':'e')+(m.color==='w'?+sq[1]+1:+sq[1]-1)+' from the side.'
 if(m.piece==='n'&&/^[cf][36]$/.test(sq))return 'Your knight on '+sq+' controls two center squares. My pawns hate that!'
 if(m.piece==='b'&&['c4','c5'].includes(sq))return 'Your bishop on '+sq+' looks straight toward '+(m.color==='w'?'f7':'f2')+', right by my king.'
 if('nb'.includes(m.piece)&&'18'.includes(m.from[1]))return 'Get your '+who+' off the back row so it can join the fight.'
 if(m.piece==='p'&&'de'.includes(sq[0]))return 'The pawn on '+sq+' gives your bishop a way out.'
 if(m.piece==='p')return 'Your pawn on '+sq+' guards '+[-1,1].map(n=>sq.charCodeAt(0)+n).filter(f=>f>=97&&f<=104).map(f=>String.fromCharCode(f)+(+sq[1]+(m.color==='w'?1:-1))).join(' and ')+'.'
 return 'Try the '+who+' on '+sq+'. Watch my reply in the line below.'
}
async function labHint(){
 const token=round
 const target=routeMove()
 lock(true)
 const s=target?code(new Chess(game.fen()).move(target)):(await analyzePlayer(game.fen()))[0]?.pv[0]
 if(token!==round)return
 lock(false)
 if(!s){msg.textContent='Coach offline';return}
 highlight(s)
 const m=new Chess(game.fen()).move(decode(s))
 msg.textContent=names[m.piece]+' → '+m.to
 voice.textContent=labIdea(m)
 labLines.textContent=target?'Practice line · '+routes[route][1].split(' ').slice(game.history().length,game.history().length+4).join('  '):'Try · '+labLine(game.fen(),(await positionAnalysis.get(game.fen()))[0].pv)
 speakLab()
}
async function checkLab(m){
 if(labFuture.at(-1)?.moves[0]===m.san)return labHistory(true)
 const token=round,fen=game.fen(),after=new Chess(fen),move=after.move(m)
 silence()
 selected=null
 lock(true)
 draw(after)
 undoButton.disabled=redoButton.disabled=true
 msg.textContent='Checking…'
 zaynFace.dataset.mood='think'
 const [best]=await analyzePlayer(fen)
 if(token!==round)return
 const [reply]=after.game_over()?[]:await search(after.fen(),10)
 if(token!==round)return
 const expected=routeMove()
 const same=best?.pv[0]===code(move)
 const loss=best&&reply&&!same?Math.max(0,best.value+reply.value):0
 const better=best&&new Chess(fen).move(decode(best.pv[0]))
 const off=expected&&expected!==move.san
 const guided=expected===move.san
 const warn=!guided&&(loss>=45||off)
 const label=guided?'On track':!best||(!reply&&!after.game_over())?'Coach offline':same?'Top move':loss>=110?'Big miss':loss>=45?'Stronger move':loss>=15?'Small edge':'Good move'
 const alternative=off&&loss<45?new Chess(fen).move(expected):better
 const line=guided||off&&loss<45?'Practice · '+routes[route][1].split(' ').slice(game.history().length,game.history().length+4).join('  '):best&&!same&&loss>=15?'Better · '+labLine(fen,best.pv):reply?'Possible reply · '+labLine(after.fen(),reply.pv):''
 const counter=reply&&new Chess(after.fen()).move(decode(reply.pv[0]))
 const why=counter?.san.endsWith('#')?'I can checkmate you! ':counter?.captured?'I can take your '+names[counter.captured].toLowerCase()+' on '+counter.to+'! ':move.piece==='q'?'Your queen can become a target. ':move.piece==='p'&&'ah'.includes(move.to[0])?'That flank pawn leaves the center up for grabs. ':''
 const text=guided?labIdea(move):off&&loss<45?'That leaves our line. '+labIdea(alternative):loss>=45?why+labIdea(better):labIdea(move)
 labReview={move,reply:counter,text,line,label,alternative}
 if(!warn)return acceptLab()
 draw()
 labActions.hidden=false
 undoButton.disabled=false
 redoButton.disabled=true
 msg.textContent=off&&loss<45?'Different line':label
 labLines.textContent=(reply?'Yours · '+move.san+'  '+labLine(after.fen(),reply.pv.slice(0,2))+'\n':'')+line
 voice.textContent=text
 zaynFace.dataset.mood='smug'
 for(const sq of [alternative.from,alternative.to])board.querySelector('[title^="'+sq+'"]').classList.add('labBest')
 board.querySelector('[title^="'+move.to+'"]').classList.add('labTried')
 openingName.textContent=bookName(after)||openingName.textContent
 speakLab()
}
function retryLab(){
 const m=labReview.alternative
 labReview=null
 silence()
 renderLab()
 highlight(code(m))
 msg.textContent=names[m.piece]+' → '+m.to
}
function acceptLab(){
 const {move,reply,text,line,label}=labReview
 labReview=null
 labFuture=[]
 game.move(move)
 const moves=[move.san],named=bookName(game)
 if(!game.game_over()&&labPast.length<8){
  const script=routeMove()
  const standard=!route?({'e4':'e5','e4 e5 Nf3':'Nc6','d4':'d5','d4 d5 c4':'e6','c4':'e5','Nf3':'d5'})[game.history().join(' ')]:null
  const response=game.move(script||standard||reply||game.moves()[0])
  moves.push(response.san)
 }
 labPast.push({moves,text,line:label+' · '+move.san+(line?'\n'+line:'')})
 renderLab()
 if(named&&named!==bookName(game))labLines.textContent=named+'\n'+labLines.textContent
 speakLab()
}
