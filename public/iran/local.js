function catalogCounts(){
 const total=items.length,covered=items.filter(x=>x.offers.length).length
 return [total+' قلم',covered+' دارای مرجع',(total-covered)+' بدون مرجع'].join(' • ').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])
}
function matchRate(o,ref){
 if(v('area')&&(o.city||'-')!==v('area')||v('when')&&o.rate_date!==v('when'))return false
 let age=(Date.parse(ref)-Date.parse(o.rate_date))/86400000
 switch(v('statusFilter')){
 case 'dated':return age>=0&&age<7
 case 'exact':return !!o.rate_date
 case 'undated':return !o.rate_date
 case 'range':return o.low_irr!=null
 case 'local':return !!p&&o.city===p.city
 default:return true
 }
}
$('rfq').onclick=()=>{
 const pending=items.filter(i=>p?!state.approved.some(r=>r.code===i.code):!i.offers.length)
 const rows=[['کد','شرح','واحد','شهر','تاریخ مبنا','مشخصات','قیمت واحد ریال','مرجع','مالیات','حمل','تاریخ اعلام نرخ'],...pending.map(i=>[i.code,i.name_fa,tr(i.unit),p?regions[p.city]:'',fa(p?.basis||todayIR()),inquiryIR[i.code]||(i.specification==='Exact project spec required'?'تکمیل شود':i.specification),'','','','',''])]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='Ventra-IR-RFQ.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const latin=s=>String(s).replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)%16))
function jalaliToIso(input){
 const nums=latin(input.trim()).split(/[-/]/)
 if(nums.length!==3||nums.some(n=>!/^\d+$/.test(n)))return null
 const [y,m,d]=nums.map(Number)
 if(y<1300||y>1500||m<1||m>12||d<1||d>31)return null
 const fmt=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'})
 const offset=(m-1)*30+Math.min(m-1,6)+d-1
 for(let i=18;i<=23;i++){
 const dt=new Date(Date.UTC(y+621,2,i+offset))
 const parts=Object.fromEntries(fmt.formatToParts(dt).map(a=>[a.type,a.value]))
 if(+parts.year===y&&+parts.month===m&&+parts.day===d)return dt.toISOString().slice(0,10)
 }
 return null
}
document.querySelectorAll('input[type=date]').forEach(el=>{
 const b=document.createElement('button');b.type='button';b.textContent='شمسی';el.after(b)
 b.onclick=()=>{let s=prompt('تاریخ شمسی مانند ۱۴۰۵/۱۰/۰۷',fa(el.value||todayIR()));if(!s)return
 const iso=jalaliToIso(s);if(!iso)return alert('تاریخ شمسی معتبر نیست')
 el.value=iso;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
})
const inquiryIR={
 'IR-BACKFILL':'نوع خاک، درصد تراکم، ضخامت لایه و حمل',
 'IR-DEWATER':'دبی، هد، نوع پمپ، اپراتور و حداقل ساعت',
 'IR-CONCRETE-EXEC':'محل بتن‌ریزی، پمپ، کارگر و شمول ویبره',
 'IR-DECK':'ضخامت، وزن واقعی هر مترمربع مفید، برند و پوشش',
 'IR-FIREPROOF':'نوع سیستم، زمان مقاومت و ضخامت مصوب',
 'IR-MORTAR':'عیار سیمان، دانه‌بندی، محل تحویل و حجم',
 'IR-PLASTER-BASE':'ضخامت گچ و خاک، مصرف مصالح و پرت، جدا از اجرت',
 'IR-SCREED':'ضخامت کف، شیب و طرح اختلاط ملات',
 'IR-COMPACTOR':'نوع دستگاه، وزن، ساعت کار و حمل',
 'IR-UNLOAD':'نوع بار، بسته‌بندی، طبقه و وسیله تخلیه',
 'IR-CARPENTER':'نوع نجاری، ابزار و ساعات روز کاری',
 'IR-PLUMBER':'نوع شبکه، مهارت، ابزار و ساعات کار',
 'IR-SUPERVISOR':'شرح مسئولیت، ساعت حضور و شرایط قرارداد',
 'IR-DESIGN':'شهر، سال تعرفه، زیربنا، گروه و دامنه طراحی',
 'IR-SUPERVISION':'سال، شهر، گروه ساختمان، رشته و مدت نظارت',
 'IR-PERMIT':'منطقه، پلاک، کاربری، تراکم و برگه محاسبه شهرداری',
 'IR-INSURANCE':'نوع قرارداد، بیمه‌گذار، مدت و مبنای محاسبه',
 'IR-MOB':'شرایط کارگاه، مدت، اقلام و ضوابط پیمان'
}
function approvalText(r){
 const labels={country:'کشور',currency:'ارز',code:'کد',unit:'واحد',city:'شهر',rate_date:'تاریخ نرخ',rate:'مبلغ',source:'مرجع',scope:'شمول',tax:'مالیات',delivery:'حمل',reason:'دلیل',discipline:'رشته',year:'سال',chapter:'فصل',circular:'بخشنامه',description:'شرح',page:'صفحه',rules:'ضوابط'}
 return Object.entries(r).map(([k,x])=>(labels[k]||k)+' — '+(k==='rate'?amount(x||null,'IRR'):k==='city'?regions[x]:k==='rate_date'?fa(x):tr(x))).join('\n')
}
function moneyInputIR(){
 const s=latin(v('rate')).trim().replace('٫','.')
 if(v('rateMoney')==='IRR')return s
 if(!/^\d{1,23}(\.\d)?$/.test(s))throw Error('مبلغ تومان باید حداکثر یک رقم اعشار داشته باشد.')
 const [n,f='0']=s.split('.')
 return String(BigInt(n)*10n+BigInt(f))
}
function previewIR(r){
 return [r.entries.length+' ردیف جدید · '+r.duplicates+' تکراری',...r.comparison.map(x=>x.code+' · نرخ قبلی '+amount(x.previous,'IRR')+' · تغییر '+x.percent+'٪'+(x.flag?' · تغییر غیرعادی':'')),...r.entries.map(approvalText)].join('\n\n')
}
$('rateMoney').onchange=()=>{$('rate').value='';$('rate').placeholder=v('rateMoney')==='IRR'?'نرخ واحد به ریال':'نرخ واحد به تومان'}
$('check').onclick=()=>{
 try{
 const code=v('item')
 return preview({rows:[{code,country:'IR',currency:'IRR',unit:data.items[code].unit,city:p.city,rate_date:v('day'),rate:moneyInputIR(),...Object.fromEntries(['source','scope','reason','tax','delivery'].map(k=>[k,v(k)]))}]})
 }catch(e){alert(e.message)}
}
