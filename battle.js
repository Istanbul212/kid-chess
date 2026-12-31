let dangerMove,voiceWorker,voiceReady=false,speechId=0,reading=false
const worth={p:1,n:3,b:3,r:5,q:9}
function chessPoints(n){return n+(n===1?" point":" points")}
function explainLoss(fen,move,best,top){
 if(!best||!top||best.pv[0]===code(move))return
 const copy=new Chess(fen), attack=copy.move(decode(top.pv[0]))
 if(!attack)return
 const at=s=>s.toUpperCase()
 const attacker='My '+names[attack.piece].toLowerCase()+' on '+at(attack.from)
 if(copy.in_checkmate()){
  if(best.value<=-29999)return
  const king=copy.board().flat().findIndex(p=>p?.type==='k'&&p.color===playerSide)
  const target='abcdefgh'[king%8]+(8-(king>>3))
  return {attack,target,file:'jackpot',text:attacker+' can move to '+at(attack.to)+'. Your king on '+at(target)+' has no escape. Checkmate in one!'}
 }
 const loss=best.value+top.value
 if(top.value<=-29000||best.value>29000||loss<150||!attack.captured||attack.promotion||move.promotion||attack.flags.includes('e'))return
 const cost=worth[attack.captured],gain=worth[move.captured]||0
 const replies=copy.moves({verbose:true})
 if(replies.some(m=>m.san.endsWith('#')))return
 const refund=replies.some(m=>m.to===attack.to)?worth[attack.piece]:0
 if(cost<=gain+refund)return
 if(top.value<=-200 && (gain||refund||attack.to!==move.to))return
 // Suppress trades where the engine sees compensation later in the line.
 let deficit=cost-gain
 for(const uci of top.pv.slice(1)){
  const m=copy.move(decode(uci))
  if(!m||m.promotion)return
  deficit+=(m.color===playerSide?-1:1)*(worth[m.captured]||0)
  if(deficit<=0||m.san.endsWith('#')&&m.color===playerSide)return
 }
 const victim='your '+names[attack.captured].toLowerCase()+' on '+at(attack.to)
 const reason=gain?'You got a '+names[move.captured].toLowerCase()+' worth '+chessPoints(gain)+'. ':''
 const bill=gain||refund?' Your '+names[attack.captured].toLowerCase()+' is worth '+chessPoints(cost)+'.'+(refund?' Taking me back only gets you '+chessPoints(refund)+'.':'')+' You lose '+chessPoints(cost-gain-refund)+'!':' You can’t even take me back!'
 return {attack,target:attack.to,gain:gain+refund,file:loss>=700?'jackpot':gain||refund?'deal':loss>=400?'stink':'snack',
 text:reason+attacker+' can grab '+victim+'!'+bill}
}
function missedChance(before,move,best,top){
 if(!best||!top||best.pv[0]===code(move)||top.value<=-200||best.value+top.value<150)return
 const prior=new Chess(before),attack=prior.move(decode(best.pv[0]))
 if(!attack||attack.promotion||attack.flags.includes('e'))return
 const piece=names[attack.piece].toLowerCase(),from=attack.from.toUpperCase(),to=attack.to.toUpperCase()
 const chance={before,attack,target:attack.to,file:'stink'}
 if(prior.in_checkmate())return {...chance,text:'You let me live?! Your '+piece+' from '+from+' to '+to+' was checkmate!'}
 if(!attack.captured||Math.abs(best.value)>29000||prior.game_over())return
 const cost=prior.moves({verbose:true}).some(m=>m.to===attack.to)?worth[attack.piece]:0
 const gain=worth[attack.captured]
 if(gain-cost<2||gain-cost<=(worth[move.captured]||0))return
 let net=gain
 for(const uci of best.pv.slice(1)){
  const m=prior.move(decode(uci))
  if(!m||m.promotion)return
  net+=(m.color===playerSide?1:-1)*(worth[m.captured]||0)
  if(net<2)return
 }
 const trade=cost?' Even if I take back, you trade '+chessPoints(cost)+' for '+chessPoints(gain)+'!':' I couldn’t take it back!'
 return {...chance,cost,text:'Your '+piece+' on '+from+' could grab my '+names[attack.captured].toLowerCase()+' on '+to+'!'+trade}
}
function showRoast(danger){
 clearTimeout(idleTimer)
 silence()
 speakerLabel.textContent=""
 zaynFace.dataset.mood="smug"
 dangerMove=danger
 board.querySelectorAll('.lastMove').forEach(cell=>cell.classList.remove('lastMove'))
 const {attack,target,text,file}=danger
 roast.hidden=false
 zaynFace.setAttribute('aria-label','Replay Zayn’s warning')
 warningText.textContent=text
 turn.textContent='Your call!'
 voice.textContent=''
 msg.textContent='Orange attacks. Red is in danger. Try again or let Zayn play the arrow.'
 if(danger.before){
  draw(new Chess(danger.before))
  refreshEval()
  msg.textContent='Before your move · The arrow shows what you could have played. Take it back to try!'
 }
 const cell=s=>board.querySelector('[title^="'+s+'"]')
 cell(attack.from).classList.add('hunter')
 cell(target).classList.add(danger.before?'chance':'prey')
 drawAttack(danger)
 sayRoast()
}
function drawAttack({attack,target}){
 const flipped=board.parentElement.classList.contains('flipped')
 const xy=s=>[s.charCodeAt(0)-97+.5,8.5-Number(s[1])].map(n=>flipped?8-n:n)
 const [x,y]=xy(attack.from),[u,v]=xy(attack.to)
 const len=Math.hypot(u-x,v-y),angle=Math.atan2(v-y,u-x)*180/Math.PI
 board.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="attackLine" viewBox="0 0 8 8">
 <g transform="translate(${x} ${y}) rotate(${angle})" stroke="#421c30" stroke-width=".035" stroke-linejoin="round" fill="#ffac26">
 <path d="M.27 -.065 H${len-.49} v-.115 L${len-.18} 0 l-.31 .18 v-.115 H.27 Z"/></g>
 ${[...new Set([attack.from,attack.to,target])].map(s=>{const [a,b]=xy(s);return `<g transform="translate(${a} ${b+.35})"><rect x="-.24" y="-.14" width=".48" height=".28" rx=".07" fill="#251631"/><text y=".085" font-size=".24" text-anchor="middle" fill="white">${s.toUpperCase()}</text></g>`}).join('')}</svg>`)
}
function clearRoast(){
 dangerMove=null
 zaynFace.setAttribute('aria-label','Talk to Zayn')
 roast.hidden=true
}
function resolveRoast(undo){
 if(!dangerMove)return
 const {attack,before,continueGame}=dangerMove
 silence()
 clearRoast()
 if(!undo){if(before)continueGame();else play(attack);return}
 rewindTurn()
 msg.textContent=before?'Try '+attack.from.toUpperCase()+' to '+attack.to.toUpperCase()+'!':'Try another move. Watch my '+names[attack.piece].toLowerCase()+' on '+attack.from.toUpperCase()+'!'
 zaynFace.dataset.mood='panic'
 const file=Math.random()<.5?'oops':'undo'
 voice.textContent=file==='oops'?'NO! That was my favorite move!':'Who told you about undo?!'
 playTake(file,true)
}

const voiceCache=new Map()
let speechUrl,voiceFailed=false,queueSpeech
function warmVoice(){
 if(voiceWorker||!window.Worker)return
 try{
  voiceWorker=new Worker('zayn-voice.js?stream=1',{type:'module'})
  voiceWorker.onmessage=({data})=>{
   if(data.error&&!data.id){voiceFailed=true;queueSpeech?.fail()}
   else if(data.ready){
    voiceReady=true
    queueSpeech?.start()
   }else if(queueSpeech&&queueSpeech.id===data.id)queueSpeech.receive(data)
  }
  voiceWorker.onerror=()=>{voiceFailed=true;queueSpeech?.fail()}
 }catch{voiceFailed=true}
}
function prepareSpeech(id,parts){
 const waiting=[]
 const clips=parts.map(part=>new Promise(resolve=>{
  if(voiceCache.has(part))resolve(voiceCache.get(part))
  else waiting.push({part,resolve})
 }))
 function fail(){for(const item of waiting)item.resolve(null)}
 function start(){
  if(!waiting.length)return
  const {part}=waiting[0]
  voiceWorker.postMessage({id,line:part})
 }
 function receive(data){
  const item=waiting.shift()
  if(!item)return
  if(data.wav){
   voiceCache.set(item.part,data.wav)
   if(voiceCache.size>32)voiceCache.delete(voiceCache.keys().next().value)
  }
  item.resolve(data.wav)
  start()
 }
 queueSpeech={id,fail,start,receive}
 if(!voiceWorker||voiceFailed)fail()
 else if(voiceReady)start()
 return clips
}
function stopSpeech(){
 closeChat()
 restFace()
 speechId++
 queueSpeech?.fail()
 queueSpeech=null
 if(reading)window.speechSynthesis?.cancel()
 reading=false
 if(speechUrl)URL.revokeObjectURL(speechUrl)
 speechUrl=null
}
// Lead with the arrow. Keep the longer explanation visible on the board.
function spokenWarning({attack,before,cost,gain,target}){
 const from=attack.from.toUpperCase(),to=attack.to.toUpperCase()
 const piece=names[attack.piece]
 if(attack.san.endsWith('#')){
  return before?piece+' to '+to+'! You had checkmate from '+from+'!':
   piece+' to '+to+'! Checkmate. Your king on '+target.toUpperCase()+' is trapped!'
 }
 const victim=names[attack.captured].toLowerCase()
 const hit=piece+' '+from+' takes '+victim+' '+to+'!'
 if(before)return hit+' '+(cost?'You could win '+chessPoints(worth[attack.captured]-cost)+'!':'You missed a free '+victim+'!')
 return hit+' '+(gain?'You lose '+chessPoints(worth[attack.captured]-gain)+'!':'You can’t take me back!')
}
async function sayRoast(){
 if(!dangerMove)return
 return speakLine(spokenWarning(dangerMove),dangerMove.file)
}
async function speakLine(text,file){
 silence()
 const id=speechId
 const line=text.replace(/\b([A-H])([1-8])\b/g,(_,f,r)=>['Ay','Bee','See','Dee','Ee','Eff','Gee','Aitch'][f.charCodeAt(0)-65]+' '+r)
 speakerLabel.textContent='Recorded reaction'
 warmVoice()
 const parts=line.split(/(?<=[.!?])\s+/)
 const clips=prepareSpeech(id,parts)
 const fallback=(reason,index)=>{
  if(id!==speechId||!window.speechSynthesis)return
  speakerLabel.textContent='Browser voice · '+reason
  const u=new SpeechSynthesisUtterance(parts.slice(index).join(' '))
  u.lang='en-US';u.rate=1.03;u.pitch=1.12;u.volume=0.4
  reading=true
  u.onstart=()=>{if(id===speechId)zaynFace.classList.add('speaking','synth')}
  u.onerror=u.onend=()=>{if(id===speechId){reading=false;restFace()}}
  window.speechSynthesis.speak(u)
 }
 if(file){
 const intro=take=new Audio('voice/'+file+'.wav')
 animateSpeech(intro)
 await new Promise(resolve=>{
  intro.onended=intro.onpause=intro.onerror=resolve
  intro.play().catch(resolve)
 })
 if(id!==speechId)return
 }
 for(const [index,clip] of clips.entries()){
  speakerLabel.textContent='Preparing Fenrir…'
  const wav=await Promise.race([clip,new Promise(resolve=>setTimeout(resolve,15000,'late'))])
  if(id!==speechId)return
  if(wav==='late')return fallback('Fenrir took too long',index)
  if(!wav)return fallback(voiceFailed||!voiceWorker?'Fenrir unavailable':'generation failed',index)
  if(speechUrl)URL.revokeObjectURL(speechUrl)
  speechUrl=URL.createObjectURL(wav)
  const audio=take=new Audio(speechUrl)
  animateSpeech(audio)
  audio.volume=0.35
  audio.onplaying=()=>{if(id===speechId)speakerLabel.textContent='Kokoro · Fenrir'}
  const played=await new Promise(resolve=>{
   audio.onended=audio.onpause=()=>resolve(true)
   audio.onerror=()=>resolve(false)
   audio.play().catch(()=>resolve(false))
  })
  if(id!==speechId)return
  if(!played)return fallback('audio playback failed',index)
 }
}

function previewSleepy(){
 difficulty=0
 start(-1,'w')
 for(const move of ['e4','e5','Qh5','Nc6'])game.move(move)
 undoFloor=game.history().length
 refreshEval()
 draw()
 goal.textContent='Try the roast! Tap your queen on H5, then the pawn on E5.'
 msg.textContent='Try the roast! Move your queen from H5 to E5.'
}

const chatter={
 "hello0": "Huh? Oh, hi! You go first. I'm gonna nap with one eye open.",
 "hello1": "Welcome to my castle! You go first. Wait, where did I put my pants?",
 "hello2": "You go first. I read half a chess book, so you're in BIG trouble!",
 "hello3": "First move's yours! My crown is sweating. That's how serious I am!",
 "hello4": "Welcome to the FINAL BOSS! You go first. I brought backup underwear.",
 "idle0": "Hello? Did you fall in the toilet? Splash twice if you need help!",
 "idle1": "Tick, tock! My pawns just graduated from college!",
 "idle2": "Any day now! My butt's starting to fuse with this throne!",
 "idle3": "Are you planning something sneaky? Wait. Why am I getting nervous?",
 "panic": "CHECK?! Guards! Somebody hide my royal butt!",
 "snatched": "HEY! That was my favorite piece! Give it back!",
 "revenge": "Check! Your king better start running!"
}
let idleTimer,idleIndex=0,lastChatter='',lastReaction=-10
function banter(file){
 silence()
 zaynFace.dataset.mood=['panic','snatched','crown','scared','idle3'].includes(file)?'panic':file==='hello0'?'sleepy':'smug'
 lastChatter=file
 voice.textContent=chatter[file]
 playTake(file,true)
}
function waitingForPlayer(){
 return (level===-1||level===-3)&&!playArea.hidden&&!document.hidden&&!modal.open&&!busy&&!dangerMove&&!done&&game.turn()===playerSide
}
function resetIdle(delay=15000){
 clearTimeout(idleTimer)
 if(!waitingForPlayer()||!comebacks.hidden)return
 idleTimer=setTimeout(()=>{
  if(!waitingForPlayer()||!comebacks.hidden)return
  if(!take)banter('idle'+idleIndex++%4)
  resetIdle(45000)
 },delay)
}
function welcomeZayn(){
 lastReaction=-10
 banter('hello'+difficulty)
 resetIdle()
}
function battleReaction(r){
 if(r.color===playerSide){
  clearTimeout(idleTimer)
  silence()
  zaynFace.dataset.mood='think'
  lastChatter=''
  voice.textContent=''
  return
 }
 resetIdle()
 zaynFace.dataset.mood="smug"
 const moves=game.history({verbose:true})
 if(moves.length===1&&playerSide==='b'){
  banter('idle3')
  return
 }
 const playerMove=moves[moves.length-2]
 if(moves.length-lastReaction<6)return
 const file=game.in_check()?'revenge':playerMove?.san.includes('+')?'panic':worth[playerMove?.captured]>=3?'snatched':''
 if(file){
  lastReaction=moves.length
  banter(file)
 }
}
window.addEventListener('visibilitychange',()=>{
 if(document.hidden&&(level===-1||level===-3)&&!playArea.hidden)silence()
 resetIdle()
})
window.addEventListener('keydown',()=>resetIdle())
window.addEventListener('pointerdown',()=>resetIdle())
