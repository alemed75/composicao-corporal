// No authentication client, saved session or browser profiles on this route.
const token=location.hash.slice(1)
const {url,publishableKey}=window.formaConfig
const status=document.getElementById('visitorStatus')
const toggle=visible=>{
 for(const el of document.querySelectorAll('main>.switch,#personal,#challenge,header nav,footer')){
  el.style.display=visible?'':'none'
 }
}
let loading=false,expiry,previous
function clearView(reason){
 toggle(false)
 people=[]
 previous=null
 index=0
 render()
 for(const id of ['left','right','targets','results','lines'])$(id).replaceChildren()
 status.textContent=reason
}
async function refreshView(){
 if(loading||document.hidden)return
 if(!/^[0-9a-f]{64}$/.test(token))return clearView('Link incompleto. Peça o link original à responsável.')
 loading=true
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),12000)
 try{
  const response=await fetch(url+'/rest/v1/rpc/forma_view',{
   method:'POST',headers:{apikey:publishableKey,'Content-Type':'application/json'},
   body:JSON.stringify({link_token:token}),cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal
  })
  if(!response.ok)throw Error()
  const result=await response.json()
  const expired='Link cancelado, inválido ou expirado.'
  if(!result||result.profiles?.length!==2)return clearView(expired)
  const remaining=Date.parse(result.expires)-Date.now()
  if(remaining<=0)return clearView(expired)
  clearTimeout(expiry)
  if(remaining<2147483647)expiry=setTimeout(()=>clearView(expired),remaining)
  status.textContent='Somente leitura · válido até '+new Date(result.expires).toLocaleString('pt-BR')
  const snapshot=JSON.stringify(result.profiles)
  if(snapshot!==previous){
   people=result.profiles
   toggle(true)
   render()
   if(!$('challenge').hidden)compare()
   previous=snapshot
  }
 }catch{clearView('Não foi possível atualizar. Confira sua conexão e tente novamente.')}
 finally{loading=false;clearTimeout(timeout)}
}
$('retryView').onclick=refreshView
window.addEventListener('hashchange',()=>location.reload())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshView()})
window.addEventListener('pageshow',refreshView)
setInterval(refreshView,60000)
refreshView()
