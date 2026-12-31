const badges=JSON.parse(localStorage.rookBadges||'{}')
const lessonsInCamp=course.flatMap(([title,items])=>items)
let drill,lessonIndex,part,position,origin,mark=[],lastSquares=[],pending,botDelay,botBusy=false
const campLines={
 "0a": "You play White. Find your king. Tap the guy with the cross.",
 "0b": "You found him? Lucky guess. Now tap the black king.",
 "0c": "White goes first. Tap the pawn in front of your king. Now tap the gold square, two steps ahead.",
 "0d": "Hold up. You paying attention? Tap the black pawn that just moved.",
 "0z": "Okay, nice. We take turns. Trap my king in check and you win. Good luck with that.",
 "1a": "Light square on your right! Tap the rook in the bottom right corner.",
 "1b": "One square left. Tap the knight.",
 "1c": "Find the bishop hiding beside your king.",
 "1d": "Queen on her own color! Tap the white queen on a light square.",
 "1e": "Eight tiny soldiers in front! Tap any white pawn.",
 "1z": "Your whole army's ready? Mine's still in the bathroom!",
 "2a": "Every square has an address. Find D along the bottom. Go up to row four. Tap D4.",
 "2b": "Tap the rook on E4. Move it up one to E5.",
 "2c": "No arrows this time. Tap B7.",
 "2z": "Letter first, number second. Who taught you that? Oh. Me.",
 "3a": "Rooks slide straight, up, down or sideways. Move yours up to D7.",
 "3b": "Bonus turn! Slide two squares left.",
 "3z": "Straight across the board?! Somebody give that castle brakes!",
 "4a": "Rooks can't jump! Tap the teammate blocking yours from going up.",
 "4b": "To capture, land on my piece. Slide right and take my knight.",
 "4z": "My horse! The rook stops where it captures.",
 "5a": "Diagonal means corner to corner. Tap one square up and right from your bishop.",
 "5b": "Bishops slide diagonally. Follow the dark squares and take my rook.",
 "5z": "A bishop always stays on its starting color. Sneaky little guy.",
 "6a": "The queen can slide like a rook! Move her straight up to D7.",
 "6b": "Rewind! She slides like a bishop too. Take my knight diagonally.",
 "6z": "Straight AND diagonal? Who gave her both powers?!",
 "7a": "Knights jump in an L! Two squares right, one up. Tap your knight, then its landing square.",
 "7b": "Rewind. Jump two left and one up.",
 "7z": "He jumped the whole crowd?! Knights capture where they land.",
 "8a": "First move! A pawn can go two if both squares are empty. Move yours two steps up.",
 "8b": "Mine went down one. Yours has moved before. Go one step up.",
 "8z": "One step from now on. No reverse gear!",
 "9a": "Pawns can't capture straight ahead. Tap the piece blocking yours.",
 "9b": "They capture one step diagonally forward. Take the piece you can eat.",
 "9z": "Straight to walk. Diagonal to CHOMP!",
 "10a": "Kings move one square in any direction. They can't stand next to each other. Tap the square between them.",
 "10b": "Danger! Your king can only land somewhere safe. Take the unguarded pawn.",
 "10z": "Safe! Always check who attacks the landing square.",
 "11a": "My rook just landed on D8. Look straight down. Tap the white piece in danger.",
 "11b": "Who guards my rook? Tap the piece that could take your queen back.",
 "11c": "Save your queen! Dodge one square right.",
 "11z": "I had her! How'd you spot that attack?!",
 "12a": "A defender can take back. Tap the white piece guarding your pawn.",
 "12b": "I took your pawn! Go on, take my rook back.",
 "12z": "Wait. A whole rook for one pawn?! I want a refund!",
 "13a": "Trade values! These are chess points. Tap the pawn. Worth about one.",
 "13b": "Knight and bishop, about three each. Tap either one.",
 "13c": "Rook, about five. Tap it!",
 "13d": "Queen, about nine. Tap her. Wanna trade for my rook?",
 "13z": "Keep your queen. The king's priceless. Checkmate beats any score!",
 "14a": "Attacking the king is check. If your rook moved sideways, who'd give check? Tap the enemy.",
 "14b": "Never leave your king in check! Slide your rook up to take the threat.",
 "14z": "Your king's safe! The royal underpants are dry!",
 "15a": "CHECK! Fix it now! Move your king one step left.",
 "15b": "Rewind! Capture the attacker with your bishop.",
 "15c": "Again! Block the attack with your rook.",
 "15z": "Move, capture, block. You found all THREE escapes?!",
 "17a": "One piece left. Tap my king. Is he in check?",
 "17b": "No check! Tap the square just left of my king. Your queen guards it.",
 "17c": "Tap the square below him. Your queen guards it diagonally.",
 "17d": "Last chance! Tap diagonally down and left from my king.",
 "17z": "No legal move, but no check! Stalemate! It's a draw! I'm ALIVE!",
 "18a": "Last row means promotion. Move your pawn up one square.",
 "18z": "New job already?! You can even get a second queen!",
 "19a": "Castling moves your king and rook together. Neither has moved. The path's clear. Tap the rook.",
 "19b": "Your king can't start in check, cross danger or land in danger. Tap the square he crosses, one step right.",
 "19c": "All clear! Castle by moving your king two squares toward the rook.",
 "19z": "Two pieces in one turn? Fancy pants!",
 "20a": "My pawn's about to go two steps. Tap it and watch.",
 "20b": "It passed a square you attack! Capture as if it stopped on D6. Move your pawn there now!",
 "20z": "En passant! Only right after a pawn moves two steps beside yours. Wait a turn and it's gone!",
 "21a": "A fork attacks two pieces at once. Jump your knight to F5.",
 "21b": "My king AND my queen?! Tap the one I have to save!",
 "21c": "My king ran away. Go ahead. Take my queen.",
 "21z": "My QUEEN! Wipe that grin off your face, horse!",
 "22a": "Line up your rook with my knight and king. Slide to F3.",
 "22b": "Tap the piece that can't jump away without exposing my king.",
 "22z": "My knight's pinned to my king. Terrible time for an itchy butt.",
 "23a": "Real opening! Control the middle. Move your king's pawn two squares.",
 "23b": "I copied you! Bring out your right knight to attack my middle pawn.",
 "23c": "I defended it! Bring your bishop to C4 to help in the middle.",
 "23d": "Path's clear! Castle on the right to protect your king.",
 "23z": "You're ready! Go play your brother! Wait. Did I just teach you how to beat him?",
 "24a": "Psst! Look for the glowing square.",
 "24b": "Almost! Check the clue. Try again.",
 "24c": "That's a legal move! Try the challenge move this time.",
 "24z": "Pick your new piece! Queen, rook, bishop or knight?",
 "25a": "You solved it already?! I was still thinking!",
 "25b": "What?! Somebody check that board for magnets!",
 "25c": "There goes my brilliant plan! I spent six whole seconds on that!",
 "25d": "Fine! Take your victory. I'm telling my teddy bear!",
 "25z": "Another one?! You're on fire! Somebody get a hose!"
}

let currentCue
let winCue=0
function victoryLine(battle=false){
 const file=battle?'25d':['25a','25b','25c','25z'][winCue++%4]
 silence()
 if(typeof Audio!=='undefined')playTake(file,true)
 return campLines[file]
}

const duelTakes=[
 ['boast','My king’s got a million ways out. Tap your white king. He’s guarding G7.'],
 ['dare','Wait. Why are you looking at my king? Move your queen right under him. I dare ya.'],
 ['meltdown','Check? I can go here! No. Here? NOOO! Checkmate?! I just lost to DOOKIE?! Please don’t tell my mom.']
]
let take
function playTake(file,battle=false){
 const audio=new Audio('voice/'+file+'.wav')
 take=audio
 if(battle&&(level===-1||level===-3))animateSpeech(audio)
 audio.onplaying=()=>{if(take===audio&&!battle){botFace.classList.add('talking');voiceStatus.textContent=''}}
 audio.ontimeupdate=()=>{
  if(!battle&&take===audio&&file==='meltdown')botFace.dataset.mood=audio.currentTime>9.7?'sulk':audio.currentTime>4?'panic':'dare'
 }
 audio.onended=()=>{if(take===audio){if(!battle)botFace.classList.remove('talking');take=null}}
 audio.play().catch(e=>{
  if(take!==audio)return
  take=null
  if(!battle)voiceStatus.textContent=e.name==='NotAllowedError'?'Tap Replay to hear Rook Bot.':'Audio unavailable. Follow the captions.'
 })
}
function silence(){
 stopSpeech()
 if(take){take.pause();take=null}

 document.getElementById('botFace')?.classList.remove('talking')
}
function stopCoach(){
 clearTimeout(botDelay)
 silence()
}
function narrate(file){
 silence()
 if(typeof Audio!=='undefined')playTake(file)
}
function boardFor(lesson){
 const board=new Chess(),layout=lesson[1]
 if(layout==='start')return board
 board.clear()
 for(const [t,file,row] of layout.split(' ')){
  board.put({type:t.toLowerCase(),color:t===t.toUpperCase()?'w':'b'},file+row)
 }
 const black=lesson[2][0][3]?.black||layout==='Kf7 Qg6 kh8'
 board.load(board.fen().split(' ')[0]+(black?' b ':' w ')+(layout==='Ke1 Rh1 ka8'?'K':'-')+' - 0 1')
 return board
}
function lessonBoard(){
 const squares=[]
 for(let i=0;i<64;i++){
  const x=i%8,y=i>>3,s='abcdefgh'[x]+(8-y),p=position.get(s)
  const style=[(x+y)%2?'mint':'',lastSquares.includes(s)?'recent':'',origin===s?'gold':'',mark.includes(s)?'spot':''].join(' ')
  const label=s.toUpperCase()+(p?(p.color==='w'?' white ':' black ')+names[p.type]:' empty')
  squares.push('<button class="'+style+'" aria-label="'+label+'" data-square="'+s+'">'+(p?piece(p):'')+'</button>')
 }
 coachBoard.innerHTML=squares.join('')
}
function task(){return drill[2][part]}
function botMessage(){
 const duel=lessonIndex===16?duelTakes[part]:null
 currentCue=duel?duel[0]:pending?'24z':lessonIndex+(task()?'abcde'[part]:'z')
 botFace.dataset.mood=duel?duel[0]:!task()?'sulk':part?'dare':'boast'
 if(!task())botTip.textContent=drill[3]
 botPrompt.textContent=duel?duel[1]:campLines[currentCue]
 narrate(currentCue)
}
function beginPart(){
 botBusy=false;origin='';mark=[];pending=null
 botTip.textContent=''
 const step=task()
 if(!step){
  badges[lessonIndex]=true
  updateLessonNav()
  localStorage.rookBadges=JSON.stringify(badges)
  campStat.textContent=Object.keys(badges).length+' / 24 lessons done'
  botStep.textContent='★ LESSON COMPLETE'
  lessonNext.hidden=false;clueButton.hidden=true
  lessonNext.textContent=lessonIndex===23?'Practice puzzles →':'Next lesson →'
  lessonNext.onclick=()=>goLesson(lessonIndex+1)
  lessonBoard()
  botMessage()
  return
 }
 if(step[3]?.reset){position=boardFor(drill);lastSquares=[]}
 mark=step[3]?.glow?[step[3].glow]:[]
 botStep.textContent='LESSON '+(lessonIndex+1)+' / 24   ·   STEP '+(part+1)+' / '+drill[2].length
 lessonBoard()
 botMessage()
}
function giveClue(){
 if(botBusy||pending||!task())return
 const [answer,,clue]=task()
 mark=[answer.slice(origin?2:0,origin?4:2)]
 const tip=answer.length===4&&!answer.includes(' ')&&!origin?'First tap '+answer.slice(0,2).toUpperCase()+'. Then follow my clue.':clue
 botTip.textContent=tip
 lessonBoard();narrate('24a')
}
function correction(text){
 botTip.textContent=text
 narrate(text.startsWith('That’s legal')?'24c':'24b')
}
function finishAction(move){
 const options=task()[3]||{}
 if(move){
  const result=position.move(decode(move))
  if(!result)throw Error('Invalid lesson move '+move)
  lastSquares=[result.from,result.to]
 }else lastSquares=[origin]
 origin='';mark=[];pending=null;promotionTray.hidden=true
 lessonBoard()
 part++
 if(options.reply){
  botBusy=true;silence()
  botPrompt.textContent='Watch Zayn’s move…';botTip.textContent=''
  botDelay=setTimeout(()=>{
   const r=position.move(decode(options.reply))
   lastSquares=[r.from,r.to]
   beginPart()
  },850)
 }else{
  // Isolated movement drills give the learner a second turn with the same piece.
  if(move&&task()&&!task()[3]?.reply&&!task()[3]?.reset&&task()[0].length===4)
   position.load(position.fen().split(' ')[0]+' w - - 0 1')
  beginPart()
 }
}
function lessonTap(s){
 if(botBusy||pending||!task())return
 const [answer,,clue,options]=task()
 if(answer.includes(' ')||answer.length===2){
  if(!answer.split(' ').includes(s)){correction('Look again. '+clue);return}
  origin=s;finishAction();return
 }
 if(!origin){
  if(s!==answer.slice(0,2)){
   const from=answer.slice(0,2),target=position.get(from)
   correction('Start with the '+(target.color==='w'?'white ':'black ')+names[target.type].toLowerCase()+' on '+from.toUpperCase()+'.')
   return
  }
  origin=s;mark=options?.glow?[options.glow]:[]
  botTip.textContent='Now tap the landing square.'
  lessonBoard();return
 }
 if(s===origin){origin='';mark=[];botTip.textContent='';lessonBoard();return}
 if(origin+s!==answer){
  const legal=position.moves({square:origin,verbose:true}).some(m=>m.to===s)
  correction((legal?'That’s legal. For this drill, try this. ':'Try another square. ')+clue)
  return
 }
 if(options?.promote){
  pending=answer
  promotionTray.hidden=false
  botMessage()
  return
 }
 finishAction(answer)
}
function goLesson(n){
 if(n===24){location.hash='camp-7';return}
 const index=course.findIndex(c=>c[1].includes(lessonsInCamp[n]))
 if(location.hash==='#camp-'+index)launchLesson(n)
 else{localStorage.rookPage=n;location.hash='camp-'+index}
}
function launchLesson(n){
 stopCoach()
 lessonIndex=n;drill=lessonsInCamp[n];part=0;lastSquares=[]
 localStorage.rookPage=n
 position=boardFor(drill)
 campContent.innerHTML=`<div class="robotLesson">
 <section class="botPanel">
 <div class="row"><span class="botID"><svg id=botFace viewBox="0 0 64 60" aria-hidden=true stroke="#211c38" stroke-width="3.5"><path d="M32 15V6"/><circle cx="32" cy="6" r="4" fill="#ffdd45"/><rect x="2" y="26" width="60" height="15" rx="5" fill="#af98ff"/><rect x="7" y="14" width="50" height="41" rx="12" fill="#80e3d0"/><rect x="13" y="21" width="38" height="23" rx="9" fill="#30294d"/><path d="M23 29v6M41 29v6" stroke="#fff599" stroke-width="5" stroke-linecap="round"/><path class=botMouth d="M26 49h12" stroke-linecap="round"/><g class=botPanic><ellipse cx="32" cy="49" rx="7" ry="5" fill="#271636"/><path d="M51 22Q62 35 52 35Q46 35 51 22" fill="#62dbff" stroke-width="1.5"/></g><path class=botSmirk d="M24 48q10 7 17-3" fill="none"/><path class=botFrown d="M24 52q8-9 16 0" fill="none"/></svg>Rook Bot</span>
</div>
 <label id=botStep></label><h2>${drill[0]}</h2>
 <p id=botPrompt aria-live=polite></p><p id=botTip aria-live=polite></p>
 <div id=promotionTray hidden>${['q','r','b','n'].map(type=>'<button aria-label="'+names[type]+'" onclick="finishAction(pending+\''+type+'\')">'+piece({type,color:'w'})+'</button>').join('')}</div>
 <div class=botControls><button onclick="if(!botBusy)narrate(currentCue)">↻ Replay</button><button id=clueButton onclick="giveClue()">💡 Hint</button><button id=lessonNext class=yellow hidden></button></div>
 <p id=voiceStatus role=status></p></section>
 <div class=boardFrame><div id=coachBoard></div><div class=letters>${[...'ABCDEFGH'].map(l=>'<span>'+l+'</span>').join('')}</div><div class=numbers>${[...'87654321'].map(l=>'<span>'+l+'</span>').join('')}</div></div></div>
 <div id=lessonNav></div>`
 coachBoard.onclick=e=>{
  const cell=e.target.closest('[data-square]')
  if(!cell)return
  const square=cell.dataset.square
  lessonTap(square)
  if(e.detail===0)coachBoard.querySelector('[data-square="'+square+'"]')?.focus()
 }
 updateLessonNav()
 beginPart()
}
function updateLessonNav(){
 const group=course.find(c=>c[1].includes(drill))[1]
 lessonNav.innerHTML=group.map(row=>{
  const n=lessonsInCamp.indexOf(row)
  return '<button '+(n===lessonIndex?'class=yellow':'')+' onclick="goLesson('+n+')">'+(badges[n]?'✓ ':'')+row[0]+'</button>'
 }).join('')
}
function showCamp(index,preview){
 stopCoach()
 const practice=index===course.length
 homeScreen.hidden=playArea.hidden=accountPage.hidden=modeBar.hidden=true
 profileLink.hidden=false
 campPage.hidden=false
 campLinks.innerHTML=[...course.map(c=>c[0]),'Practice puzzles'].map((name,i)=>
  '<a href="#camp-'+i+'" '+(i===index?'aria-current="page"':'')+'>'+(i===course.length?'★ ':i+1+'. ')+name+'</a>').join('')
 if(practice){
  const first=firstUnfinished()
  campContent.innerHTML='<section><h2>Practice puzzles</h2><p>Clear each puzzle to open the next. Earn 50 Aura the first time you solve it. Hints and retries are free.</p>'+practiceOrder.map((i,n)=>{
   const disabled=locked(i,first)
   return '<button class="campPuzzle '+(i===first?'yellow':'')+'" '+(disabled?'disabled':'onclick="start('+i+')"')+'><span>'+(n+1)+'. '+missions[i][0]+'</span><span>'+(disabled?'🔒':won[progressKey(i)]?'👑':'+50 ⚡')+'</span></button>'
  }).join('')+'</section>'
 }else{
  const saved=Number(localStorage.rookPage)
  const group=course[index][1]
  launchLesson(preview??(group.includes(lessonsInCamp[saved])?saved:lessonsInCamp.indexOf(group[0])))
 }
 campLinks.querySelector('[aria-current]')?.scrollIntoView?.({block:'nearest',inline:'nearest'})
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',stopCoach)
window.addEventListener('pagehide',stopCoach)
