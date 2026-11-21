import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import LEGACY from 'three-test';
import {parseSolidPath,sampleSolidPath,offsetSolidPath,applySolidEdit,buildSolidMeshes} from '../src/lib/solidModeling.mjs';
import {polygonArea} from '../src/lib/planStudio/geometry.mjs';
const path=parseSolidPath('-1 -1\n1 -1\n1 1\n-1 1');
const scene={width:10,depth:8,walls:[{id:'wall'}],assets:[]};
const save={kind:'save',id:'solid',name:'QA',x:3,y:2,z:1,rotation:30,solid:{path,height:2,materials:{top:{kind:'glass',color:'#bbddee'},sides:{kind:'wood',color:'#a8794c'}}}};
test('signed arcs produce opposite geometry and inward offsets shrink concave profiles',()=>{
 const curved=path.map(p=>({...p}));curved[2].bulge=-.414214;
 const inward=sampleSolidPath(curved);assert.ok(polygonArea(inward)<4);
 curved[2].bulge=.414214;assert.ok(polygonArea(sampleSolidPath(curved))>4);
 assert.ok(polygonArea(sampleSolidPath(offsetSolidPath(path,-.1)))<4);
 assert.ok(polygonArea(sampleSolidPath(offsetSolidPath(path,.1)))>4);
 assert.throws(()=>parseSolidPath('0 0\n1 1'));
 assert.throws(()=>sampleSolidPath(parseSolidPath('0 0\n2 2\n0 2\n2 0')));
});
test('components share geometry and materials while retaining placement; unique breaks link',()=>{
 const a=applySolidEdit(scene,save),b=applySolidEdit(a,{kind:'copy',id:'solid',newId:'copy',component:true,componentId:'component',dx:2});
 const c=applySolidEdit(b,{...save,solid:{...save.solid,height:-3}});
 assert.equal(c.assets[1].solidModel.height,-3);assert.equal(c.assets[1].xMeters,5);assert.deepEqual(c.walls,scene.walls);assert.equal(scene.assets.length,0);
 const unique=applySolidEdit(c,{kind:'unique',id:'copy'}),updated=applySolidEdit(unique,save);
 assert.equal(updated.assets[1].solidModel.height,-3);
 assert.throws(()=>applySolidEdit(a,{...save,solid:{...save.solid,height:0}}));
});
for(const [name,engine] of [['current',THREE],['legacy',LEGACY]])test(name+' renderer creates actual positive and negative extrusion with face materials',()=>{
 for(const height of [2,-2]){
  const asset=applySolidEdit(scene,{...save,solid:{...save.solid,height}}).assets[0];
  const [mesh]=buildSolidMeshes(engine,asset,10,8);mesh.geometry.computeBoundingBox();
  assert.equal(mesh.geometry.boundingBox.max.z,2);assert.equal(mesh.position.z,height<0?-1:1);
  const materials=mesh.material.materials||mesh.material;assert.equal(materials.length,7);assert.equal(materials[1].transparent,true);assert.equal(materials[2].transparent,false);
  mesh.geometry.dispose();materials.forEach(m=>m.dispose());
 }
});
test('a selected vertical drawing plane extrudes along its normal and retains its elevation',()=>{
 const frame={u:{x:1,y:0,z:0},v:{x:0,y:0,z:1},n:{x:0,y:-1,z:0}};
 const asset=applySolidEdit(scene,{...save,rotation:0,solid:{...save.solid,frame}}).assets[0];
 const [mesh]=buildSolidMeshes(THREE,asset,10,8);mesh.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(mesh);
 assert.ok(Math.abs(bounds.min.z)<1e-6);assert.ok(Math.abs(bounds.max.z-2)<1e-6);
 assert.ok(Math.abs(bounds.max.y-bounds.min.y-2)<1e-6);
 assert.throws(()=>buildSolidMeshes(THREE,{...asset,solidModel:{...asset.solidModel,frame:{...frame,n:frame.u}}},10,8));
});
