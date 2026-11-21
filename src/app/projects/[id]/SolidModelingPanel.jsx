'use client';
import {useEffect,useRef,useState} from 'react';
import {applySolidEdit,parseSolidPath,offsetSolidPath,SOLID_MATERIALS} from '@/lib/solidModeling.mjs';

const initial='-1 -1\n1 -1\n1 1\n-1 1';
export default function SolidModelingPanel({scene,onCommit,getRenderer,disabled,fa}){
 const t=(en,ps)=>fa?ps:en;
 const [selected,setSelected]=useState(''),[path,setPath]=useState(initial),[height,setHeight]=useState('1'),[position,setPosition]=useState({x:0,y:0,z:0,rotation:0}),[name,setName]=useState('Solid'),[material,setMaterial]=useState('plaster'),[color,setColor]=useState('#eee9df'),[face,setFace]=useState('sides'),[materials,setMaterials]=useState({}),[offset,setOffset]=useState('0.1'),[drawing,setDrawing]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0);
 const history=useRef([]),redo=useRef([]),working=useRef(false),latest=useRef(null);
 latest.current={scene,path,position,disabled:disabled||busy};
 const models=(scene.assets||[]).filter(a=>a.solidModel);
 function load(id){
  setSelected(id);const a=models.find(a=>a.id===id);if(!a)return;
  setPath(a.solidModel.path.map(p=>`${p.x} ${p.y} ${p.bulge||0}`).join('\n'));setHeight(String(a.solidModel.height));setPosition({x:a.xMeters,y:a.yMeters,z:a.zMeters||0,rotation:a.rotation||0});setMaterials(a.solidModel.materials||{});setName(a.customModelName||'Solid');
 }
 async function commit(edit,direction){
  if(disabled||working.current)return;working.current=true;setBusy(true);setMessage('');
  try{
   const next=direction?(direction==='undo'?history.current:redo.current).at(-1):applySolidEdit(scene,edit);
   if(!next)return;
   await onCommit(next,scene);
   if(direction==='undo'){history.current.pop();redo.current.push(scene);}
   else if(direction==='redo'){redo.current.pop();history.current.push(scene);}
   else{history.current.push(scene);history.current=history.current.slice(-30);redo.current=[];}
   if(edit?.kind==='save')setSelected(edit.id);
   if(edit?.kind==='remove')setSelected('');
   setRevision(v=>v+1);setMessage(t('Model saved.','مدل ذخیره شد.'));
  }catch(e){setMessage(e.message);}finally{working.current=false;setBusy(false);}
 }
 useEffect(()=>{
  if(!drawing||disabled||busy)return;
  const renderer=getRenderer();renderer?.setNamedView?.('top');
  renderer?.setFurnitureTool?.({start:()=>({}),preview:()=>null,commit:point=>{
   if(latest.current.disabled)return;
   const p=latest.current.position;
   setPath(value=>[value.trim(),`${Number((point.x-p.x).toFixed(3))} ${Number((point.y-p.y).toFixed(3))}`].filter(Boolean).join('\n'));
  }});
  return()=>renderer?.setFurnitureTool?.(null);
 },[drawing,disabled,busy,getRenderer]);
 const blocked=disabled||busy;
 return <section aria-label={t('Profile and solid modeling','ترسیم مسیر و حجم‌سازی')}>
  <label>{t('Modeled objects','حجم‌های ساخته‌شده')}<select value={selected} disabled={blocked} onChange={e=>load(e.target.value)}><option value="">{t('New solid','حجم جدید')}</option>{models.map(a=><option key={a.id} value={a.id}>{a.customModelName} {a.componentId?'◇':''}</option>)}</select></label>
  <label>{t('Name','نام')}<input value={name} onChange={e=>setName(e.target.value)}/></label>
  <p>{t('Metres. Each line is X Y and optional signed arc bulge. 0 is straight, ±0.414214 is a quarter circle, ±1 is a semicircle. Change the sign to reverse the arc.','واحد متر است. هر سطر X Y و مقدار قوس اختیاری است. صفر خط صاف، ±۰٫۴۱۴۲۱۴ ربع‌دایره و ±۱ نیم‌دایره است. علامت قوس جهت آن را معکوس می‌کند.')}</p>
  <textarea aria-label={t('Polyline points','نقاط پلی‌لاین')} rows={7} value={path} disabled={blocked} onChange={e=>setPath(e.target.value)} dir="ltr"/>
  <div><button disabled={blocked} onClick={()=>{setSelected('');setPath('');setMaterials({});setDrawing(true);}}>{t('Draw on floor','ترسیم روی کف')}</button><button disabled={blocked} onClick={()=>setDrawing(false)}>{t('Finish path','پایان مسیر')}</button><button disabled={blocked} onClick={()=>setPath(value=>value.trim().split('\n').slice(0,-1).join('\n'))}>{t('Remove last point','حذف آخرین نقطه')}</button></div>
  {drawing&&<p role="status">{t('Click the floor to add points. Finish path before creating the solid.','برای افزودن نقاط روی کف کلیک کن. سپس پایان مسیر و ساخت حجم را بزن.')}</p>}
  <div><button disabled={blocked} onClick={()=>setPath(initial)}>{t('Rectangle','مستطیل')}</button><button disabled={blocked} onClick={()=>setPath('1 0 0.414213562373095\n0 1 0.414213562373095\n-1 0 0.414213562373095\n0 -1 0.414213562373095')}>{t('Circle','دایره')}</button><button disabled={blocked} onClick={()=>setPath('-1 -1 0\n1 -1 0\n1 1 -0.414214\n-1 1 0')}>{t('Concave arc','قوس مقعر')}</button></div>
  <label>{t('Offset (m), negative inward','آفست (متر)، منفی به داخل')}<input type="number" step="0.01" value={offset} onChange={e=>setOffset(e.target.value)}/></label>
  <button disabled={blocked||drawing} onClick={()=>{try{setPath(offsetSolidPath(parseSolidPath(path),offset).map(p=>`${p.x} ${p.y}`).join('\n'));setMessage('');}catch(e){setMessage(e.message);}}}>{t('Offset profile','آفست مسیر')}</button>
  <label>{t('Push / Pull height (m)','ارتفاع حجم (متر)، مثبت یا منفی')}<input type="number" step="0.01" value={height} onChange={e=>setHeight(e.target.value)}/></label>
  {Object.keys(position).map(key=><label key={key}>{key==='rotation'?t('Rotation (degrees)','چرخش (درجه)'):key.toUpperCase()+' (m)'}<input type="number" step="0.01" value={position[key]} onChange={e=>setPosition(p=>({...p,[key]:e.target.value}))}/></label>)}
  <label>{t('Surface','سطح')}<select value={face} onChange={e=>setFace(e.target.value)}><option value="sides">{t('Sides','سطوح جانبی')}</option><option value="top">{t('Upper face','سطح بالا')}</option><option value="bottom">{t('Lower face','سطح پایین')}</option>{path.trim().split(/\n|;/).filter(Boolean).map((_,i)=><option key={i} value={`edge-${i}`}>{t('Edge','وجه')} {i+1}</option>)}</select></label>
  <label>{t('Material','متریال')}<select value={material} onChange={e=>{setMaterial(e.target.value);setColor(SOLID_MATERIALS[e.target.value].color);}}>{Object.keys(SOLID_MATERIALS).map((kind,i)=><option key={kind} value={kind}>{fa?['رنگ','گچ','چوب','تایل','شیشه','فلز'][i]:kind}</option>)}</select></label>
  <label>{t('Color','رنگ')}<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label>
  <button disabled={blocked} onClick={()=>{setMaterials(value=>({...value,[face]:{kind:material,color}}));setMessage(t('Surface finish selected. Save the solid to apply.','متریال سطح انتخاب شد؛ برای اعمال، حجم را ذخیره کن.'));}}>{t('Assign to surface','تخصیص به سطح')}</button>
  <button disabled={blocked||drawing} onClick={()=>{try{commit({kind:'save',id:selected||crypto.randomUUID(),name,...position,solid:{path:parseSolidPath(path),height:Number(height),materials}});}catch(e){setMessage(e.message);}}}>{t('Create / update solid','ساخت / ذخیرهٔ حجم')}</button>
  <div><button disabled={blocked||!selected} onClick={()=>commit({kind:'copy',id:selected,newId:crypto.randomUUID(),dx:1,dy:0})}>{t('Copy +1m X','کپی یک متر در X')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'copy',id:selected,newId:crypto.randomUUID(),component:true,componentId:crypto.randomUUID(),dx:1,dy:0})}>{t('Create linked component','ساخت کامپوننت پیوندی')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'unique',id:selected})}>{t('Make unique','مستقل کردن کامپوننت')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'remove',id:selected})}>{t('Delete solid','حذف حجم')}</button></div>
  <div data-revision={revision}><button disabled={blocked||!history.current.length} onClick={()=>commit(null,'undo')}>{t('Undo','برگشت')}</button><button disabled={blocked||!redo.current.length} onClick={()=>commit(null,'redo')}>{t('Redo','دوباره')}</button></div>
  {message&&<p role="status">{message}</p>}
 </section>;
}
