const missions=[
['Double trouble','Jump your knight in an L. Attack Zayn’s king AND queen at once. That’s a fork!','Kc1 Pa2 Pf2 Ph3 Ne3 Bd2 Rc2 kg7 qd6 pa6 ph6 ra8','e3f5'],
['Watch the rook!','Two knights can fork my king and queen. One landing square is guarded by my rook. Find the safe fork!','Kc1 Ne3 Nc7 kg7 qd6 rf4','c7e8'],
['Snack attack','Pawns walk forward but eat diagonally. Gobble up that bishop.','Ke1 Pd4 be5 kh8','d4e5'],
['Rook smash','Rooks slide straight across or up and down. Flatten the knight.','Ke1 Ra2 na7 kh8','a2a7'],
['Sneaky bishop','Slide diagonally on one color to steal my rook.','Ke1 Bc2 rh7 kg8 Pa2 ph6','c2h7'],
['Queen of chaos','Queens slide straight or diagonally. Grab the knight.','Ka1 Qb2 nf6 kh7','b2f6'],
['Royal snack','Kings step one square in any direction. Eat the unguarded pawn.','Ke3 pf4 kg8 pa7','e3f4'],
['Save your butt','Watch Zayn’s rook. When it lines up with your queen, dodge it. The king guards the rook!','Ka1 Qd3 rh8 kc8','d3e3'],
['Stuck like glue','Pin the knight. Slide your rook onto its column so moving the knight would expose my king.','Ka1 Rb3 nf6 kf8','b3f3'],
['Royal escape','Castle by moving your king two squares right. Both pieces must be unmoved, the path empty and the king safe before, during and after.','Ke1 Rh1 ka8 pa7','e1g1'],
['Suspiciously legal','My pawn just jumped from d7 to d5. Capture it on d6 with your pawn now or lose the chance. That’s en passant.','Ka1 Pe5 pd5 kh8','e5d6'],
['Glow up','Get your pawn to the last row and choose its new powers. This is promotion.','Ka1 Pc7 kh6','c7c8'],
['Royal flush!','Put your queen right in front of my king. Your king protects her. Check with no escape is checkmate.','Kf6 Qh6 kg8','h6g7']
]
const shapes={p:'M15 47Q14 40 24 33A12 12 0 1 1 40 33Q50 40 49 47Z',r:'M16 47L19 27L12 22V9H21V16H28V9H36V16H43V9H52V22L45 27L48 47Z',n:'M14 48Q16 39 30 32L14 36L9 29L22 15L21 6L31 11Q52 10 51 48Z',b:'M14 48L23 38Q5 23 32 6L39 12L31 23L43 16Q55 29 41 38L50 48Z',q:'M16 47L8 15L23 26L32 9L41 26L56 15L48 47Z',k:'M32 5V20M24 11H40M16 47Q-1 12 32 21Q65 12 48 47Z'}
function piece({type:t,color:c}){
let w=c=='w',ink='#201b35',eye=w?ink:'white'
return `<svg viewBox="0 0 64 64" fill="${w?'#fffdf6':'#514374'}" stroke="${ink}" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"><path d="${shapes[t]}"/><path d="M16 46H48Q55 47 55 55Q55 58 51 58H13Q8 58 9 54Q9 47 16 46Z"/><g fill="${eye}" stroke="none"><ellipse cx="${t=='n'?26:27}" cy="${t=='n'?22:t=='p'?25:33}" rx="2.2" ry="3.4"/>${t=='n'?'':'<ellipse cx="37" cy="'+(t=='p'?25:33)+'" rx="2.2" ry="3.4"/>'}</g></svg>`
}
let game,level,selected,done,timer,won=JSON.parse(localStorage.dadWins||'{}')
const names={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'}
const lines={
 p:['Future queen coming through!','Tiny legs. Huge plans.','Do I get a bathroom break?'],
 n:['PARKOUR!','That was the saddle. I swear.','I jump. You say “wheee!”'],
 b:['Sneak mode activated.','I only cut corners.','Silent but diagonal.'],
 r:['ME GO STRAIGHT.','Who parked a pawn here?','No steering wheel. No problem.'],
 q:['Must I do everything?','Move over, peasants.','I run this place. He wears the hat.'],
 k:['Protect my royal butt!','Is my crown on backwards?','Where’s my emergency underwear?']
}
const chatterIndex={}
function quip(key,options){
 const i=chatterIndex[key]||0
 chatterIndex[key]=i+1
 return options[i%options.length]
}
function cheer(){
 return quip('win',['Zayn just rage-snacked.','Royal butt kicked!','Zayn blames the chair.','That move deserves a tiny air horn.','Somebody check on the king.'])
}
function progressKey(i){return i===-3?'p'+puzzle.id:i===1?'rookTrap':i>1?i-1:i}
// Keep previously earned ranks and cosmetics at their original unlock costs.
if(localStorage.ZaynLegacyAura==null)localStorage.ZaynLegacyAura=totalAura()
const legacyAura=Number(localStorage.ZaynLegacyAura)
const unlockAt=(oldCost,newCost)=>legacyAura>=oldCost?oldCost:newCost
const gearCosts=[300,1200,2100,3450,4800,6900,9000,12000,15000]
gear.forEach((item,index)=>{item[0]=unlockAt(item[0],gearCosts[index])})
const titles=[[0,'Noobie','💩'],[unlockAt(100,600),'Rookie','😜'],[unlockAt(400,2100),'Skilled Bandit','🦝'],[unlockAt(800,4800),'Certified Pro','🏅'],[unlockAt(1300,9000),'Chaos Master','🌪️'],[unlockAt(2950,15000),'Aura King','👑']]
function totalAura(){return Object.values(won).reduce((a,b)=>a+b,0)}
function lifetimeAura(){return totalAura()-(won.penalties||0)}
const lessonReward=50,missCost=50,auraFloor=-150
const run=JSON.parse(localStorage.ZaynArenaRun||'{"streak":0,"attempts":{}}')
const hintCost=16,battleHints=new Set()
function hintKey(){return game.fen().split(' ').slice(0,4).join(' ')}
function updateHintCost(){
 if(!game)return
 const arenaPaid=level===-3&&!won[progressKey(level)]
 const charged=arenaPaid?run.attempts[puzzle.id]==='hint':level===-1&&battleHints.has(hintKey())
 const cost=(arenaPaid||level===-1)&&!charged?Math.min(hintCost,Math.max(0,totalAura()-auraFloor)):0
 hint.dataset.cost=cost?'−'+cost:''
 labelControl(hint,(cost?'Hint · −'+cost+' Aura':'Free hint')+(arenaPaid&&!charged?' · Reset streak and solve for +10':''))
}
function arenaReward(){
 const status=run.attempts[puzzle.id]
 if(status==='hint')return 10
 if(status==='miss')return 25
 return Math.min(150,75+25*run.streak)
}
function arenaAttempt(kind){
 if(level!==-3||won[progressKey(level)])return
 if(kind==='hint'&&run.attempts[puzzle.id]==='hint')return
 run.streak=0
 if(run.attempts[puzzle.id]!=='hint')run.attempts[puzzle.id]=kind
 localStorage.ZaynArenaRun=JSON.stringify(run)
 reward(kind==='miss'?-missCost:-hintCost)
}
function showRisk(){
 risk.textContent=''
 updateHintCost()
 if(level>=0){
  prize.textContent=won[progressKey(level)]?'👑 Cleared':'+'+lessonReward+' Aura'
  risk.textContent=done?'':'Free hints and retries'
  return
 }
 if(level!==-3)return
  const replay=!!won[progressKey(level)]
  prize.textContent=replay?'✓ Cleared':'+'+arenaReward()+' Aura'
  arenaRules.textContent=replay?(done?'':'Practice · No score changes'):'Miss −50 · '+(run.attempts[puzzle.id]==='hint'?'More hints free':'Hint −16 · Then solve +10')
  chapter.textContent=run.streak?'🔥 '+run.streak+' in a row':'ARENA · '+puzzle.rating

  const total=Math.floor(puzzle.line.length/2),solved=done?total:Math.floor(step/2)
  evalScore.textContent=solved+'/'+total
  evalFill.style.height=100*solved/total+'%'
  evalRail.title=solved+' of '+total+' moves solved'
  evalRail.setAttribute('aria-label',evalRail.title)
 }
let auraTimer
function arenaPulse(kind='',message=''){
 clearTimeout(auraTimer)
 arenaMeter.removeAttribute('data-effect')
 arenaFeedback.textContent=message||arenaMeter.dataset.target
 if(!kind)return
 void arenaMeter.offsetWidth
 arenaMeter.dataset.effect=kind
 auraTimer=setTimeout(()=>arenaPulse(),kind==='miss'?3200:kind==='win'?2300:1400)
}
function reward(points=0,win=false){
 const before=totalAura(),earnedBefore=lifetimeAura(),key=progressKey(level)
 const clean=level===-3&&!won[key]&&!run.attempts[puzzle.id]
 if(points<0)won.penalties=(won.penalties||0)+Math.max(points,auraFloor-before)
 if(points>0&&level===-1){
  won.boss=(won.boss||0)+points
 }else if(points>0&&!won[key]){
  won[key]=points
  if(level===-3){
   run.streak=clean?run.streak+1:0
   delete run.attempts[puzzle.id]
   localStorage.ZaynArenaRun=JSON.stringify(run)
  }
 }
 const bonuses=points>0&&(level!==-3||clean)?updateQuests(win):[]
 const total=totalAura(),gain=total-before
 const [threshold,title,icon]=titles.filter(([n])=>n<=Math.max(0,total)).pop()
 const upcoming=titles.find(([n])=>n>Math.max(0,total))
 updatePass(threshold,upcoming?.[0])
 currentRank.textContent=title+' '+icon
 rankList.innerHTML=titles.map(([n,name,emoji])=>
  '<div class="row rankRow" '+(n===threshold?'aria-current="step"':'')+'><span>'+name+' '+emoji+'</span><span>'+(n===threshold?'You · ':n<total?'✓ ':'')+n.toLocaleString('en-US')+' Aura</span></div>'
 ).join('')
 aura.textContent=total.toLocaleString('en-US')+' Aura'
 energy.style.width=(upcoming?100*Math.max(0,total-threshold)/(upcoming[0]-threshold):100)+'%'
 const completed=missions.filter((_,i)=>won[progressKey(i)]).length
 const solved=pool.reduce((n,p)=>n+Number(Boolean(won['p'+p.id])),0)
 const taught=Object.keys(JSON.parse(localStorage.rookBadges||'{}')).length
 campStat.textContent=taught?taught+' / 24 lessons done':completed?completed+' / '+missions.length+' puzzles done':'Start here'
 arenaStat.textContent=solved?solved+' solved':'Up to 150 Aura'
 battleStat.textContent=won.boss?'Crown stolen!':'5 difficulty levels'
 milestone.textContent=upcoming?(upcoming[0]-total).toLocaleString('en-US')+' Aura to '+upcoming[1]+' '+upcoming[2]:'Highest rank reached!'
 if(level===-3){
  arenaMeter.classList.toggle('debt',total<0)
  arenaTotal.textContent=icon+' '+aura.textContent
  arenaEnergy.style.width=energy.style.width
  arenaMeter.dataset.target=upcoming?(upcoming[0]-total).toLocaleString('en-US')+' to '+upcoming[2]:'Max rank 👑'
  arenaMeter.title=title+' · '+milestone.textContent
  if(points<0)arenaPulse('miss',gain?'−'+Math.abs(gain)+' Aura':'At −150')
  else if(gain)arenaPulse('win',(threshold>0&&before<threshold?'Rank up! '+icon:'+'+gain+' Aura!'))
  else arenaPulse(points?'good':'',points?'Solved again!':'')
 }
 prize.textContent=won[key]?'✓ Collected':'Finish +50 ⚡'
 showRisk()
 if(gain)localStorage.dadWins=JSON.stringify(won)
 if(points<0&&level===-1)msg.textContent+=gain?' −'+Math.abs(gain)+' Aura.':' Aura floor reached.'
 if(gain>0){
 const unlocked=gear.filter(([cost])=>earnedBefore<cost&&cost<=lifetimeAura()).map(item=>item[1])
 msg.textContent+=' +'+gain+' Aura!'
 if(level===-3)msg.textContent='Solved! +'+gain+' Aura'+(bonuses.length?' including tasks':'')
 else if(bonuses.length)msg.textContent+=' Tasks included: '+bonuses.join(' · ')+'.'
 if(level!==-3&&before<titles[1][0]&&total>=titles[1][0])msg.textContent+=' Noobie flushed! 🚽'
 if(level!==-3&&unlocked.length)msg.textContent+=' Unlocked: '+unlocked.join(', ')+'! Try it on in My profile.'
 burst.innerHTML='⚡ +'+gain+' AURA<span>'+(threshold>0&&before<threshold?'RANK UP · '+title+' '+icon:unlocked.length?'🎁 '+unlocked[0]+' unlocked!':bonuses.length?'Task complete!':'Big brain energy!')+'</span>'
 burst.className='';void burst.offsetWidth;burst.className='pop'
 }
}
// Keep the original progress keys even when the lesson order changes.
const practiceOrder=[3,4,5,2,6,7,9,10,11,0,1,8,12]
function firstUnfinished(){
 return practiceOrder.find(i=>!won[progressKey(i)])??-1
}
function locked(i,first=firstUnfinished()){
 return first!==-1 && practiceOrder.indexOf(i)>practiceOrder.indexOf(first)
}
let playerSide='w',undoFloor=0,pendingReply
const redoStack=[]
function start(i,side=localStorage.ZaynSide==='b'?'b':'w'){
 clearTimeout(idleTimer)
 clearRoast()
 silence()
if(i>=0&&(!missions[i]||locked(i)))return
battleHints.clear()
labelControl(undoButton,"Undo move")
labelControl(redoButton,"Redo move")
openingHeading.hidden=labNote.hidden=i!==-4
playArea.classList.toggle('openingLab',i===-4)
playerSide=i===-1||i===-4?side:'w'
redoStack.length=0
pendingReply=null
positionAnalysis.clear()
undoFloor=playerSide==='b'?1:0
if(board.parentElement.classList.contains('flipped')!==(playerSide==='b'))flipBoard()
round++;busy=false;hint.disabled=false;again.onclick=()=>start(i,playerSide);clearTimeout(timer);modal.close();level=i;returnToBoard();selected=null;done=false;game=new Chess()
let m=missions[i]
if(m){
game.clear();for(let [x,a,b] of m[2].split(' '))game.put({type:x.toLowerCase(),color:x==x.toUpperCase()?'w':'b'},a+b)
game.load(game.fen().split(' ')[0]+(i===7?' b ':' w ')+(i==9?'K':'-')+' '+(i==10?'d6':'-')+' 0 1')
}
chapter.textContent=m?'PRACTICE '+(practiceOrder.indexOf(i)+1)+' / '+missions.length:i==-1?bosses[difficulty].toUpperCase()+' · STOCKFISH':'REAL LIFE BOSS BATTLE'
titleText.textContent=m?m[0]:i==-1?'Beat King Zayn':'Pass & play'
goal.textContent=m?m[1]:i===-2?'Take turns on this device. White moves first. Zayn plays black. Checkmate the other king to win.':'Checkmate Zayn! He’ll pause for big blunders so you can take them back.'
msg.textContent='Tap a '+(m?names[game.get(m[3].slice(0,2)).type].toLowerCase():'white piece')+' to see where it can go.'
voice.textContent='';next.hidden=true;hint.hidden=false;labelControl(again,m?'Retry':'Restart')
reward();draw()
const arenaBoard=i===-3
playArea.classList.toggle('arenaBoard',arenaBoard)
const brief=document.querySelector('.brief')
arenaMeter.hidden=!arenaBoard
if(arenaBoard)voice.after(brief)
else risk.parentElement.before(brief)
evalRail.hidden=zaynFace.hidden=i!==-1&&i!==-4&&!arenaBoard
evalRail.querySelector('span').textContent=arenaBoard?'⚡':'♚'
evalRail.lastElementChild.textContent=arenaBoard?'★':'♔'
if(i===-1)evalFill.style.height='50%'
const controls=document.querySelector('.boardControls')
if(i===-1||i===-4||arenaBoard){
 controls.prepend(turn,msg)
 msg.textContent=''
}else{
 voice.before(turn)
 risk.after(msg)
}
if(i===-1){
 updateDifficulty()
 refreshEval()
 if(playerSide==='b'){
  hint.hidden=true
  lastReaction=-10
  lastChatter=''
  zaynFace.dataset.mood='think'
  voice.textContent='I get the first move! You’re Black. Watch this.'
  reply()
 }else welcomeZayn()
}
if(i===7){
 hint.hidden=true
 msg.textContent='Zayn’s turn. Watch the rook in the top right!'
 board.querySelector('[title^="h8"]').style.background='#ffaf51'
 timer=setTimeout(()=>{
  game.move('Rd8');draw();hint.hidden=false
  for(let rank=8;rank>=3;rank--)board.querySelector('[title^="d'+rank+'"]').style.background='#ffbc76'
  msg.textContent='My rook slid from h8 to d8. It can go straight down the orange squares and gobble your queen on d3!'
 },1500)
}
}
function labelControl(button,label){
 button.title=label
 button.setAttribute('aria-label',label)
}
function flipBoard(){
 const flipped=board.parentElement.classList.toggle('flipped')
 flipView.setAttribute('aria-pressed',String(flipped))
 if(dangerMove){
  board.querySelector('.attackLine')?.remove()
  drawAttack(dangerMove)
 }
}
function resetHistoryUI(){
 round++
 clearTimeout(idleTimer)
 silence()
 clearRoast()
 busy=false
 selected=null
 hint.disabled=false
 hint.hidden=false
 msg.textContent=voice.textContent=''
 lastChatter=''
 lastReaction=-10
 zaynFace.dataset.mood='smug'
}
function rewindTurn(){
 const moves=[]
 if(level===-1&&game.turn()===playerSide)moves.push(game.undo())
 moves.unshift(game.undo())
 redoStack.push({moves,reply:pendingReply})
 pendingReply=null
 resetHistoryUI()
 if(level===-1){refreshEval();resetIdle()}
 draw()
}
function undoMove(){
 if(level===-4)return labHistory(false)
 if(done||undoButton.hidden||undoButton.disabled)return
 if(dangerMove){resolveRoast(true);return}
 rewindTurn()
}
function redoMove(){
 if(level===-4)return labHistory(true)
 if(done||redoButton.hidden||redoButton.disabled)return
 const entry=redoStack.pop()
 resetHistoryUI()
 for(const move of entry.moves)game.move(move)
 if(level===-1){
  if(entry.reply){
   hint.hidden=true
   zaynFace.dataset.mood='think'
   resumeReply(entry.reply)
  }else{
   if(game.in_check())msg.textContent='Check! Save your king!'
   refreshEval()
   resetIdle()
  }
 }
 draw()
}
function draw(position=game){
 updateHintCost()
 undoButton.hidden=redoButton.hidden=level!==-1&&level!==-4&&level!==-2
 if(!undoButton.hidden){
  undoButton.disabled=done||game.history().length<=undoFloor
  redoButton.disabled=done||!redoStack.length||!!dangerMove
 }
board.innerHTML=''
const last=(level===-1||level===-4||level===-3)&&!dangerMove?position.history({verbose:true}).pop():null
let moves=selected?game.moves({square:selected,verbose:true}):[]
position.board().flat().forEach((p,i)=>{
let s='abcdefgh'[i%8]+(8-(i>>3)),d=document.createElement('div')
d.className=((i+(i>>3))%2?'dark ':'')+(s==selected?'selected':moves.some(m=>m.to==s)?'target':'')
if(last&&(s===last.from||s===last.to))d.classList.add('lastMove')
d.style.setProperty('--reverse',63-i)
d.innerHTML=(p?piece(p):'')+(i%8===0||i%8===7?'<small>'+s[1]+'</small>':'')+(i>=56||i<8?'<small class=file>'+s[0]+'</small>':'');d.title=s+(p?' '+names[p.type]:'');d.onclick=()=>tap(s)
d.tabIndex=0;d.setAttribute('role','button')
d.setAttribute('aria-label',s+(p?(p.color==='w'?' white ':' black ')+names[p.type]:' empty'))
d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(s);board.children[i]?.focus()}}
board.append(d)
})
turn.textContent=done?'★ Finished':level===-1||level===-4||level===-3?(game.turn()===playerSide?'Your turn':'Zayn’s turn'):game.turn()==='w'?'○ White to move':'● Black to move'
}
function help(){
 if(busy||done)return
 if(level===-4)return labHint()
 if(level===-1||level===-2)return matchHint()
 arenaAttempt('hint')
 highlight(level===-3?puzzle.line[step]:missions[level][3])
}
function submit(m){
 if(level===-4)return checkLab(m)
 const saved=redoStack.at(-1)
 if(saved&&code(saved.moves[0])===code(m))return redoMove()
 redoStack.length=0
 if(level===-3||level>=0&&code(m).slice(0,4)!==missions[level][3])assess(m)
 else play(m)
}
function tap(s){
if(level===7&&game.turn()==='b')return
if(busy||done||level===-1&&game.turn()!==playerSide)return
let p=game.get(s)
if(p&&p.color==game.turn()){
selected=s
if(level===-1||level===-4||level===-3)closeChat()
else voice.textContent=quip(p.type,lines[p.type])
draw()
msg.textContent=game.moves({square:s}).length?(level===-1||level===-4||level===-3?'':'Tap a dot or a circled enemy.'):'No safe moves here. Try another piece.';return}
if(!selected){msg.textContent='Choose one of your own pieces first.';return}
let move=game.moves({square:selected,verbose:true}).find(m=>m.to==s)
if(!move){arenaAttempt('miss');msg.textContent=game.in_check()?'Your king is under attack! Block, capture or escape.':'That move is blocked, breaks the movement rule or leaves your king in danger. Try a marked square.';return}
if(level===1&&selected+s==='e3f5'){
 game.move(move);selected=null;done=true;hint.hidden=true;draw()
 turn.textContent='Check!';msg.textContent='You forked them! Can Zayn take your knight?'
 timer=setTimeout(()=>{
   game.move({from:'f4',to:'f5'});draw()
   turn.textContent='Trap sprung!';voice.textContent='Knight: I landed on my butt!'
   msg.textContent='The rook moved up from f4 to take your knight on f5. Hit Retry and try the other knight.'
   for(let square of ['f4','f5'])board.querySelector('[title^="'+square+'"]').style.background='#ffaf51'
 },1100)
 return
}

if(move.promotion){modal.innerHTML='<h2>Pick a promotion!</h2>';for(let t of 'qrbn'){let b=document.createElement('button');b.textContent=names[t];b.onclick=()=>{modal.close();submit({...move,promotion:t})};modal.append(b)}modal.showModal();return}
submit(move)
}
function pick(easy,position){
let a=position.moves({verbose:true}),v={p:1,n:3,b:3,r:5,q:9}
return easy&&Math.random()<.62?a[Math.floor(Math.random()*a.length)]:a.sort((x,y)=>value(y)-value(x))[0]
function value(m){return (v[m.captured]||0)+(m.san.includes('#')?100:m.san.includes('+')?1:0)}
}
function play(m){
const before=game.fen();let r=game.move(m);selected=null
if(level===-1){
 if(r.color!==playerSide)pendingReply=null
 refreshEval()
}
if(level>=0){done=true;msg.textContent=game.in_checkmate()?'Checkmate! Zayn has no escape. ':level===7?'Safe! Your queen dodged the rook. ':level===1?'Safe fork! The rook can’t reach e8. When the king moves, grab the queen. ':'Mission crushed!';voice.textContent=victoryLine();reward(lessonReward)}
else if(game.game_over()){
if(level===-1){clearTimeout(idleTimer);silence();lastChatter=""}
done=true;let win=game.in_checkmate()&&game.turn()!==playerSide
msg.textContent=game.in_checkmate()?'Checkmate! No escape. '+(win?'White':'Black')+' wins.':game.in_stalemate()?'Stalemate! No legal moves, but no check. It’s a draw.':'Game drawn!'
if(level===-1&&game.in_checkmate())msg.textContent=win?'Checkmate! You win!':'Checkmate! Zayn wins.'
if(level===-1)voice.textContent=win?victoryLine(true):game.in_checkmate()?'Zayn is doing his awful victory dance.':'One crown. Two sweaty heads.'
if(level===-1)zaynFace.dataset.mood=win?'panic':'smug'
if(level===-1)recordBattle(win?'Wins':game.in_checkmate()?'Losses':'Draws')
const battlePoints=win?(won.boss?75:400):game.in_checkmate()?-missCost:0
reward(level===-2?50:battlePoints,win)
if(win&&level==-1){localStorage.dadChallenge='yes';labelControl(next,'Challenge Zayn')}
}else{
msg.textContent=level===-1?(game.in_check()&&r.color!==playerSide?'Check! Save your king!':''):names[r.piece]+' moved from '+r.from+' to '+r.to+'. '+(game.in_check()?'Check! Your king is attacked. Get it safe.':'')
if(level===-1)battleReaction(r)

if(level===-1&&game.turn()!==playerSide)reply(before,r)
}
hint.hidden=done||level===-1&&game.turn()!==playerSide;next.hidden=!done||level==-2||level==-1&&!localStorage.dadChallenge
if(level>=0)labelControl(next,level==missions.length-1?'Battle Zayn':'Next')
draw()
}
function advance(){
if(level===-3)return arena()
if(level===missions.length-1)return chooseBoss()
if(level==-1){modal.innerHTML='<h2>Official challenge for Zayn</h2><p>Your brother challenges you to chess. No excuses. No conveniently timed bathroom breaks. Prepare yourself!</p><button onclick="start(-2)">Pass & play</button><button onclick="modal.close()">Play offline</button>';modal.showModal()}
else start(practiceOrder[practiceOrder.indexOf(level)+1])
}
function menu(){
 modal.close()
 location.hash=level>=0&&!playArea.hidden?'camp-7':'camp-'+Math.max(0,course.findIndex(c=>c[1].includes(lessonsInCamp[Number(localStorage.rookPage)])))
}
function home(){
 clearTimeout(idleTimer)
 if(level===-1||level===-4||level===-3){round++;clearTimeout(timer);clearRoast()}
 if(typeof silence==='function')silence()
 profileLink.hidden=false
 arenaMeter.hidden=true
 playArea.hidden=modeBar.hidden=true
 homeScreen.hidden=false
 learnCTA.textContent=localStorage.rookPage!=null?'Continue training':'Start learning'
}
function returnToBoard(){
 if(!accountPage.hidden||!campPage.hidden){campPage.hidden=accountPage.hidden=true;history.replaceState(null,"",location.pathname+location.search)}
 profileLink.hidden=true
 playArea.hidden=modeBar.hidden=false
 homeScreen.hidden=true
 const arenaMode=level===-3
 modeName.hidden=level===-1
 levelSwitch.hidden=level!==-1
 modeName.textContent=level>=0?'← Practice puzzles':arenaMode?'New puzzle ↻':'Battle Zayn'
 modeName.onclick=level>=0?menu:arenaMode?arena:chooseBoss
}
level=-1
reward()
home()
