const msg=document.querySelector('#statusIR')
let py,storeIR
function disk(mode,fn){
 return new Promise((resolve,reject)=>{
 const tx=storeIR.transaction('files',mode)
 const request=fn(tx.objectStore('files'))
 tx.oncomplete=()=>resolve(request.result)
 tx.onabort=()=>reject(tx.error)
 })
}
async function bootIR(){
 storeIR=await new Promise((resolve,reject)=>{
 const req=indexedDB.open('ventra-iran-sqlite-v1',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 })
 py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'})
 await py.loadPackage('sqlite3')
 const file=async name=>{const r=await fetch('/iran/'+name,{cache:'no-store'});if(!r.ok)throw Error('asset');return new Uint8Array(await r.arrayBuffer())}
 py.FS.writeFile('Ventra-IR.sqlite',await file('Ventra-IR.sqlite'))
 py.FS.writeFile('costs.py',await file('costs.txt'))
 py.runPython(new TextDecoder().decode(await file('adapter.txt')))
 await start()
 msg.textContent='پیش‌نمایش ایران • داده‌ها فقط در همین مرورگر ذخیره می‌شوند. برای نگهداری یک کپی، فایل پشتیبان بگیرید.'
 $('backupIR').disabled=false
 $('mainIR').hidden=false
}
async function api(op,a={}){
 try{
 if(!navigator.locks)throw Error('HTTPS')
 return await navigator.locks.request('ventra-ir',async()=>{
 const saved=await disk('readonly',s=>s.get('db'))
 py.FS.writeFile('iran.local.sqlite',saved??py.FS.readFile('Ventra-IR.sqlite'))
 if(a.xlsx)await py.loadPackage('openpyxl')
 py.globals.set('input_ir',JSON.stringify({op,id:p?.id,...a}))
 const result=JSON.parse(py.runPython('run_ir(input_ir)'))
 if(result.error){alert(result.error);throw Error('input')}
 if(!saved||['start','new','save','approve','record','document'].includes(op)||a.confirm){
 const bytes=py.FS.readFile('iran.local.sqlite')
 await disk('readwrite',s=>s.put(bytes,'db'))
 }
 return result.value
 })
 }catch(e){if(e.message!=='input')msg.textContent='خطای اجرا یا ذخیره‌سازی • ثبت اطلاعات تأیید نشد.';throw e}
}
$('backupIR').onclick=async()=>{
 const bytes=await disk('readonly',s=>s.get('db'))
 if(!bytes)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.sqlite3'}))
 a.download='Ventra-IR-backup.sqlite';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
bootIR().catch(()=>{msg.textContent='بارگیری SQLite انجام نشد. اینترنت و اجازه ذخیره در مرورگر را بررسی کنید.'})
