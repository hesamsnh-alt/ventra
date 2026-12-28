// Read only straight planar entities from the DXF ENTITIES section.
// No block expansion, inferred scale, invented openings, or priced geometry.
function readIRDrawing(raw,mm){
 if(![1,10,1000].includes(mm)||!raw||raw.length>4000000||raw.includes('\0'))throw Error('DXF متنی و واحد نقشه را بررسی کنید.')
 const lines=raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/),out=[],skip={}
 let active=false,entity=null,ended=false
 function flush(){
 if(!active||!entity)return
 const {type,pairs}=entity
 const all=k=>pairs.filter(([key])=>key===k).map(x=>x[1])
 const one=k=>all(k)[0]
 const val=k=>Number(one(k))
 const discard=()=>{skip[type]=(skip[type]||0)+1}
 if(!['LINE','LWPOLYLINE'].includes(type)||all(42).some(n=>Number(n)!==0)||[210,220].some(k=>one(k)!=null&&val(k)!==0)||one(230)!=null&&val(230)!==1)return discard()
 if(type==='LINE'&&Number(one(30)||0)!==Number(one(31)||0))return discard()
 const xs=type==='LINE'?[one(10),one(11)]:all(10),ys=type==='LINE'?[one(20),one(21)]:all(20)
 if(xs.length!==ys.length||xs.length<2||type==='LWPOLYLINE'&&val(90)!==xs.length||[...xs,...ys].some(x=>!x||!Number.isFinite(Number(x))))return discard()
 const pts=xs.map((x,i)=>[Number(x)*mm/1000,Number(ys[i])*mm/1000])
 const closed=type==='LWPOLYLINE'&&!!(val(70)&1)
 let length=0,area=0
 for(let i=0;i<pts.length;i++){
 let [x,y]=pts[i],[a,b]=pts[(i+1)%pts.length]
 if(i<pts.length-1||closed)length+=Math.hypot(x-a,y-b)
 area+=(x-pts[0][0])*(b-pts[0][1])-(y-pts[0][1])*(a-pts[0][0])
 }
 if(!(length>0&&length<1e8))return discard()
 out.push({type,layer:one(8)||'0',handle:one(5)||String(out.length+1),length,area:closed?Math.abs(area)/2:null})
 }
 for(let i=0;i+1<lines.length;i+=2){
 const k=Number(lines[i].trim()),v=lines[i+1].trim()
 if(k===0){
 flush();entity=null
 if(v==='ENDSEC'&&active){ended=true;break}
 if(v==='SECTION'){active=false;continue}
 if(active)entity={type:v,pairs:[]}
 }else if(k===2&&!entity&&v==='ENTITIES')active=true
 else if(entity)entity.pairs.push([k,v])
 }
 if(!ended||!out.length)throw Error('هندسه خطی قابل بررسی پیدا نشد یا فایل ناقص است.')
 return {out,skip}
}
let dxfIR=null
function clearDrawingIR(){dxfIR=null;$('drawingChoices').innerHTML='';$('drawingInfo').textContent='';$('drawingFile').value=''}
$('drawingFile').onchange=()=>{dxfIR=null;$('drawingChoices').innerHTML='';$('drawingInfo').textContent=''}
$('drawingScale').onchange=$('drawingFile').onchange
$('readDXF').onclick=async()=>{
 const f=$('drawingFile').files[0],scale=Number(v('drawingScale')),project=p.id
 if(!f||f.size>4000000||!scale)return alert('فایل DXF متنی تا ۴ مگابایت و واحد واقعی نقشه را مشخص کنید.')
 try{
 const raw=await f.text()
 if(project!==p?.id||f!==$('drawingFile').files[0]||scale!==Number(v('drawingScale')))return
 const {out,skip}=readIRDrawing(raw,scale)
 dxfIR={out,name:f.name,scale,project}
 $('drawingInfo').textContent=out.length+' ردیف قابل بررسی. پردازش نشده: '+(Object.entries(skip).map(([k,n])=>k+' × '+n).join('، ')||'ندارد')
 $('drawingChoices').innerHTML=out.map((x,i)=>opt(i,x.layer+' • '+x.handle+' • '+x.length.toFixed(3)+' متر'+(x.area?' • '+x.area.toFixed(3)+' مترمربع':''))).join('')
 }catch(e){alert(e.message)}
}
$('transferDXF').onclick=()=>{
 if(!dxfIR||dxfIR.project!==p.id)return alert('ابتدا نقشه را بررسی کنید.')
 const row=dxfIR.out[v('drawingChoices')],choice=options[v('choice')]
 const q=choice?.unit==='m'?row.length:choice?.unit==='m2'?row.area:null
 if(!q||q<0.000001)return alert('برای طول ردیف متری و برای سطح بسته ردیف مترمربعی انتخاب کنید.')
 $('qty').value=q.toFixed(6)
 $('evidence').value=[dxfIR.name,row.type,row.layer,'#'+row.handle,dxfIR.scale+' mm/unit',choice.unit].join(' • ')
}
