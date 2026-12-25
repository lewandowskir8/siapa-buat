const assert=require('node:assert/strict');global.THREE=require('../vendor/three.min.js');
global.window={devicePixelRatio:1,addEventListener(){}};global.innerWidth=1280;global.innerHeight=720;
const canvas={width:512,height:96,getContext(){return {fillRect(){},strokeRect(){},fillText(){}}}};
global.document={createElement:()=>({...canvas})};
THREE.WebGLRenderer=class{constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}render(){}};
require('../src/models.js');
require('../src/world.js');const c=require('../cases/case-001.json'), w=new window.World({},c,{fov:72,quality:'medium'});
assert(!w.blocked(-30,3),'spawn is clear');assert(w.blocked(-30,-18),'back wall is solid');
const grid=.5,start=[Math.round(w.player.x/grid),Math.round(w.player.z/grid)],seen=new Set([start.join(',')]),q=[start];
for(let k=0;k<q.length;k++){const [x,z]=q[k];for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=z+dz,key=a+','+b;if(!seen.has(key)&&!w.blocked(a*grid,b*grid)){seen.add(key);q.push([a,b])}}}
for(let target of w.targets){let found=false;for(let xx=Math.round(target.point.x/grid)-12;xx<=Math.round(target.point.x/grid)+12&&!found;xx++)for(let zz=Math.round(target.point.z/grid)-12;zz<=Math.round(target.point.z/grid)+12&&!found;zz++){if(!seen.has(xx+','+zz))continue;w.player.set(xx*grid,1.65,zz*grid);if(w.player.distanceTo(target.point)<2.7&&w.lineClear(target.point))found=true}assert(found,'unreachable interaction: '+target.id);console.log('REACHABLE',target.type,target.id)}
w.player.set(-30,1.65,3);w.move(0,-20);assert(w.player.z>-18,'collision stopped movement through wall');console.log('PASS: spawn, wall collision, reachable physical interaction targets ('+w.targets.length+'), instanced scene construction.');
w.restore({});w.toggleCar();
assert(w.driving);
for(let i=0;i<300;i++)w.drive(1/60,0,1,false);
assert(w.player.x>35 && Math.abs(w.player.z+2)<.01);
w.toggleCar();assert(w.driving,'cannot jump out at speed');
for(let i=0;i<120;i++)w.drive(1/60,0,0,true);
w.toggleCar();assert(!w.driving&&!w.blocked(w.player.x,w.player.z));
w.restore({car:[-30,-2,0,true]});
for(let i=0;i<180;i++)w.drive(1/60,0,1,false);
assert(w.player.z>-8,'car cannot enter station');
for(const x of w.roads.x)for(let z=-200;z<=200;z++)assert(!w.blocked(x,z,2),'spine '+x+' '+z);
for(const z of w.roads.z)for(let x=-270;x<=270;x++)assert(!w.blocked(x,z,2),'street '+x+' '+z);
w.update(.016,true);
console.log('PASS: car movement, stop, exit, collision and roads');
