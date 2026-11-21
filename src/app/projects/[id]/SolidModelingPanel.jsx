'use client';
import {useEffect,useRef,useState} from 'react';
import {arc3} from '@/lib/planStudio/geometry.mjs';
import {applySolidEdit,parseSolidPath,offsetSolidPath,sampleSolidPath,SOLID_MATERIALS} from '@/lib/solidModeling.mjs';

const pathText=points=>points.map(p=>`${p.x} ${p.y} ${p.bulge||0}`).join('\n');
const initial='-1 -1\n1 -1\n1 1\n-1 1';
export default function SolidModelingPanel({scene,onCommit,getRenderer,disabled,fa}){
 const t=(en,ps)=>fa?ps:en;
 const [selected,setSelected]=useState(''),[path,setPath]=useState(initial),[height,setHeight]=useState('1'),[position,setPosition]=useState({x:0,y:0,z:0,rotation:0}),[name,setName]=useState('Solid'),[material,setMaterial]=useState('plaster'),[color,setColor]=useState('#eee9df'),[face,setFace]=useState('sides'),[materials,setMaterials]=useState({}),[offset,setOffset]=useState('0.1'),[drawing,setDrawing]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0);
 const [mode,setMode]=useState('camera'),[surface,setSurface]=useState(null),[draft,setDraft]=useState([]),[arcMode,setArcMode]=useState(false);
 const arcMid=useRef(null);
 const history=useRef([]),redo=useRef([]),working=useRef(false),latest=useRef(null);
 latest.current={scene,path,position,disabled:disabled||busy,mode,surface,draft,height,selected,name,materials,material,color,arcMode,commit};
 const models=(scene.assets||[]).filter(a=>a.solidModel);
 function load(id){
  setSelected(id);const a=models.find(a=>a.id===id);if(!a)return;
  setPath(a.solidModel.path.map(p=>`${p.x} ${p.y} ${p.bulge||0}`).join('\n'));setHeight(String(a.solidModel.height));setPosition({x:a.xMeters,y:a.yMeters,z:a.zMeters||0,rotation:a.rotation||0});setMaterials(a.solidModel.materials||{});setDraft(a.solidModel.path);setSurface({origin:{x:a.xMeters,y:a.yMeters,z:a.zMeters||0},frame:a.solidModel.frame||{u:{x:1,y:0,z:0},v:{x:0,y:1,z:0},n:{x:0,y:0,z:1}}});setName(a.customModelName||'Solid');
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
  const renderer=getRenderer();if(!renderer)return;
  if(mode==='camera'||disabled||busy){renderer.setFurnitureTool?.(null);renderer.clearModelingPreview?.();return;}
  const snap=(point,points,event)=>{
   if(!points.length)return point;
   const last=points.at(-1),p={...point};
   if(event?.shiftKey){if(Math.abs(p.x-last.x)>Math.abs(p.y-last.y))p.y=last.y;else p.x=last.x;}
   const first=points[0];if(points.length>=3&&Math.hypot(p.x-first.x,p.y-first.y)<.12)return {...first};
   return p;
  };
  const show=(state,points,height=0)=>{
   let outline=points;
   if(points.length>=3){try{outline=[...sampleSolidPath(points),points[0]];}catch{}}
   renderer.showModelingPreview?.(state.surface,outline,height||.002);
  };
  if(latest.current.surface&&latest.current.draft.length)show(latest.current,latest.current.draft,mode==='push'?Number(latest.current.height)||.002:0);
  renderer.setFurnitureTool?.({
   pickPoint:e=>{const state=latest.current;return state.surface&&!['surface','paint','select'].includes(state.mode)?renderer.pointOnModelingSurface?.(e,state.surface):{x:0,y:0};},
   start:(_id,point,e)=>{
    const state=latest.current;
    if(['surface','paint','select'].includes(state.mode))return {hit:renderer.pickModelingSurface?.(e)};
    if(state.mode==='push')return {start:{x:e.clientX,y:e.clientY},height:state.selected?Number(state.height):0};
    return {};
   },
   preview:(point,data,e)=>{
    const state=latest.current;if(state.disabled)return null;
    if(state.mode==='draw')show(state,[...state.draft,snap(point,state.draft,e)]);
    if(state.mode==='push'&&data?.start){
     try{const value=data.height+renderer.modelingDragDistance(state.surface,data.start,e);setHeight(String(Number(value.toFixed(3))));show(state,state.draft,value);}catch(error){setMessage(error.message);}
    }
    return null;
   },
   commit:(point,data,moved,e)=>{
    const state=latest.current;if(state.disabled)return;
    if(state.mode==='select'){
     const id=data?.hit?.assetId;if(models.some(a=>a.id===id)){load(id);renderer.setSelectedAssetIds?.([id]);setMode('camera');}else setMessage(t('Click a modeled object.','روی حجم ساخته‌شده کلیک کن.'));return;
    }
    if(state.mode==='paint'){
     const hit=data?.hit,asset=state.scene.assets.find(a=>a.id===hit?.assetId&&a.solidModel);
     if(!asset){setMessage(t('Click a modeled solid face.','روی وجه حجم ساخته‌شده کلیک کن.'));return;}
     const slot=hit.materialIndex,face=slot===0?'bottom':slot===1?'top':slot>=3?`edge-${slot-3}`:'sides';
     return state.commit({kind:'save',id:asset.id,name:asset.customModelName,x:asset.xMeters,y:asset.yMeters,z:asset.zMeters,rotation:asset.rotation,solid:{...asset.solidModel,materials:{...asset.solidModel.materials,[face]:{kind:state.material,color:state.color}}}});
    }
    if(state.mode==='surface'){
     if(!data?.hit){setMessage(t('Click a visible floor, wall or solid face.','روی سطح قابل‌دیدن کف، دیوار یا حجم کلیک کن.'));return;}
     setSurface(data.hit);setPosition({...data.hit.origin,rotation:0});setSelected('');setDraft([]);setPath('');setMode('draw');setDrawing(true);setHeight('0');arcMid.current=null;
     setMessage(t('Click points on this surface. Click the first point to close. Shift locks direction.','نقاط را روی همین سطح بزن؛ با کلیک روی نقطهٔ اول مسیر بسته می‌شود. Shift جهت را قفل می‌کند.'));return;
    }
    if(state.mode==='push'){
     if(!moved||!data?.start)return;
     try{
      const value=data.height+renderer.modelingDragDistance(state.surface,data.start,e);
      if(Math.abs(value)<.001)return;
      const saved=state.commit({kind:'save',id:state.selected||crypto.randomUUID(),name:state.name,...state.position,solid:{path:state.draft,frame:state.surface.frame,height:value,materials:state.materials}});
      setMode('camera');setDrawing(false);return saved;
     }catch(error){setMessage(error.message);}return;
    }
    if(state.mode!=='draw')return;
    const p=snap(point,state.draft,e),points=state.draft;
    if(!state.arcMode&&!arcMid.current&&points.length>=3&&Math.hypot(p.x-points[0].x,p.y-points[0].y)<1e-6){
     try{sampleSolidPath(points);setMode('push');setDrawing(false);setPath(pathText(points));show(state,points);setMessage(t('Drag to extrude. Orbit with Camera if the direction is hidden.','برای حجم دادن کلیک کن و بکش؛ اگر جهت دیده نمی‌شود، با دوربین نما را بچرخان.'));}catch(error){setMessage(error.message);}return;
    }
    if(points.length&&Math.hypot(p.x-points.at(-1).x,p.y-points.at(-1).y)<1e-5)return;
    if(state.arcMode&&points.length){
     if(!arcMid.current){arcMid.current=p;setMessage(t('Click the arc end.','انتهای قوس را کلیک کن.'));return;}
     try{const curve=arc3(points.at(-1),arcMid.current,p),closing=points.length>=3&&Math.hypot(p.x-points[0].x,p.y-points[0].y)<1e-6,next=[...points.slice(0,-1),{...points.at(-1),bulge:Math.tan(curve.sweep/4)},...(closing?[]:[p])];if(closing){sampleSolidPath(next);setMode('push');setDrawing(false);}arcMid.current=null;setDraft(next);setPath(pathText(next));show(state,next);return;}catch(error){setMessage(error.message);arcMid.current=null;return;}
    }
    const next=[...points,p];setDraft(next);setPath(pathText(next));show(state,next);
   },
  });
  return()=>{renderer.setFurnitureTool?.(null);renderer.clearModelingPreview?.();};
 },[mode,disabled,busy,getRenderer]);
 function closeDraft(){
  try{sampleSolidPath(draft);setPath(pathText(draft));setMode('push');setDrawing(false);getRenderer()?.showModelingPreview?.(surface,[...sampleSolidPath(draft),draft[0]],.002);setMessage(t('Drag the profile to create the volume.','روی مسیر کلیک کن و بکش تا حجم ساخته شود.'));}catch(error){setMessage(error.message);}
 }
 function resumePush(){
  try{
   const points=parseSolidPath(path),asset=models.find(a=>a.id===selected),frame=asset?.solidModel.frame||surface?.frame||{u:{x:1,y:0,z:0},v:{x:0,y:1,z:0},n:{x:0,y:0,z:1}};
   setDraft(points);setSurface({origin:{x:Number(position.x),y:Number(position.y),z:Number(position.z)},frame});setMode('push');
  }catch(error){setMessage(error.message);}
 }
 useEffect(()=>{
  if(mode==='camera')return;
  const key=e=>{
   if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;
   if(e.key==='Escape'){e.preventDefault();setMode('camera');setDrawing(false);arcMid.current=null;}
   if(e.key==='Enter'&&mode==='draw'){e.preventDefault();closeDraft();}
   if(e.key==='Backspace'&&mode==='draw'){e.preventDefault();setDraft(value=>value.slice(0,-1));arcMid.current=null;}
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[mode,draft]);
 const blocked=disabled||busy;
 return <section aria-label={t('Profile and solid modeling','ترسیم مسیر و حجم‌سازی')}>
  <div role="toolbar" aria-label={t('Direct modeling','مدل‌سازی با ماوس')}>
   <button disabled={blocked} aria-pressed={mode==='select'} onClick={()=>setMode('select')}>{t('Select object','انتخاب حجم')}</button>
   <button disabled={blocked} aria-pressed={mode==='surface'} onClick={()=>{setMode('surface');setMessage(t('Click the surface to draw on.','سطحی را که می‌خواهی رویش ترسیم کنی کلیک کن.'));}}>{t('Select surface / Polyline','انتخاب سطح / پلی‌لاین')}</button>
   <button disabled={blocked||mode!=='draw'} aria-pressed={arcMode} onClick={()=>{setArcMode(!arcMode);arcMid.current=null;setMessage(t('Arc: click a point on the curve, then its end.','قوس: یک نقطهٔ روی قوس و سپس انتهای آن را بزن.'));}}>{arcMode?t('Line','خط'):t('Arc · three points','قوس سه‌نقطه‌ای')}</button>
   <button disabled={blocked||draft.length<3||mode!=='draw'} onClick={closeDraft}>{t('Close profile','بستن مسیر')}</button>
   <button disabled={blocked} aria-pressed={mode==='push'} onClick={resumePush}>{t('Push / Pull · drag','حجم‌سازی با کشیدن')}</button>
   <button disabled={blocked} aria-pressed={mode==='paint'} onClick={()=>{setMode('paint');setMessage(t('Choose material and click a solid face.','متریال را انتخاب کن و روی وجه حجم کلیک کن.'));}}>{t('Paint face','رنگ و متریال با کلیک')}</button>
   <button onClick={()=>{setMode('camera');setDrawing(false);}}>{t('Camera / cancel','دوربین / لغو')}</button>
  </div>
  <p>{t('Select a surface → click points → close the profile → drag to create volume.','سطح را انتخاب کن ← نقاط را کلیک کن ← مسیر را ببند ← با کشیدن حجم بده.')}</p>
  <label>{t('Material','متریال')}<select value={material} onChange={e=>{setMaterial(e.target.value);setColor(SOLID_MATERIALS[e.target.value].color);}}>{Object.keys(SOLID_MATERIALS).map((kind,i)=><option key={kind} value={kind}>{fa?['رنگ','گچ','چوب','تایل','شیشه','فلز'][i]:kind}</option>)}</select><input aria-label={t('Paint color','رنگ متریال')} type="color" value={color} onChange={e=>setColor(e.target.value)}/></label>
  <output>{t('Height','ارتفاع')} {height} m</output>
  <details><summary>{t('Dimensions & advanced editing','اندازه‌ها و ویرایش پیشرفته')}</summary>
  <label>{t('Modeled objects','حجم‌های ساخته‌شده')}<select value={selected} disabled={blocked} onChange={e=>load(e.target.value)}><option value="">{t('New solid','حجم جدید')}</option>{models.map(a=><option key={a.id} value={a.id}>{a.customModelName} {a.componentId?'◇':''}</option>)}</select></label>
  <label>{t('Name','نام')}<input value={name} onChange={e=>setName(e.target.value)}/></label>
  <p>{t('Metres. Each line is X Y and optional signed arc bulge. 0 is straight, ±0.414214 is a quarter circle, ±1 is a semicircle. Change the sign to reverse the arc.','واحد متر است. هر سطر X Y و مقدار قوس اختیاری است. صفر خط صاف، ±۰٫۴۱۴۲۱۴ ربع‌دایره و ±۱ نیم‌دایره است. علامت قوس جهت آن را معکوس می‌کند.')}</p>
  <textarea aria-label={t('Polyline points','نقاط پلی‌لاین')} rows={7} value={path} disabled={blocked} onChange={e=>setPath(e.target.value)} dir="ltr"/>
  <div><button disabled={blocked} onClick={()=>{setSelected('');setPath('');setMaterials({});setDrawing(true);setMode('surface');}}>{t('Draw on floor','ترسیم روی کف')}</button><button disabled={blocked} onClick={closeDraft}>{t('Finish path','پایان مسیر')}</button><button disabled={blocked} onClick={()=>setPath(value=>value.trim().split('\n').slice(0,-1).join('\n'))}>{t('Remove last point','حذف آخرین نقطه')}</button></div>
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
  <button disabled={blocked||drawing} onClick={()=>{try{commit({kind:'save',id:selected||crypto.randomUUID(),name,...position,solid:{path:parseSolidPath(path),height:Number(height),materials,...(surface?{frame:surface.frame}:{})}});}catch(e){setMessage(e.message);}}}>{t('Create / update solid','ساخت / ذخیرهٔ حجم')}</button>
  <div><button disabled={blocked||!selected} onClick={()=>commit({kind:'copy',id:selected,newId:crypto.randomUUID(),dx:1,dy:0})}>{t('Copy +1m X','کپی یک متر در X')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'copy',id:selected,newId:crypto.randomUUID(),component:true,componentId:crypto.randomUUID(),dx:1,dy:0})}>{t('Create linked component','ساخت کامپوننت پیوندی')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'unique',id:selected})}>{t('Make unique','مستقل کردن کامپوننت')}</button><button disabled={blocked||!selected} onClick={()=>commit({kind:'remove',id:selected})}>{t('Delete solid','حذف حجم')}</button></div>
  <div data-revision={revision}><button disabled={blocked||!history.current.length} onClick={()=>commit(null,'undo')}>{t('Undo','برگشت')}</button><button disabled={blocked||!redo.current.length} onClick={()=>commit(null,'redo')}>{t('Redo','دوباره')}</button></div>
  </details>
  {message&&<p role="status">{message}</p>}
 </section>;
}
