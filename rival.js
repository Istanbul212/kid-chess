// Use the same character art as the Battle Zayn tile.
const rivalArt=bossArt.querySelector('svg').cloneNode(true)
rivalArt.setAttribute('aria-hidden','true')
rivalArt.querySelector('.shades').insertAdjacentHTML('beforebegin',`
 <g class="eyes" fill="white"><ellipse cx="81" cy="98" rx="17" ry="18"/><ellipse cx="136" cy="98" rx="17" ry="18"/></g>
 <g class="eyes" fill="#211c38"><circle cx="86" cy="99" r="5"/><circle cx="141" cy="99" r="5"/></g>
 <g class="jaw"><ellipse cx="111" cy="144" rx="23" ry="16" fill="#260f26"/>
 <path fill="#ff768c" stroke="none" d="M94 151 Q110 139 128 151 Q112 164 94 151"/>
 <path fill="white" stroke="none" d="M92 140 Q111 121 130 140 Z"/></g>`)
zaynFace.prepend(rivalArt)
Object.assign(chatter,{
 crown:"My crown?! Get your own! This one’s stuck to my hair!",
 scared:"Scared? Me?! That’s not shaking. That’s my victory dance!",
 toot:"That was the CHAIR! Okay, fine. It was a tiny royal toot."
})
function closeChat(){
 comebacks.hidden=true
 zaynFace.setAttribute('aria-expanded','false')
}
function talkBack(){
 if(level===-4)return speakLab()
 if(level===-3&&done){
  const clip=Object.keys(campLines).find(key=>campLines[key]===voice.textContent)
  silence()
  if(clip)playTake(clip,true)
  return
 }
 if(dangerMove){sayRoast();return}
 if(!waitingForPlayer())return
 if(!comebacks.hidden){closeChat();resetIdle();return}
 clearTimeout(idleTimer)
 comebacks.hidden=false
 zaynFace.setAttribute('aria-expanded','true')
}
function tease(file){
 if(!waitingForPlayer())return
 banter(file)
 resetIdle()
 zaynFace.focus({preventScroll:true})
}
window.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!comebacks.hidden){closeChat();resetIdle();zaynFace.focus()}
})

let jawFrame,decoder
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
function restFace(){
 cancelAnimationFrame(jawFrame)
 zaynFace.classList.remove('speaking','synth','openMouth')
}
function animateSpeech(audio){
 if(lowMotion.matches)return
 let samples
 // Read the same local clip without routing playback through a second output.
 async function decode(){
  try{
   decoder??=new OfflineAudioContext(1,1,12000)
   const data=await (await fetch(audio.src)).arrayBuffer()
   samples=(await decoder.decodeAudioData(data)).getChannelData(0)
  }catch{} // The timed mouth motion still works if decoding isn't supported.
 }
 decode()
 function tick(){
  if(audio!==take||audio.paused||audio.ended){restFace();return}
  const i=Math.floor(audio.currentTime*12000)
  let amplitude=.45+.35*Math.sin(audio.currentTime*27)
  if(samples){
   let power=0
   for(let j=i;j<Math.min(i+600,samples.length);j++)power+=samples[j]*samples[j]
   amplitude=Math.min(1,Math.sqrt(power/600)*17)
  }
  zaynFace.classList.toggle('openMouth',amplitude>.09)
  zaynFace.style.setProperty('--jaw',String(.18+.82*amplitude))
  jawFrame=requestAnimationFrame(tick)
 }
 audio.addEventListener('playing',()=>{
  if(take!==audio)return
  restFace()
  zaynFace.classList.add('speaking')
  tick()
 })
}
