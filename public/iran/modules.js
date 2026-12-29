const categoriesIR={'structure':'سازه','concrete':'بتن','masonry':'دیوارچینی','electrical':'برق','finishes':'نازک‌کاری','waterproof':'عایق‌کاری','labor':'دستمزد','equipment':'ماشین‌آلات','transport':'حمل','siteworks':'عملیات کارگاه','mechanical':'تأسیسات مکانیکی','professional':'خدمات مهندسی','kg':'کیلوگرم','tonne':'تن','m':'متر','m2':'مترمربع','m3':'مترمکعب','ea':'عدد','h':'ساعت','day':'روز','bag25':'کیسه ۲۵ کیلویی','bag50':'کیسه ۵۰ کیلویی','length4m':'شاخه ۴ متری','trip':'سرویس','tonne-km':'تن کیلومتر','unknown':'نامشخص','included':'مشمول','excluded':'جدا','material_only':'فقط مصالح','factory_gate':'درب کارخانه','market':'بازار','na':'نامرتبط'}
Object.assign(categoriesIR,{service:'خدمت',set:'مجموعه',lot:'مقطوع',litre:'لیتر','m2-month':'مترمربع در ماه',retail_ex_delivery:'خرده‌فروشی بدون حمل',warehouse:'انبار',ex_delivery:'جداگانه',labor_only:'فقط دستمزد',rental:'اجاره',exempt:'معاف',hour:'ساعت'})
const tr=x=>categoriesIR[x]||x
let journal=[]
const todayIR=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tehran'})
function setIR(){
 const k=v('kindIR')
 $('valueIR').hidden=!['هزینه','پرداخت','بودجه','پیشرفت'].includes(k)
 $('valueIR').placeholder=k==='پیشرفت'?'درصد پیشرفت':p?.display==='TOMAN'?'مبلغ به تومان':'مبلغ به ریال'
 $('attachmentIR').hidden=!['نقشه','عکس','مدرک'].includes(k)
 $('roomIR').hidden=k!=='اتاق'
 $('noteIR').placeholder=({'وظیفه':'مسئول و وضعیت انجام','مشخصات پروژه':'کارفرما، نشانی و مشخصات','مصالح':'برند، مقدار و تأمین‌کننده','پیشرفت':'مبنای اندازه‌گیری','اتاق':'شماره نقشه و طبقه'})[k]||'توضیحات و مرجع'
}
function docsIR(){
 $('versionsIR').innerHTML=state.snapshots.map((r,i)=>opt(i,'برآورد '+(i+1)+' • '+(r.total===null?'ناقص':amount(r.total,p.display)))).join('')
}
async function initIR(){
 $('panelIR').hidden=!p
 $('rowsIR').innerHTML='';$('summaryIR').textContent=''
 $('titleIR').value=$('valueIR').value=$('noteIR').value=$('attachmentIR').value=$('partyIR').value=$('refIR').value=$('sizeIR').value=$('percentIR').value=''
 $('dayIR').value=$('issuedIR').value=todayIR()
 for(let k of ['qty','evidence','rate','source','scope','reason','file','tax','delivery','lenIR','widthIR','heightIR','roomL','roomW','roomH'])$(k).value=''
 if(!p)return
 setIR();docsIR();await syncIR()
}
async function syncIR(){
 const id=p.id,rs=await api('records')
 if(id!==p?.id)return
 journal=rs
 const of=k=>rs.filter(x=>x.kind===k),sum=k=>of(k).reduce((s,x)=>s+BigInt(x.amount),0n)
 const budget=of('بودجه')[0]?.amount,spent=sum('هزینه'),last=state.snapshots.at(-1)
 $('summaryIR').innerHTML=[['پروژه',of('مشخصات پروژه')[0]?.title||id.slice(0,6)],['آخرین برآورد',last?.total==null?'تکمیل نشده':amount(last.total,p.display)],['هزینه ثبت‌شده',of('هزینه').length?amount(spent,p.display):'ثبت نشده'],['پرداخت',of('پرداخت').length?amount(sum('پرداخت'),p.display):'ثبت نشده'],['مانده بودجه',budget?amount(BigInt(budget)-spent,p.display):'بودجه ثبت نشده'],['پیشرفت',of('پیشرفت').length?of('پیشرفت')[0].pct+'٪':'ثبت نشده']].map(([k,x])=>'<div><small>'+k+'</small><b>'+esc(x)+'</b></div>').join('')
 showIR()
}
function showIR(){
 const rows=journal.filter(x=>(!v('filterIR')||x.kind===v('filterIR'))&&(!v('fromIR')||x.day>=v('fromIR'))&&(!v('toIR')||x.day<=v('toIR'))).sort((a,b)=>b.day.localeCompare(a.day))
 $('rowsIR').innerHTML=rows.map(x=>'<article><small>'+fa(x.day)+' · '+esc(x.kind)+' · '+x.seq+'</small><strong>'+esc(x.title)+'</strong> '+(x.amount?amount(x.amount,p.display):'')+' '+(x.pct?esc(x.pct)+'٪':'')+'<div>'+esc(x.note)+'</div>'+(x.file?'<a download="IR-'+x.seq+'.'+x.mime.split('/')[1]+'" href="data:'+x.mime+';base64,'+x.file+'">دریافت پیوست</a>':'')+(x.version!=null?'<button onclick="printIR('+x.seq+')">مشاهده سند</button>':'')+(x.dims?roomIR(x):'')+'</article>').join('')||'هنوز رکوردی در این بازه وجود ندارد.'
}
function roomIR(x){
 let [l,w,h]=x.dims.map(Number),scale=140/Math.max(l,w,h)
 return '<p>کف '+esc(x.floor)+' مترمربع · دیوار ناخالص '+esc(x.walls)+' مترمربع · حجم '+esc(x.volume)+' مترمکعب</p><div class="sceneIR"><div style="transform:rotateX(60deg) rotateZ(35deg);transform-style:preserve-3d;width:'+l*scale+'px;height:'+w*scale+'px;background:#cfb58d"><div style="position:absolute;bottom:100%;transform-origin:bottom;transform:rotateX(-90deg);width:100%;height:'+h*scale+'px;background:#8dc2b7"></div><div style="position:absolute;right:100%;transform-origin:right;transform:rotateY(90deg);height:100%;width:'+h*scale+'px;background:#478597"></div></div></div><input aria-label="چرخش اتاق" type="range" min="0" max="360" value="35" oninput="this.previousElementSibling.firstElementChild.style.transform=\'rotateX(60deg) rotateZ(\'+this.value+\'deg)\'">'
}
$('kindIR').onchange=setIR
for(let k of ['filterIR','fromIR','toIR'])$(k).onchange=showIR
$('filterIR').innerHTML=opt('','همه فعالیت‌ها')+$('kindIR').innerHTML+$('docIR').innerHTML
$('submitIR').onclick=async()=>{
 const id=p.id
 let file=''
 if(!$('attachmentIR').hidden&&$('attachmentIR').files.length){
 let f=$('attachmentIR').files[0]
 if(f.size>2000000)return alert('حداکثر دو مگابایت')
 file=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(f)})
 }
 if(id!==p?.id)return
 await api('record',{kind:v('kindIR'),day:v('dayIR'),title:v('titleIR'),note:v('noteIR'),value:v('valueIR'),dims:['roomL','roomW','roomH'].map(v),file})
 for(let k of ['titleIR','noteIR','valueIR','attachmentIR','filterIR','fromIR','toIR'])$(k).value=''
 await syncIR()
}
$('docIR').onchange=()=>{$('percentIR').hidden=v('docIR')!=='صورت‌وضعیت'}
$('issueIR').onclick=async()=>{
 if(!v('versionsIR'))return alert('ابتدا یک برآورد کامل ثبت کنید.')
 const rs=await api('document',{kind:v('docIR'),version:v('versionsIR'),party:v('partyIR'),ref:v('refIR'),area:v('sizeIR'),pct:v('percentIR'),day:v('issuedIR')})
 await syncIR();printIR(rs[0].seq)
}
function printIR(seq){
 let x=journal.find(row=>row.seq===seq),r=state.snapshots[x.version]
 report(r,x)
 $('report').scrollIntoView()
}
$('measureIR').onclick=async()=>{
 if(!v('mapIR').trim())return alert('مرجع نقشه را وارد کنید');let dims=['lenIR','widthIR','heightIR'].map(v)
 if(!dims[1]&&dims[2])return alert('عرض را وارد کنید')
 dims=dims.filter(Boolean)
 let result=await api('measure',{dims,count:v('countIR'),deduct:v('deductIR')})
 $('resultIR').textContent=result.q+' '+tr(result.unit)
 if(options[v('choice')]?.unit!==result.unit)return alert('واحد انتخابی با نتیجه متره سازگار نیست. مقدار منتقل نشد.')
 $('qty').value=result.q;$('evidence').value=[v('mapIR'),dims.join(' × '),'تعداد '+v('countIR'),'کسر '+v('deductIR')].join(' • ')
}
