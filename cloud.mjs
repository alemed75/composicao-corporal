import {linkControls} from './owner.mjs'
import {supplement} from './merge.mjs?v=5'
import {profileStore} from './sync.mjs?v=5'
const {url,publishableKey}=window.formaConfig
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)||!publishableKey.startsWith('sb_publishable_'))throw Error('Configuração inválida')
const client=window.supabase.createClient(url,publishableKey,{auth:{detectSessionInUrl:false}})
const store=profileStore(client)
const el=id=>document.getElementById(id)
let identity=null, busy=false, generation=0, editable=new Set()
const message=text=>{el('syncStatus').textContent=text}
function lock(active){
 busy=active
 for(const id of ['shareButton','pull','logout','migrate','extras'])el(id).disabled=active
 el('modal').querySelectorAll('button').forEach(b=>b.disabled=active)
}
function session(user){
 if(identity?.id===user?.id)return
 generation++
 identity=user
 lock(false)
 el('accountName').textContent=user?'Nuvem · '+user.email:'Somente neste dispositivo'
 el('loginButton').hidden=!!user
 el('shareButton').hidden=el('pull').hidden=el('logout').hidden=!user
 el('migrate').hidden=true
 el('storageInfo').textContent=user?'Os dados desta conta ficam no Supabase. Saia da conta ao terminar em aparelhos compartilhados.':localNotice
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 for(const id of ['targets','results','lines','left','right','rows','cards','estimates','plot','fields'])el(id).replaceChildren()
 people=user?[]:JSON.parse(localStorage.getItem(key)||'[]')
 index=0
 mode(false)
 message('')
 if(user)load()
}
async function load(){
 if(!identity||busy||(el('modal').open||el('supplement').open))return
 const current=generation
 lock(true)
 message('Sincronizando…')
 try{
  const [list,rights]=await Promise.all([store.list(),store.permissions()])
  if(current!==generation)return
  if((el('modal').open||el('supplement').open)){message('Feche a edição para sincronizar.');return}
  editable=new Set(rights.filter(r=>r.can_edit).map(r=>r.profile_id))
  const ids=['left','right'].map(id=>people[el(id).value]?.id)
  const selected=p?.id
  const dual=!el('challenge').hidden
  index=Math.max(0,list.findIndex(a=>a.id===selected))
  people=list
  render()
  if(dual){
   mode(true)
   const pair=ids.map(id=>list.findIndex(a=>a.id===id))
   if(pair.every(i=>i>=0)){
    el('left').value=pair[0];el('right').value=pair[1];compare()
   }
  }
  el('migrate').hidden=list.length!==0||!JSON.parse(localStorage.getItem(key)||'[]').length
  message(list.length?'Sincronizado · '+new Date().toLocaleTimeString('pt-BR'):'Nenhum perfil disponível nesta conta.')
 }catch{
  if(current===generation)message('Falha na sincronização. Confira sua conexão e toque em Sincronizar.')
 }finally{if(current===generation)lock(false)}
}
async function change(next,i){
 if(!identity)return
 if(busy){alert('Aguarde o fim da sincronização e salve novamente.');return}
 const current=generation
 const old=people.find(a=>!next.includes(a))
 const changed=next.find(a=>!people.includes(a))
 lock(true)
 try{
  const result=await store.change(old,changed)
  if(current!==generation)return
  if(changed)next[next.indexOf(changed)]=result
  people=next;index=i;el('modal').close();render();compare()
  message('Salvo na nuvem.')
 }catch{
  if(current===generation)alert('Não foi possível confirmar a gravação. Confira a conexão e as permissões. Se outro dispositivo alterou o perfil, feche o formulário e sincronize antes de tentar de novo.')
 }finally{if(current===generation)lock(false)}
}
const localNotice=el('storageInfo').textContent
window.formaCloud={get user(){return identity},get saving(){return busy},change,canEdit:a=>a.owner_id===identity?.id||editable.has(a.id)}
el('account').hidden=false
el('loginButton').onclick=()=>el('loginBox').showModal()
el('closeLogin').onclick=()=>el('loginBox').close()
el('loginBox').onclose=()=>{el('loginForm').reset();el('loginMessage').textContent=''}
el('loginForm').onsubmit=async e=>{
 e.preventDefault()
 const signup=e.submitter===el('register')
 const credentials={email:el('email').value.trim(),password:el('password').value}
 const status=el('loginMessage')
 if(signup&&credentials.password.length<10){status.textContent='Crie uma senha com pelo menos 10 caracteres.';return}
 status.textContent='Aguarde…'
 el('register').disabled=el('signIn').disabled=true
 try{
  const {data,error}=signup?await client.auth.signUp({...credentials,options:{emailRedirectTo:'https://alemed75.github.io/composicao-corporal/'}}):await client.auth.signInWithPassword(credentials)
  if(error)throw error
  if(data.session){el('loginBox').close();session(data.session.user)}
  else status.textContent='Confira o e-mail para confirmar sua conta. Depois volte aqui e toque em Entrar.'
 }catch{status.textContent=signup?'Não foi possível criar a conta. Verifique o e-mail e a senha.':'Confira o e-mail, a senha e a confirmação da conta.'}
 finally{el('register').disabled=el('signIn').disabled=false}
}
el('logout').onclick=async()=>{
 const {error}=await client.auth.signOut({scope:'local'})
 if(error)message('Não foi possível encerrar a sessão.')
 else session(null)
}
el('pull').onclick=load
el('migrate').onclick=async()=>{
 if(busy||!identity||people.length)return
 const profiles=JSON.parse(localStorage.getItem(key)||'[]')
 if(!profiles.length||!confirm('Copiar para '+identity.email+' os perfis de '+profiles.map(a=>a.name).join(', ')+' com históricos e metas? Confirme somente se tiver autorização. A cópia local será mantida.'))return
 const current=generation
 lock(true)
 try{
  await store.migrate(profiles)
  if(current!==generation)return
  lock(false)
  await load()
 }catch{if(current===generation)message('Cópia não confirmada. Sincronize antes de tentar novamente. Os registros locais foram mantidos.')}
 finally{if(current===generation)lock(false)}
}
client.auth.onAuthStateChange((event,s)=>{setTimeout(()=>session(s?.user??null),0)})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})

el('extras').onclick=()=>{
 if(!identity||busy||p?.owner_id!==identity.id)return
 const remote=p
 const local=JSON.parse(localStorage.getItem(key)||'[]')
 const source=el('sourceProfile'),btn=el('copyExtras'),dialog=el('supplement')
 el('destination').textContent='Destino na nuvem · '+remote.name+' · '+remote.height+' cm · '+identity.email
 source.replaceChildren(new Option('Selecione a mesma pessoa',''),...local.map((a,i)=>new Option(a.name+' · '+a.height+' cm',i)))
 btn.disabled=true
 el('summary').textContent=''
 source.onchange=()=>{
  btn.disabled=true
  el('summary').textContent=''
  const person=local[source.value]
  if(!person)return
  const {after,days,fields,targets,conflicts}=supplement(remote,person)
  el('summary').textContent=days+' novas datas · '+fields+' medidas adicionais · '+targets+' metas adicionais · '+conflicts+' divergências.'
  btn.disabled=!(days+fields+targets)
  btn.onclick=async()=>{
   if(p!==remote||busy||!confirm('Copiar de '+person.name+' para '+remote.name+'? Confirme que os dois perfis são da mesma pessoa.'))return
   dialog.close()
   await change(people.map(a=>a===remote?after:a),index)
  }
 }
 dialog.showModal()
}
el('supplement').onclose=()=>{
 el('sourceProfile').replaceChildren()
 el('destination').textContent=''
 el('summary').textContent=''
 el('copyExtras').onclick=el('sourceProfile').onchange=null
}

linkControls(client,()=>identity)
