const assert=require('node:assert/strict');global.THREE=require('../vendor/three.min.js');
global.window={devicePixelRatio:1,addEventListener(){}};global.innerWidth=1280;global.innerHeight=720;
const canvas={width:512,height:96,getContext(){return {fillRect(){},strokeRect(){},fillText(){}}}};
global.document={createElement:()=>({...canvas})};
THREE.WebGLRenderer=class{constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}render(){}};
require('../src/world.js');const c=require('../cases/case-001.json'), w=new window.World({},c,{fov:72,quality:'medium'});
assert(!w.blocked(-30,3),'spawn is clear');assert(w.blocked(-30,-15),'back wall is solid');
const grid=.25,start=[Math.round(w.player.x/grid),Math.round(w.player.z/grid)],seen=new Set([start.join(',')]),q=[start];
for(let k=0;k<q.length;k++){const [x,z]=q[k];for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=z+dz,key=a+','+b;if(!seen.has(key)&&!w.blocked(a*grid,b*grid)){seen.add(key);q.push([a,b])}}}
for(let target of w.targets){let found=false;for(let xx=Math.round(target.point.x/grid)-12;xx<=Math.round(target.point.x/grid)+12&&!found;xx++)for(let zz=Math.round(target.point.z/grid)-12;zz<=Math.round(target.point.z/grid)+12&&!found;zz++){if(!seen.has(xx+','+zz))continue;w.player.set(xx*grid,1.65,zz*grid);if(w.player.distanceTo(target.point)<2.7&&w.lineClear(target.point))found=true}assert(found,'unreachable interaction: '+target.id);console.log('REACHABLE',target.type,target.id)}
w.player.set(-30,1.65,3);w.move(0,-20);assert(w.player.z>-15,'collision stopped movement through wall');console.log('PASS: spawn, wall collision, reachable physical interaction targets ('+w.targets.length+'), instanced scene construction.');
