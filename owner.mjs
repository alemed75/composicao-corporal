export function linkControls(client,user){
 const el=id=>document.getElementById(id)
 const box=el('shareBox'),note=el('shareNote'),field=el('shareUrl')
 const db=()=>client.from('forma_links')
 const options={day:1,week:7,month:30}
 let active,owner
 const current=()=>box.open&&owner===user()?.id
 function display(link){
  active=link
  field.value=''
  const valid=link&&Date.parse(link.expires_at)>Date.now()
  el('shareNew').hidden=!!link
  el('shareActive').hidden=!valid
  el('revoke').hidden=!link
  note.textContent=''
  if(link){
   const pair=[link.first_profile,link.second_profile].map(id=>people.find(p=>p.id===id)?.name||'Perfil')
   note.textContent=valid?pair.join(' e ')+' · válido até '+new Date(link.expires_at).toLocaleString('pt-BR'):'Link expirado. Remova-o para criar outro.'
   if(valid)field.value=new URL('./?ver=1#'+link.token,location.href).href
  }else{
   const list=people.filter(p=>p.owner_id===owner)
   for(const id of ['shareFirst','shareSecond'])el(id).replaceChildren(...list.map(p=>new Option(p.name,p.id)))
   el('shareSecond').selectedIndex=1
   el('createLink').disabled=list.length<2
   if(list.length<2)note.textContent='Você precisa ter dois perfis próprios para compartilhar.'
  }
 }
 async function run(action){
  el('shareNew').hidden=el('shareActive').hidden=el('revoke').hidden=true
  note.textContent='Aguarde…'
  try{
   const {data,error}=await action()
   if(error)throw error
   if(current())display(data)
  }catch{if(current())note.textContent='Não foi possível confirmar. Feche e reabra para verificar o link.'}
 }
 el('shareButton').onclick=()=>{
  owner=user()?.id
  if(!owner)return
  box.showModal()
  run(()=>db().select('*').maybeSingle())
 }
 box.onclose=()=>{active=null;field.value='';note.textContent='';el('shareFirst').replaceChildren();el('shareSecond').replaceChildren()}
 el('createLink').onclick=()=>{
  const first_profile=el('shareFirst').value,second_profile=el('shareSecond').value
  if(!current()||!first_profile||first_profile===second_profile){note.textContent='Escolha dois perfis diferentes.';return}
  const expires_at=new Date(Date.now()+86400000*options[el('validity').value]).toISOString()
  run(()=>db().insert({first_profile,second_profile,expires_at}).select().single())
 }
 el('revoke').onclick=()=>{
  if(!current()||!active||!confirm('Cancelar o acesso por este link para todos os visitantes?'))return
  run(()=>db().delete().eq('owner_id',owner).eq('expires_at',active.expires_at).select('owner_id').single().then(r=>({...r,data:null})))
 }
 el('copyLink').onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);el('copyLink').textContent='Copiado ✓'}
  catch{field.select();note.textContent='Selecione e copie o endereço acima.'}
  setTimeout(()=>el('copyLink').textContent='Copiar link',2000)
 }
}
