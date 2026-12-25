// Headless integration test. Simulate the phone events and DOM, without a GPU.
const assert=require('node:assert/strict');
global.THREE=require('../vendor/three.min.js');
global.window=global;
global.innerWidth=390;global.innerHeight=844;
const elements={},data={};
global.localStorage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};
global.addEventListener=global.requestAnimationFrame=()=>{};
const context=new Proxy({},{get:()=>()=>{}});
function element(){
 return {style:{},classList:{toggle(){},add(){},remove(){}},getContext:()=>context,events:{},
 addEventListener(k,f){this.events[k]=f},querySelectorAll:()=>[],setPointerCapture(){},scrollIntoView(){},
 getBoundingClientRect(){return {x:0,y:0,width:100,height:100}},
 set innerHTML(t){for(const [,id] of t.matchAll(/id="([^"]+)"/g))elements['#'+id]=element()}};
}
const $=k=>{assert(elements[k],k);return elements[k]};
global.document={querySelector:$,createElement:element,querySelectorAll:()=>[],addEventListener(){}};
element().innerHTML=require('node:fs').readFileSync(__dirname+'/../index.html','utf8');
THREE.WebGLRenderer=class{constructor(){this.domElement=$('#world');this.shadowMap={}}setPixelRatio(){}setSize(){}render(){}};
global.AudioSystem=class{resume(){} effect(){} pause(){}};
global.CASE_DATA=require('../cases/case-001.json');
global.Mystery=require('../src/mystery.js');
for(const name of ['save','models','world','controls','ui','main'])require('../src/'+name+'.js');
game.start(false);$('#begin').onclick();
let w=game.world,events=$('#world').events;
events.pointerdown({pointerType:'touch',pointerId:2,clientX:10,clientY:50});
events.pointermove({pointerType:'touch',pointerId:2,clientX:210,clientY:50});
assert(Math.abs(w.yaw+1.584)<.01);
for(const [id] of game.case.route){
 assert.equal(game.lead().target.id,id);
 $('#guide').onclick();
 assert(!w.blocked(w.player.x,w.player.z));
 $('#joystick').events.pointerdown({pointerId:3,clientX:50,clientY:8});
 for(let i=0;i<100&&w.player.distanceTo(game.lead().target.point)>2;i++)game.controls.step(.02);
 game.controls.reset();game.updateHUD();
 $('#guide').onclick();assert.equal(game.ui.opened,'inspect',id);
 $('#collect').onclick();assert(game.state.evidence.includes(id));
 game.toMenu();game.start(true);
}
$('#guide').onclick();
for(let id of ['nadia','haris']){
 $('#choice').value=id;$('#accuse').onclick();
 assert.equal(game.state.completed,id==='haris');
}
console.log('PASS: touch sensitivity, five stops, walking, collection, resume and accusation');
process.exit();
