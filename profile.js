const avatars={n:'#a88aff',p:'#72dcb7',r:'#ff9b72',b:'#75ceff',q:'#ff99cb',k:'#ffd253'}
let player=JSON.parse(localStorage.ZaynProfile||'null')||{name:'Player 1',icon:'n'}
function cleanName(name){
 const letters=name.normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}]/gu,'')
 if(!/[\p{L}\p{N}]/u.test(letters))return false
 const substitutions={'0':'o','1':'i','!':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t','8':'b'}
 const normalized=letters.replace(/[01!34@5$78]/g,c=>substitutions[c])
 const word=/^(ass|arse|dick|cock|cum|piss|crap|damn|hell|sex|tits|fag|wtf|stfu|bitchass|fck|fuk|sht|btch)$/
 // Match short words separately so names like Cassie and Knight still work.
 for(const text of [letters,normalized]){
  if(text.split(/[^a-z]+/).some(part=>word.test(part)))return false
  const joined=text.replace(/[^a-z]/g,'')
  if(word.test(joined)||/ass(hole|hat|wipe)|badass|dumbass|jackass|dickhead|pisshead/.test(joined))return false
  const plain=joined.replace(/(.)\1+/g,'$1').replace(/scunthorpe/g,'')
  if(/f[uv]c?[kq]|phuc?k|shit|bitch|cunt|ashole|arsehole|bastard|nig[ae]|fagot|pusy|whore|slut|wank|douchebag|twat|porn|dickweed|cocksuck|cockhead/.test(plain))return false
 }
 return !/f[*#_-]+ck|sh[*#_-]+t|b[*#_-]+tch|d[*#_-]+ck|c[*#_-]+nt/.test(letters)
}
if(!cleanName(player.name))player.name='Player 1'
const record=JSON.parse(localStorage.ZaynRecord||'null')||{Wins:0,Draws:0,Losses:0}
function recordBattle(result){
 record[result]++
 localStorage.ZaynRecord=JSON.stringify(record)
 if(!accountPage.hidden)renderProgress()
}
function showAvatar(el,type){
 decorate(el,type,el===profileLink||el===portraitPreview?outfit():[])
}
for(const type of Object.keys(avatars)){
 const choice=document.createElement('label')
 choice.innerHTML='<input type="radio" name="portrait" value="'+type+'" aria-label="'+names[type]+'"><span class=avatar></span>'
 choice.title=names[type]
 showAvatar(choice.querySelector('span'),type)
 avatarChoices.append(choice)
}
function renderProgress(){
 const cleared=missions.filter((_,i)=>won[progressKey(i)]).length
 const puzzles=pool.filter(p=>won['p'+p.id]).length
 const rows=[
  ['Current Aura',aura.textContent],
  ['Lifetime Aura',lifetimeAura().toLocaleString('en-US')+' earned'],
  ['Arena streak',run.streak+' in a row'],
  ['Rook Bot lessons',Object.keys(badges).length+' / 24',Object.keys(badges).length,24],
  ['Practice puzzles',cleared+' / '+missions.length+' puzzles',cleared,missions.length],
  ['Aura Arena',puzzles.toLocaleString()+' puzzles solved'],
  ['Battle Zayn',won.boss?'Crown stolen 👑':(won[-1]||record.Draws||record.Losses)?'Battle played':'Ready to play'],
  ['Pass & play',localStorage.dadChallenge?'Unlocked':'Beat Zayn to unlock']
 ]
 progressRows.innerHTML=rows.map(([title,value,num,max])=>'<div class=statRow><div class=row><span>'+title+'</span><span>'+value+'</span></div>'+(max?'<progress aria-label="Lessons cleared" value="'+num+'" max="'+max+'"></progress>':'')+'</div>').join('')
 battleRecord.innerHTML=Object.entries(record).map(([name,count])=>'<div><b>'+count+'</b>'+name+'</div>').join('')
}
function renderAccount(){
 if(location.hash==="#sleepy"){previewSleepy();return}
 if(location.hash==="#rook-duel"){showCamp(4,16);return}
 const chapter=location.hash.match(/^#camp-([0-7])$/)
 campPage.hidden=!chapter
 if(chapter){showCamp(Number(chapter[1]));return}
 const open=location.hash==='#profile'
 accountPage.hidden=!open
 if(!open){
  home()
  return
 }
 homeScreen.hidden=playArea.hidden=modeBar.hidden=profileLink.hidden=true
 playerName.setCustomValidity('')
 playerName.value=player.name
 profileForm.elements.portrait.value=player.icon
 showAvatar(portraitPreview,player.icon)
 saveNotice.textContent=''
 renderProgress()
 renderInventory()
 window.scrollTo(0,0)
}
profileForm.oninput=e=>{
 playerName.setCustomValidity('')
 if(e.target.name==='portrait')renderInventory()
 saveNotice.textContent=''
 showAvatar(portraitPreview,profileForm.elements.portrait.value)
}
profileForm.onsubmit=e=>{
 e.preventDefault()
 const name=playerName.value.trim()
 if(!cleanName(name)){
  playerName.setCustomValidity('Pick a friendly name with letters or numbers. No swear words!')
  playerName.reportValidity()
  return
 }
 player={name,icon:profileForm.elements.portrait.value}
 localStorage.ZaynProfile=JSON.stringify(player)
 playerName.value=name
 showAvatar(profileLink,player.icon);profileLink.title=player.name+" · My profile"
 saveNotice.textContent='Saved ✓ Looking sneaky!'
}
showAvatar(profileLink,player.icon);profileLink.title=player.name+" · My profile"
window.addEventListener('hashchange',renderAccount)
if(location.hash)renderAccount()
