import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as solid from '../src/lib/solidModeling.mjs';
import * as geometry from '../src/lib/planStudio/geometry.mjs';
const require=createRequire(import.meta.url);
async function panel(){
 const {transform,loadBindings}=require('next/dist/build/swc');await loadBindings();
 const compiled=await transform(readFileSync('src/app/projects/[id]/SolidModelingPanel.jsx','utf8'),{filename:'SolidModelingPanel.jsx',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
 let cursor=0,effects=[],tool,scene={width:10,depth:8,walls:[],assets:[]},count=0;
 const states=[],jsx={jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})};
 const react={useState:initial=>{const i=cursor++;if(!(i in states))states[i]=initial;return [states[i],value=>{states[i]=typeof value==='function'?value(states[i]):value;}];},useRef:initial=>{const i=cursor++;return states[i]||=( {current:initial});},useEffect:fn=>effects.push(fn)};
 const sandbox={window:{addEventListener(){},removeEventListener(){}},exports:{},crypto:{randomUUID:()=>`id-${++count}`},require:id=>id==='react'?react:id==='react/jsx-runtime'?jsx:id==='@/lib/solidModeling.mjs'?solid:id==='@/lib/planStudio/geometry.mjs'?geometry:require(id)};
 vm.createContext(sandbox);vm.runInContext(compiled.code,sandbox);
 const plane={origin:{x:2,y:3,z:1},frame:{u:{x:1,y:0,z:0},v:{x:0,y:0,z:1},n:{x:0,y:-1,z:0}}};
 let hit=plane;
 const renderer={setFurnitureTool:value=>tool=value,pickModelingSurface:()=>hit,pointOnModelingSurface:e=>({x:e.x,y:e.y}),showModelingPreview(){},clearModelingPreview(){},modelingDragDistance:(_plane,start,e)=>(start.y-e.clientY)/100};
 const getRenderer=()=>renderer;
 const render=()=>{cursor=0;effects=[];const tree=sandbox.exports.default({scene,onCommit:async(next,expected)=>{assert.equal(expected,scene);scene=next;},getRenderer,disabled:false,fa:false});effects.forEach(fn=>fn());return tree;};
 const nodes=(tree,type)=>{const out=[];function walk(node){if(Array.isArray(node))node.forEach(walk);else if(node&&typeof node==='object'){if(node.type===type)out.push(node);walk(node.props?.children);}}walk(tree);return out;};
 const text=node=>Array.isArray(node)?node.map(text).join(''):typeof node==='string'?node:node&&typeof node==='object'?text(node.props?.children):'';
 const button=(tree,label)=>nodes(tree,'button').find(n=>text(n).includes(label));
 const click=async(point,event={clientX:0,clientY:0})=>{const data=tool.start(null,point,event);await tool.commit(point,data,false,event);};
 return {render,button,nodes,click,setHit:value=>{hit=value;},getTool:()=>tool,getScene:()=>scene};
}
test('actual modeling panel selects a vertical face, closes a mouse polyline and extrudes by dragging',async()=>{
 const ui=await panel();let tree=ui.render();ui.button(tree,'Select surface').props.onClick();tree=ui.render();
 await ui.click({x:0,y:0});tree=ui.render();
 for(const point of [{x:0,y:0},{x:2,y:0},{x:2,y:2},{x:0,y:2},{x:0,y:0}]){await ui.click(point);tree=ui.render();}
 const tool=ui.getTool(),start={clientX:100,clientY:200},data=tool.start(null,{x:1,y:1},start);
 tool.preview({x:1,y:1},data,{clientX:100,clientY:50});tree=ui.render();
 await tool.commit({x:1,y:1},data,true,{clientX:100,clientY:50});
 const asset=ui.getScene().assets[0];assert.ok(asset);assert.equal(asset.solidModel.height,1.5);assert.equal(asset.solidModel.path.length,4);assert.equal(asset.solidModel.frame.n.y,-1);assert.equal(asset.zMeters,1);
 tree=ui.render();ui.button(tree,'Paint face').props.onClick();tree=ui.render();
 ui.setHit({assetId:asset.id,materialIndex:1});await ui.click({x:0,y:0});
 assert.equal(ui.getScene().assets[0].solidModel.materials.top.kind,'plaster');
 tree=ui.render();ui.button(tree,'Select object').props.onClick();tree=ui.render();
 ui.setHit({assetId:asset.id});await ui.click({x:0,y:0});tree=ui.render();
 assert.ok(ui.nodes(tree,'select').some(n=>n.props.value===asset.id));
});
