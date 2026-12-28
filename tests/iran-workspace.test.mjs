import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
test('IR studio and dashboard isolate storage and cloud transfer',()=>{
 const studio=read('src/app/plan-studio/IranStudio.jsx')
 assert.match(studio,/iranStorage.mjs/)
 assert.match(studio,/transfer\(exportDXF\(doc\)/)
 assert.doesNotMatch(studio+read('src/app/dashboard/iran/page.js')+read('src/app/plan-studio/IranHistory.jsx'),/supabase|ventra-plan-studio:last|PlanProjectTransfer|planStudio\/storage.mjs/)
 assert.match(read('src/lib/planStudio/iranStorage.mjs'),/ventra-ir-plan-studio-v1/)
})
test('Iran tabs reject foreign frames, keep existing project and open estimates',()=>{
 const events={},elements={},parent={postMessage(d){parent.message=d}},location={search:'?workspace=1',origin:'https://preview.test'}
 const $=key=>elements[key]??={style:{},after(){},querySelector(){return $('manual')}}
 const window={parent,addEventListener:(k,v)=>events[k]=v,scrollTo(){}}
 const document={body:$('body'),querySelector:$,querySelectorAll:()=>[{}, {}, {}],createElement:()=>({})}
 const ctx={document,location,window,parent,$,URLSearchParams,catalogCounts:()=>'',data:{projects:[]},p:null}
 vm.runInNewContext(read('public/iran/workspace.js'),ctx)
 events['iran-project']()
 ctx.p={id:'IR1'};ctx.data.projects.push(ctx.p);events['iran-project']()
 assert.equal(parent.message.created,true)
 const evt={origin:location.origin,source:parent,data:{channel:'ventra-ir',action:'boq'}}
 events.message({...evt,origin:'https://other.test'});assert.equal($('work').hidden,true)
 events.message(evt);assert.equal($('boq').open,true);assert.equal($('work').hidden,false)
})
