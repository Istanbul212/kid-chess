// Run before either the coach or the game reads saved progress.
if(!localStorage.ZaynFreshStart1){
 for(const key of ['dadWins','dadChallenge','ZaynStreak','ZaynRating','ZaynSeen']){
  localStorage.removeItem(key)
 }
 localStorage.ZaynFreshStart1='done'
}
// Stockfish.js 17.1 lite single, GPLv3. Exact upstream package including source:
// https://registry.npmjs.org/stockfish/-/stockfish-17.1.0.tgz
const fishPath='engine/stockfish-17.1-lite-single-03e3232.js'
let fish,queue=Promise.resolve(),busy=false,round=0,difficulty=0
const bosses=['Sleepy','Distracted','Suspiciously Competent','Sweaty','Final Boss']
const code=m=>m.from+m.to+(m.promotion||'')
const decode=s=>({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]})
function search(fen,depth=10,count=1,only=''){
 const job=()=>new Promise(resolve=>{
  const lines=[]
  const finish=()=>{clearTimeout(timeout);resolve(lines.filter(Boolean))}
  function fail(){fish?.terminate();fish=null;lines.length=0;finish()}
  const timeout=setTimeout(fail,10000)
  try{
   fish??=new Worker(fishPath)
   fish.onerror=fail
   fish.onmessage=({data})=>{
    const m=data.match(/multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/)
    if(m)lines[m[1]-1]={value:m[2]==='cp'?+m[3]:Math.sign(+m[3])*(30000-Math.abs(+m[3])),pv:m[4].trim().split(' ')}
    if(data.startsWith('bestmove'))finish()
   }
   for(const s of ['setoption name MultiPV value '+count,'position fen '+fen,'go depth '+depth+(only?' searchmoves '+only:'')])fish.postMessage(s)
  }catch{fail()}
 })
 return queue=queue.then(job,job)
}
function lock(on){
 busy=on;hint.disabled=on
 if(on)msg.textContent='Checking the next few moves…'
}
function chooseBoss(){
 warmVoice()
 start(-1)
}
const strengths=['Easiest','Easy','Medium','Hard','Hardest']
const bossIcons=['😴','🙃','🤨','🥵','👑']
function strengthBars(index){
 return '<span class="strength" aria-hidden="true">'+strengths.map((_,i)=>'<i class="'+(i<=index?'lit':'')+'" style="height:'+(5+i*3)+'px"></i>').join('')+'</span>'
}
function chooseSide(side){
 levelPicker.hidePopover()
 localStorage.ZaynSide=side
 start(-1,side)
}
function updateDifficulty(){
 const color=playerSide==='w'?'White':'Black'
 for(const button of sideOptions.children)button.setAttribute('aria-pressed',String(button.dataset.side===playerSide))
 const label=bosses[difficulty]+' Zayn'
 levelSwitch.title='Play as White or Black · Change difficulty'
 levelSwitch.innerHTML='<span aria-hidden=true>'+(playerSide==='w'?'♔':'♚')+'</span><span class=sideLabel>'+color+' ·</span><span>'+strengths[difficulty]+'</span><svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
 levelSwitch.setAttribute('aria-label','Difficulty: '+strengths[difficulty]+', '+label+'. Playing '+color+'. Choose side or difficulty')
 chapter.textContent=label.toUpperCase()
 levelOptions.innerHTML=bosses.map((name,i)=>
  '<button aria-pressed="'+(i===difficulty)+'" onclick="setDifficulty('+i+')"><span aria-hidden="true">'+bossIcons[i]+'</span><span>'+strengths[i]+'<em>'+name+' Zayn</em></span>'+strengthBars(i)+'<span class="chosen">'+(i===difficulty?'✓':'')+'</span></button>'
 ).join('')
}
function setDifficulty(index){
 difficulty=index
 levelPicker.hidePopover()
 updateDifficulty()
 levelSwitch.focus({preventScroll:true})
}
function placePicker(){
 const r=levelSwitch.getBoundingClientRect(),width=levelPicker.offsetWidth||Math.min(310,innerWidth-16)
 levelPicker.style.left=Math.max(8,Math.min(innerWidth-width-8,r.left+(r.width-width)/2))+'px'
 levelPicker.style.top=(r.bottom+10)+'px'
}
levelPicker.addEventListener('beforetoggle',event=>{
 if(event.newState==='open')placePicker()
})
window.addEventListener('resize',()=>{if(levelPicker.matches(':popover-open'))placePicker()})
function battleExtras(){
 if(level===-1&&!playArea.hidden)silence()
 modal.onclose=()=>resetIdle()
 warmVoice()
 modal.innerHTML='<button style="float:right" onclick="modal.close()">×</button><h2>Battle Zayn</h2><button class=choice onclick="previewSleepy()">Try a roast 🎙️<span>New demo game</span></button>'+
 (localStorage.dadChallenge?'<button class=choice onclick="start(-2)">Play your real brother →</button>':'')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
// A turn owns its one decision, even if it is undone while Stockfish is running.
function reply(before,move){
 const fen=game.fen()
 const position=new Chess(fen)
 const analysis=before?analyzePlayer(before):Promise.resolve([])
 const decision=(async()=>{
  let strength,choices
  do{
   strength=difficulty
   choices=await search(fen,[9,9,10,11,12][strength],strength===4?1:4)
  }while(strength!==difficulty&&pendingReply?.position===position)
  const top=choices[0],random=Math.random(),choice=choices[Math.floor(Math.random()*choices.length)]
  const next=!top||random<[.76,.46,.18,.04,0][strength]?pick(true,position):
    decode((random<[.94,.84,.57,.25,0][strength]?choice:top).pv[0])
  return {choices,next}
 })()
 resumeReply({before,move,fen,position,analysis,decision})
}
async function resumeReply(plan){
 pendingReply=plan
 const token=round
 const {before,move,fen}=plan
 const [[best],{choices,next}]=await Promise.all([plan.analysis,plan.decision])
 if(token!==round||plan!==pendingReply)return
 const top=choices[0]
 showEval(top?-top.value:null)
 const proceed=()=>{
  play(next)
  if(!top)msg.textContent+=' Stockfish is offline. Blunder warnings are unavailable.'
 }
 if(!before){proceed();return}
 const threat=choices.filter(line=>top.value-line.value<=35)
  .map(line=>explainLoss(fen,move,best,line)).find(Boolean)
 const chance=missedChance(before,move,best,top)
 const danger=threat?.attack.san.endsWith('#')?threat:chance||threat
 if(danger)showRoast({...danger,continueGame:proceed})
 else proceed()
}
async function matchHint(){
 if(level===-1){silence();clearTimeout(idleTimer)}
 const token=round
 lock(true)
 const [best]=await search(game.fen())
 if(token!==round)return
 lock(false)
 if(level===-1)resetIdle()
 if(!best){msg.textContent='Coach is offline. Try again.';return}
 highlight(best.pv[0])
 if(level===-1&&!battleHints.has(hintKey())){
  battleHints.add(hintKey())
  reward(-hintCost)
 }
}
function highlight(s){
 selected=s.slice(0,2);draw()
 const dest=s.slice(2,4)
 msg.textContent='Try '+names[game.get(selected).type]+' from '+selected+' to '+dest+(s[4]?' and promote to '+names[s[4]]:'')+'.'
 board.querySelector('[title^="'+dest+'"]').style.background='#ffaf51'
}
const topics={mateIn1:'Finish him in one',mateIn2:'Mate in two',fork:'Double trouble',pin:'Stuck like glue',hangingPiece:'Free snacks',defensiveMove:'Save your butt',skewer:'Royal kebab',backRankMate:'Back row ambush',discoveredAttack:'Surprise attack',advantage:'Take the lead',crushing:'Crush Zayn'}
const lessons={mateIn1:'Checkmate in one move.',mateIn2:'Force checkmate in two moves.',fork:'Attack two targets with one piece.',pin:'Find a piece that can’t move without exposing something valuable.',hangingPiece:'Look for a piece Zayn can’t defend.',defensiveMove:'Spot Zayn’s threat and stop it.',skewer:'Chase a valuable piece away to get the one behind it.',backRankMate:'Trap the king on the back row.',discoveredAttack:'Move one piece to uncover another attack.'}
let puzzle,step,rating=Number(localStorage.ZaynRating||600),historyIds=JSON.parse(localStorage.ZaynSeen||'[]')
function arena(){
 let options=pool.filter(p=>!historyIds.includes(p.id)&&!won['p'+p.id])
 if(!options.length)options=pool.filter(p=>!historyIds.includes(p.id))
 options.sort((a,b)=>Math.abs(a.rating-rating)-Math.abs(b.rating-rating))
 const p=options[Math.floor(Math.random()*Math.min(options.length,18))]
 historyIds=[p.id,...historyIds].slice(0,70);localStorage.ZaynSeen=JSON.stringify(historyIds)
 loadPuzzle(p)
}
function loadPuzzle(p){
 puzzle=p;step=0;start(-3)
 game.load(p.fen)
 titleText.textContent=topics[p.tag]
 goal.textContent=lessons[p.tag]||'Find the strongest move for White.'
 lastChatter=''
 zaynFace.dataset.mood='think'
 voice.textContent='I’m Black. You’re White. Watch this!'
 msg.textContent='Watch Black’s last move…'
 labelControl(again,'Retry');again.onclick=()=>loadPuzzle(p)
 draw()
 busy=true;hint.disabled=true
 timer=setTimeout(()=>puzzleReply(),850)
}
function puzzleReply(){
 const r=game.move(decode(puzzle.line[step++]))
 lock(false);showRisk();draw()
 if(step===1){
  zaynFace.dataset.mood='smug'
  voice.textContent='I moved my '+names[r.piece].toLowerCase()+' from '+r.from+' to '+r.to+'. What’s your move?'
 }
 if(game.in_check())banter('revenge')
 msg.textContent=game.in_check()?'Check! Save your king!':''
 resetIdle()
}
function solve(m,alternative=false){
 game.move(m);selected=null;step++
 if(!alternative&&!game.in_checkmate()&&step<puzzle.line.length){
  arenaPulse('good','Nice move!')
  draw();showRisk();busy=true;hint.disabled=true
  if(game.in_check())banter('panic')
  else if(m.captured)banter('snatched')
  else {zaynFace.dataset.mood='panic';voice.textContent='Uh oh. Was that a panic fart?'}
  msg.textContent='Nice! Watch Zayn’s reply.'
  timer=setTimeout(puzzleReply,850);return
 }
 lock(false);done=true;draw();hint.hidden=true;next.hidden=false;labelControl(next,'Next puzzle')
 zaynFace.dataset.mood='panic'
 zaynFace.setAttribute('aria-label','Replay Zayn’s reaction')
 const key='p'+puzzle.id,first=!won[key]
 if(first&&puzzle.rating){
  rating=Math.max(400,Math.min(1650,rating+(run.attempts[puzzle.id]?-35:45)))
  localStorage.ZaynRating=rating
 }
 msg.textContent=game.in_checkmate()?'Checkmate! No escape.':alternative?'Stockfish likes your alternative too!':'Combo complete! '+(puzzle.rating?'Next target: '+rating+'.':'You found a stronger move!')
 voice.textContent=victoryLine()
 goal.textContent='Tap → for the next puzzle.'
 reward(arenaReward())
}
async function assess(m){
 const token=round,fen=game.fen(),arenaMode=level===-3
 if(arenaMode){silence();clearTimeout(idleTimer);lastChatter='';voice.textContent='';zaynFace.dataset.mood='think'}
 const copy=new Chess(fen);copy.move(m)
 if(copy.in_checkmate()){if(arenaMode)solve(m,true);else play(m);return}
 if(arenaMode&&code(m)===puzzle.line[step]){solve(m);return}
 if(level===7&&m.piece==='q'&&!copy.moves({verbose:true}).some(r=>r.to===m.to)){play(m);return}
 lock(true)
 if(arenaMode)arenaPulse('checking','Checking…')
 const [best]=await search(fen,12)
 if(token!==round)return
 const [candidate]=best?.pv[0]===code(m)?[best]:await search(fen,12,1,code(m))
 if(token!==round)return
 const reference=arenaMode?puzzle.line[step]:missions[level][3]+(level===11?'q':'')
 let gap=best&&candidate?best.value-candidate.value:null
 if(gap!==null){
  const [expected]=best.pv[0]===reference?[best]:await search(fen,12,1,reference)
  if(token!==round)return
  // A move must be worse than both the engine and the lesson line to trigger a demonstration.
  gap=expected?Math.min(gap,expected.value-candidate.value):null
  if(arenaMode&&expected&&candidate.value>=expected.value-15&&candidate.value>=best.value-25&&
     step===puzzle.line.length-1&&best.value<29000){
   solve(m,true);return
  }
 }
 lock(false)
 if(arenaMode){
  zaynFace.dataset.mood='smug';resetIdle()
  arenaPulse()
 }
 if(gap===null||gap<=85||candidate.value>29000||candidate.value>300&&best.value<29000){
  msg.textContent=(gap===null?'Coach offline. ': 'Keep looking! ')+(arenaMode?'Try a different line. Tap Hint to see the puzzle move.':'This drill is about '+missions[level][0]+'. Try the requested move.')
  return
 }
 arenaAttempt('miss')
 const reply=candidate.pv[1]&&copy.move(decode(candidate.pv[1]))
 if(!reply){msg.textContent=copy.game_over()?'That ends in a draw. Can you find a win?':'Look again. Is there a stronger move?';return}
 const why=reply.san.includes('#')?'checkmate':reply.captured?'I take your '+names[reply.captured]:reply.san.includes('+')?'your king is in check':'my best reply'
 const restore=game;selected=null;busy=true;hint.disabled=true
 game=new Chess(fen);game.move(m);draw();msg.textContent='Watch what Zayn can do…'
 timer=setTimeout(()=>{
  game.move(reply);draw()
  board.querySelector('[title^="'+reply.to+'"]').style.background='#ff9275'
  msg.textContent=names[reply.piece]+' to '+reply.to+' — '+why+'.'
  timer=setTimeout(()=>{game=restore;lock(false);showRisk();draw();if(arenaMode)resetIdle();msg.textContent+=' Try again!'},1950)
 },650)
}

// Reuse the position evaluation when travelling through this game's history.
const positionAnalysis=new Map()
function analyzePlayer(fen){
 if(!positionAnalysis.has(fen))positionAnalysis.set(fen,search(fen,10))
 return positionAnalysis.get(fen)
}
async function refreshEval(){
 if(game.game_over()){
  const mate=game.in_checkmate(),win=game.turn()!==playerSide
  paintEval(mate?(win?100:0):50,mate?'#':'½',mate?(win?'You win!':'Zayn wins!'):'Draw')
  return
 }
 const fen=dangerMove?.before||game.fen(),token=round
 evalScore.textContent='…'
 evalRail.setAttribute('aria-label','Stockfish is checking the position')
 if(game.turn()!==playerSide&&!dangerMove?.before)return
 const [line]=await analyzePlayer(fen)
 if(round===token&&fen===(dangerMove?.before||game.fen()))showEval(line?.value)
}
function showEval(score){
 if(score==null){paintEval(50,'—','Analysis unavailable');return}
 const side=score>0?'You':'Zayn',mate=Math.abs(score)>29000
 const moves=Math.ceil((30000-Math.abs(score))/2)
 const lead=mate?side+' can force mate in '+moves:Math.abs(score)<50?'About even':side+(score>0?' are':' is')+' ahead'
 const number=mate?'M'+moves:(score>=5?'+':'')+(Math.round(score/10)/10).toFixed(1)
 paintEval(50+46*Math.tanh(score/450),number,lead)
}
function paintEval(percent,number,lead){
 evalFill.style.height=(playerSide==='w'?percent:100-percent)+'%'
 evalScore.textContent=number
 evalRail.setAttribute('aria-label','Stockfish '+number+'. '+lead)
 evalRail.title=(playerSide==='w'?'White':'Black')+' is you. Positive scores favor you. Negative scores favor Zayn. M means moves to checkmate.'
}
