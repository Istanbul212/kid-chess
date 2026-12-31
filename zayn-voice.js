// Local Kokoro 1.2.1 with the quantized Kokoro-82M-v1.0-ONNX model.
const options={voice:'am_fenrir',speed:1.1}
let stage
function loading(step){
 stage=step
 postMessage({stage})
}
try{
 loading('Loading Kokoro')
 const {KokoroTTS,env}=await import('./kokoro/kokoro.web.js')
 env.wasmPaths=new URL('./kokoro/',import.meta.url).href
 loading('Loading the speech model')
 const tts=await KokoroTTS.from_pretrained('kokoro',{device:'wasm',dtype:'q8'})
 self.onmessage=async({data:{id,line}})=>{
  try{
   const sound=await tts.generate(line,options)
   postMessage({id,wav:sound.toBlob()})
  }catch(e){postMessage({id,stage:'speech generation',error:String(e)})}
 }
 postMessage({ready:true})
}catch(e){postMessage({stage,error:String(e)})}
