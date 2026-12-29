if(window.parent!==window && new URLSearchParams(location.search).get('workspace')==='1'){
 document.querySelector('header').hidden=true
 document.querySelector('header').style.display='none'
 document.body.style.padding='6px'
 let target='home',ready=false,previous=new Set()
 const panels=[...document.querySelectorAll('#panelIR > details')]
 const actions={manage:panels[0],finance:panels[1],calendar:panels[2],rates:$('work').querySelector('details'),boq:$('boq'),new:$('newBox')}
 const notice=document.createElement('p')
 $('info').after(notice)
 function notify(created=false){
  if(!ready)return
  parent.postMessage({channel:'ventra-ir',id:p?.id,count:data.projects.length.toLocaleString('fa-IR'),rates:catalogCounts(),created},location.origin)
 }
 function show(){
  if(!ready)return
  const needs=!p&&!['home','new','rates'].includes(target)
  notice.textContent=needs?'برای ادامه، پروژه را انتخاب کنید یا یک پروژه بسازید.':''
  for(const [k,el] of Object.entries(actions))el.open=k===target
  $('newBox').open=target==='new'||(needs&&!data.projects.length)
  $('filters').hidden=$('list').hidden=target!=='rates'
  $('panelIR').hidden=!p||['rates','new','boq'].includes(target)
  $('work').hidden=!p||!['rates','boq'].includes(target)
  $('report').style.display=target==='boq'?'':'none'
  window.scrollTo(0,0)
 }
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||e.data?.channel!=='ventra-ir')return
  const {action,raw,name,id}=e.data
  if(action==='sync')return notify()
  if(action==='backup')return $('backupIR').click()
  if(action!=='home'&&!Object.hasOwn(actions,action))return
  target=action;show()
  if(action==='boq'&&raw&&ready&&p&&id===p.id){
   const dt=new DataTransfer()
   dt.items.add(new File([raw],(name||'Ventra')+'.dxf',{type:'application/dxf'}))
   $('drawingFile').files=dt.files
   $('drawingScale').value='1000'
   $('drawingFile').onchange()
   $('drawingFile').closest('details').open=true
   $('readDXF').click()
  }
 })
 window.addEventListener('iran-project',()=>{
  const created=ready&&!!p&&!previous.has(p.id)
  previous=new Set(data.projects.map(x=>x.id))
  ready=true
  if(created)target='home'
  notify(created);show()
 })
}
