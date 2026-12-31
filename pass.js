// Accessory ownership follows lifetime Aura. One item per slot can be worn.
const gear=[
 [100,'Star shades','Eyes','<path fill="#221c40" d="M14 27H50L46 39H36L32 33L28 39H18Z"/><path stroke="#5efaff" d="M20 34l4-4m14 4 4-4"/>'],
 [250,'Lightning ring','Frame','<circle cx="32" cy="32" r="29" fill="none" stroke="#60faff" stroke-width="4"/><path fill="#ffe445" d="M7 18 0 36H6L4 48 16 29H9L14 18ZM57 18 50 36H56L54 48 66 29H59L64 18Z"/>'],
 [400,'Ninja band','Head','<path fill="#ff4859" d="M43 15 62 6 55 16 64 21 44 23ZM9 15Q32 10 54 15V24Q32 20 9 24Z"/><path fill="#ffdf52" d="m32 12 6 6-6 6-6-6Z"/>'],
 [650,'Laser visor','Eyes','<rect x="12" y="25" width="40" height="14" rx="6" fill="#542583"/><path stroke="#ff62c9" stroke-width="5" d="M17 32H47"/><path stroke="white" d="M19 32H45"/>'],
 [800,'Devil horns','Head','<path fill="#ff445b" d="M24 19Q6 22 8 3Q13 12 24 11ZM40 19Q58 22 56 3Q51 12 40 11Z"/>'],
 [1050,'Fireball','Frame','<circle cx="32" cy="32" r="29" fill="none" stroke="#ff632b" stroke-width="5"/><path fill="#ffb32e" d="M1 32 12 44 10 35 25 52 27 43 35 54 47 40 46 49 62 32Q60 62 32 63Q6 62 1 32Z"/>'],
 [1300,'Pirate patch','Eyes','<path d="M8 20 53 41" stroke-width="4"/><path fill="#231e33" d="M31 25H50V34Q40 48 31 34Z"/><path stroke="white" d="m37 29 6 6m0-6-6 6"/>'],
 [2000,'Galaxy ring','Frame','<circle cx="32" cy="32" r="29" fill="none" stroke="#924aff" stroke-width="5"/><path fill="#ffec78" d="M11 5 14 12 21 15 14 18 11 25 8 18 1 15 8 12ZM53 35 56 42 63 45 56 48 53 55 50 48 43 45 50 42Z"/>'],
 [2950,'Crown of Aura','Head','<path fill="#ffce33" d="M13 22 8 5 23 13 32 1 41 13 56 5 51 22Z"/><path fill="#68faff" d="m32 8 5 7-5 5-5-5Z"/>']
]
const equipment=JSON.parse(localStorage.ZaynGear||'{}')
function decorate(el,type,items){
 el.style.backgroundColor=avatars[type]
 el.innerHTML=piece({type,color:'w'})+items.map(item=>'<svg class="wear '+item[2]+'" viewBox="0 0 64 64" aria-hidden="true" stroke="#241935" stroke-width="1.6" stroke-linejoin="round">'+item[3]+'</svg>').join('')
}
function outfit(){
 return gear.filter(([cost,,slot])=>equipment[slot]===cost&&cost<=lifetimeAura())
}
function renderGear(container,closet){
 container.innerHTML=''
 const total=lifetimeAura()
 for(const item of gear){
  const [cost,name,slot]=item,owned=total>=cost,worn=equipment[slot]===cost
  if(closet&&!owned)continue
  const tile=document.createElement(closet?'button':'div')
  tile.className='item'+(owned?' owned':'')+(worn?' worn':'')
  tile.innerHTML='<span class=avatar></span><span>'+name+'</span><span>'+(closet?(worn?'✓ Wearing':'Equip · '+slot):(owned?'✓ ':'🔒 ')+cost+' Aura')+'</span>'
  decorate(tile.querySelector('.avatar'),closet?profileForm.elements.portrait.value:player.icon,[item])
  if(closet){
   tile.setAttribute('aria-pressed',String(worn))
   tile.onclick=()=>{
    if(worn)delete equipment[slot];else equipment[slot]=cost
    localStorage.ZaynGear=JSON.stringify(equipment)
    showAvatar(profileLink,player.icon)
    showAvatar(portraitPreview,profileForm.elements.portrait.value)
    renderInventory()
   }
  }
  container.append(tile)
 }
}
function renderInventory(){
 const count=gear.filter(item=>item[0]<=lifetimeAura()).length
 inventoryTitle.textContent='My inventory · '+count+'/'+gear.length
 inventoryNote.textContent=count?'Tap to wear or remove. Mix a headpiece, eyewear and a frame.':'Earn '+gear[0][0]+' Aura for Star shades. Zayn won’t see you coming.'
 renderGear(inventory,true)
}
const tasks=[
 ['Daily','lesson',1,25,'Boot camp · Finish any Training puzzle'],
 ['Daily','arena',1,20,'Solve a new Arena puzzle on your first try'],
 ['Weekly','arena',5,150,'Solve 5 new Arena puzzles on your first try'],
 ['Weekly','battle',2,125,'Win 2 games against Zayn'],
 ['Special','fork',1,75,'Solve the knight trap in “Watch the rook!”'],
 ['Special','mate',1,50,'First-try checkmate in the Arena'],
 ['Special','win',1,200,'Royal wedgie · Beat King Zayn in a full game']
]
const questState=JSON.parse(localStorage.ZaynQuests||'{}')
function periods(now=new Date()){
 const stamp=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
 const monday=new Date(now)
 monday.setDate(now.getDate()-(now.getDay()+6)%7)
 return {Daily:stamp(now),Weekly:stamp(monday),Special:'once'}
}
function updateQuests(win){
 const events=level>=0?['lesson',level===1?'fork':'']:level===-3?
  ['arena',game.in_checkmate()?'mate':'']:level===-1?['battle',win?'win':'']:[]
 const periodsNow=periods(),completed=[]
 for(const [group,event,target,bonus,title] of tasks){
  if(!events.includes(event))continue
  const key=group+event,period=periodsNow[group]
  if(questState[key]?.period!==period)questState[key]={period,ids:[]}
  const ids=questState[key].ids
  if(ids.length>=target)continue
  const id=event==='arena'?puzzle.id:ids.length
  if(ids.includes(id))continue
  ids.push(id)
  if(ids.length===target){
   won.questAura=(won.questAura||0)+bonus
   completed.push(title+' +'+bonus)
  }
 }
 localStorage.ZaynQuests=JSON.stringify(questState)
 return completed
}
function updatePass(low,high){
 passMarks.innerHTML=gear.filter(([cost])=>cost>low&&cost<=high).map(([cost])=>{
  const percent=Math.min(98,100*(cost-low)/(high-low))
  return '<i style="left:'+percent+'%">'+(cost<=lifetimeAura()?'✓':'🎁')+'</i>'
 }).join('')
 const total=lifetimeAura(),nextItem=gear.find(item=>item[0]>total)
 passTeaser.textContent=nextItem?'🎁 '+nextItem[1]+' in '+(nextItem[0]-total).toLocaleString('en-US')+' Aura':'All 9 items unlocked!'
}
function openPass(){
 passSummary.textContent=lifetimeAura().toLocaleString('en-US')+' lifetime Aura · '+passTeaser.textContent
 const periodsNow=periods()
 questList.innerHTML=''
 for(const group of ['Daily','Weekly','Special']){
  const section=document.createElement('div')
  section.innerHTML='<h2>'+group+'</h2><p>'+({Daily:'New day at midnight',Weekly:'New week on Monday',Special:'One-time challenges'})[group]+'</p>'
  for(const [kind,event,target,bonus,title] of tasks){
   if(kind!==group)continue
   const state=questState[group+event]
   const count=state?.period===periodsNow[group]?state.ids.length:0
   section.innerHTML+='<div class="quest'+(count===target?' complete':'')+'"><span>'+title+'</span><span>'+(count===target?'✓ Earned':count+'/'+target)+' · +'+bonus+' Aura</span></div>'
  }
  questList.append(section)
 }
 renderGear(rewardTrack,false)
 passDialog.showModal()
 passDialog.scrollTop=0
}
