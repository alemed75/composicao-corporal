// Fill only missing dates, measurements and goals. Keep all cloud values.
export function supplement(remote,local){
 const byDay=new Map(remote.logs.map(row=>[row[0],row.slice()]))
 const goals={...remote.goals}
 let days=0,fields=0,targets=0,conflicts=0
 for(const row of local.logs){
  const existing=byDay.get(row[0])
  if(!existing){byDay.set(row[0],row.slice());days++;continue}
  for(let j=1;j<Math.min(10,row.length);j++){
   if(row[j]==null)continue
   if(existing[j]==null){
    while(existing.length<Math.min(10,row.length))existing.push(null)
    existing[j]=row[j];fields++
    if(j===9&&row[10])existing[10]=true
   }else if(existing[j]!==row[j])conflicts++
  }
 }
 for(const [k,v] of Object.entries(local.goals||{})){
  if(goals[k]==null){goals[k]=v;targets++}
  else if(goals[k]!==v)conflicts++
 }
 const logs=Array.from(byDay.values()).sort((a,b)=>a[0].localeCompare(b[0]))
 return {after:{...remote,logs,goals},days,fields,targets,conflicts}
}
