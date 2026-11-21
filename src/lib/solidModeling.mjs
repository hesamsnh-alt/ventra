import {arc3,at,validPolygon,polygonArea} from './planStudio/geometry.mjs';
import {parallelLines} from './planStudio/sections.mjs';

export const SOLID_MATERIALS={
 paint:{color:'#d7cfc2',roughness:.55},plaster:{color:'#eee9df',roughness:.95},
 wood:{color:'#a8794c',roughness:.38},tile:{color:'#ddd8cf',roughness:.2},
 glass:{color:'#b8dce5',roughness:.06,transparent:true,opacity:.3},metal:{color:'#b6bbc1',roughness:.22,metalness:.9},
};
const fail=message=>{throw Error(message);};
const number=(n,label)=>{const v=Number(n);if(!Number.isFinite(v)||Math.abs(v)>10000)fail(`Invalid ${label} / مقدار نامعتبر`);return v;};
export function parseSolidPath(text){
 const rows=text.trim().split(/\n|;/).filter(s=>s.trim());
 if(rows.length<3||rows.length>128)fail('Use 3–128 points. / بین ۳ تا ۱۲۸ نقطه وارد کن.');
 return rows.map(row=>{const parts=row.trim().split(/[ ,]+/);if(parts.length<2||parts.length>3)fail('Each line: X Y [arc bulge]. / هر سطر: X Y و مقدار قوس اختیاری');return {x:number(parts[0],'X'),y:number(parts[1],'Y'),bulge:parts.length===3?number(parts[2],'arc'):0};});
}
// Signed bulge is tan(sweep/4), assigned to the edge starting at this vertex.
export function sampleSolidPath(path){
 if(!Array.isArray(path)||path.length<3||path.length>128)fail('Use 3–128 profile vertices.');
 const points=[];
 for(let i=0;i<path.length;i++){
  const a=path[i],b=path[(i+1)%path.length],bulge=a.bulge||0;
  points.push({x:a.x,y:a.y,edge:i});
  if(Math.abs(bulge)<1e-8)continue;
  if(Math.abs(bulge)>4)fail('Arc bulge must be between -4 and 4. / مقدار قوس بین منفی ۴ و ۴');
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d<1e-6)fail('Arc endpoints overlap. / دو سر قوس یکی است.');
  const mid={x:(a.x+b.x)/2+dy*bulge/2,y:(a.y+b.y)/2-dx*bulge/2};
  const curve=arc3(a,mid,b),steps=Math.max(4,Math.ceil(Math.abs(curve.sweep)*16));
  for(let j=1;j<steps;j++)points.push({...at({...curve,type:'arc'},j/steps),edge:i});
 }
 if(!validPolygon(points)||polygonArea(points)<1e-6)fail('Close a non-intersecting profile. / مسیر بسته نباید تقاطع داشته باشد.');
 return points;
}
export function offsetSolidPath(path,distance){
 const points=sampleSolidPath(path),value=number(distance,'offset');
 if(!value)return path;
 const options=parallelLines(points,Math.abs(value)*2,true);
 const original=polygonArea(points);
 const candidate=options.find(e=>value>0?polygonArea(e.points)>original:polygonArea(e.points)<original);
 if(!candidate||!validPolygon(candidate.points))fail('Offset collapses this profile. / آفست در این مسیر جا نمی‌شود.');
 return candidate.points.map(p=>({...p,bulge:0}));
}
export function validateSolid(input){
 const path=input.path.map(p=>({x:number(p.x,'X'),y:number(p.y,'Y'),bulge:number(p.bulge||0,'arc')}));
 const points=sampleSolidPath(path),height=number(input.height,'height');
 if(Math.abs(height)<.001||Math.abs(height)>100)fail('Height must be 0.001–100 m, positive or negative. / ارتفاع مثبت یا منفی تا ۱۰۰ متر');
 const materials={};
 for(const [face,mat] of Object.entries(input.materials||{})){
  if(!['top','bottom','sides',...path.map((_,i)=>`edge-${i}`)].includes(face)||!SOLID_MATERIALS[mat.kind]||!/^#[0-9a-f]{6}$/i.test(mat.color))fail('Invalid face material.');
  materials[face]={kind:mat.kind,color:mat.color};
 }
 if(input.frame){
  const {u,v,n}=input.frame,vectors=[u,v,n];
  if(vectors.some(p=>!p||['x','y','z'].some(k=>!Number.isFinite(p[k]))||Math.abs(Math.hypot(p.x,p.y,p.z)-1)>1e-5))fail('Invalid drawing plane.');
  const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
  if(Math.abs(dot(u,v))+Math.abs(dot(u,n))+Math.abs(dot(v,n))>1e-5)fail('Invalid drawing plane.');
 }
 return {...input,path,points,height,materials};
}
export function applySolidEdit(scene,edit){
 const next=structuredClone(scene),assets=next.assets||(next.assets=[]);
 const original=assets.find(a=>a.id===edit.id&&a.solidModel);
 if(edit.kind==='remove'){if(!original)fail('Select a modeled object.');next.assets=assets.filter(a=>a.id!==edit.id);return next;}
 if(edit.kind==='unique'){if(!original)fail('Select a component.');delete original.componentId;return next;}
 if(edit.kind==='copy'){
  if(!original)fail('Select a modeled object.');
  if(!edit.newId||assets.some(a=>a.id===edit.newId))fail('Choose a unique object identity.');
  const copy=structuredClone(original);copy.id=edit.newId;copy.xMeters+=number(edit.dx??1,'X');copy.yMeters+=number(edit.dy??0,'Y');
  if(edit.component){original.componentId ||= edit.componentId;copy.componentId=original.componentId;}
  assets.push(copy);return next;
 }
 if(edit.kind!=='save')fail('Unknown modeling operation.');
 if(!edit.id||!original&&assets.some(a=>a.id===edit.id))fail('Choose a unique object identity.');
 const solid=validateSolid(edit.solid),xs=solid.points.map(p=>p.x),ys=solid.points.map(p=>p.y);
 const asset={id:edit.id,type:'cabinet',userPlaced:true,customModelName:edit.name||'Modeled solid',
  xMeters:number(edit.x,'X'),yMeters:number(edit.y,'Y'),zMeters:number(edit.z||0,'Z'),rotation:number(edit.rotation||0,'rotation'),
  width:Math.max(...xs)-Math.min(...xs),depth:Math.max(...ys)-Math.min(...ys),height:Math.abs(solid.height),solidModel:solid};
 if(original){
  asset.componentId=original.componentId;
  Object.assign(original,asset);
  if(original.componentId)for(const sibling of assets.filter(a=>a.id!==original.id&&a.componentId===original.componentId))Object.assign(sibling,{solidModel:structuredClone(solid),width:asset.width,depth:asset.depth,height:asset.height});
 }else assets.push(asset);
 return next;
}

export function buildSolidMeshes(THREE,asset,roomWidth,roomDepth){
 const solid=validateSolid(asset.solidModel),points=solid.points;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const shape=new THREE.Shape();points.forEach((p,i)=>shape[i?'lineTo':'moveTo'](p.x-cx,p.y-cy));shape.lineTo(points[0].x-cx,points[0].y-cy);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:Math.abs(solid.height),amount:Math.abs(solid.height),bevelEnabled:false,steps:1});
 const faces=['bottom','top','sides',...solid.path.map((_,i)=>`edge-${i}`)];
 const materials=faces.map(face=>{
  const spec=solid.materials[face]||solid.materials.sides||{kind:'plaster',color:'#eee9df'},preset=SOLID_MATERIALS[spec.kind];
  const config={color:spec.color,side:THREE.DoubleSide,transparent:!!preset.transparent,opacity:preset.opacity??1,depthWrite:!preset.transparent};
  const material=THREE.MeshStandardMaterial?new THREE.MeshStandardMaterial({...config,roughness:preset.roughness,metalness:preset.metalness||0}):new THREE.MeshPhongMaterial({...config,shininess:(1-preset.roughness)*100});
  if(['wood','tile','plaster'].includes(spec.kind)&&typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');
   if(ctx){
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);ctx.strokeStyle=spec.kind==='tile'?'#a8a8a8':'#b5a79a';
    if(spec.kind==='tile'){ctx.lineWidth=3;ctx.strokeRect(0,0,128,128);}
    if(spec.kind==='wood')for(let i=0;i<32;i++){ctx.beginPath();ctx.moveTo(i*4,0);for(let y=0;y<=128;y+=4)ctx.lineTo(i*4+Math.sin(y*.08+i)*1.8,y);ctx.stroke();}
    if(spec.kind==='plaster')for(let i=0;i<2000;i++){ctx.fillStyle=i%2?'#eeeeee':'#dddddd';ctx.fillRect((i*37)%128,(i*71+Math.floor(i/128)*13)%128,1,1);}
    const texture=new THREE.Texture(canvas);texture.needsUpdate=true;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2,2);material.map=texture;material.bumpMap=texture;material.bumpScale=.001;
   }
  }
  return material;
 });
 const sideIndex=(x,y)=>{
  let best=Infinity,index=2;
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],dx=b.x-a.x,dy=b.y-a.y;
   const t=Math.max(0,Math.min(1,((x+cx-a.x)*dx+(y+cy-a.y)*dy)/(dx*dx+dy*dy)));
   const distance=Math.hypot(x+cx-a.x-t*dx,y+cy-a.y-t*dy);
   if(distance<best){best=distance;index=3+a.edge;}
  }
  return index;
 };
 // Stable material slots for both current buffer geometry and the legacy renderer.
 if(geometry.faces){
  geometry.computeFaceNormals();for(const face of geometry.faces){
   const a=geometry.vertices[face.a],b=geometry.vertices[face.b],c=geometry.vertices[face.c];
   face.materialIndex=face.normal.z>.5?1:face.normal.z<-.5?0:sideIndex((a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3);
  }
 }else{
  geometry.clearGroups();const normals=geometry.attributes.normal,total=geometry.index?.count??normals.count;
  for(let i=0;i<total;i+=3){
   const indices=[i,i+1,i+2].map(k=>geometry.index?geometry.index.getX(k):k),n=normals.getZ(indices[0]),position=geometry.attributes.position;
   const x=indices.reduce((sum,j)=>sum+position.getX(j),0)/3,y=indices.reduce((sum,j)=>sum+position.getY(j),0)/3;
   geometry.addGroup(i,3,n>.5?1:n<-.5?0:sideIndex(x,y));
  }
 }
 const mesh=new THREE.Mesh(geometry,THREE.MeshFaceMaterial?new THREE.MeshFaceMaterial(materials):materials);
 mesh.position.set(asset.xMeters-roomWidth/2,asset.yMeters-roomDepth/2,(asset.zMeters||0)+Math.min(0,solid.height));
 if(solid.frame){
  const {u,v,n}=solid.frame,matrix=new THREE.Matrix4();
  matrix.set(u.x,v.x,n.x,0,u.y,v.y,n.y,0,u.z,v.z,n.z,0,0,0,0,1);
  mesh.quaternion.setFromRotationMatrix(matrix);
  mesh.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(asset.rotation||0)*Math.PI/180));
  mesh.position.set(asset.xMeters-roomWidth/2+u.x*cx+v.x*cy+n.x*Math.min(0,solid.height),asset.yMeters-roomDepth/2+u.y*cx+v.y*cy+n.y*Math.min(0,solid.height),(asset.zMeters||0)+u.z*cx+v.z*cy+n.z*Math.min(0,solid.height));
 }else mesh.rotation.z=(asset.rotation||0)*Math.PI/180;
 mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.userData={assetId:asset.id,solidModel:true,ventraType:'schematic_solid',originalVentraType:asset.type,schematic:true};return [mesh];
}
