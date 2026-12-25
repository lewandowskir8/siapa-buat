window.Controls=class {
constructor(world,game){this.w=world;this.game=game;this.keys=new Set();this.move={x:0,y:0};this.sprint=false;this.lookId=null;this.joyId=null;let canvas=world.renderer.domElement;
window.addEventListener('keydown',e=>{if(!game.running)return;if(e.key==='Escape'){e.preventDefault();if(game.ui.opened)game.ui.close();else game.ui.open('pause');return}if(game.ui.opened){if(e.key==='Tab'){e.preventDefault();game.ui.close()}return}if(['Tab',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();const key=e.key.toLowerCase();if(!e.repeat){if(key==='e')game.interact();if(key==='g')game.followLead();if(key==='f')game.torch();if(key==='tab')game.ui.open('notebook');if(key==='m')game.ui.open('map')}this.keys.add(key)});
window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>this.reset());
canvas.addEventListener('pointerdown',e=>{if(!game.canMove())return;if(e.pointerType==='mouse'){if(document.pointerLockElement!==canvas){try{let p=canvas.requestPointerLock?.();p?.catch?.(()=>{})}catch{}this.lookId=e.pointerId;this.last=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId)}else game.interact()}else{this.lookId=e.pointerId;this.last=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(this.lookId===e.pointerId&&this.last&&document.pointerLockElement!==canvas&&game.canMove()){this.look(e.clientX-this.last[0],e.clientY-this.last[1],e.pointerType!=="mouse");this.last=[e.clientX,e.clientY]}});const up=e=>{if(this.lookId===e.pointerId){this.lookId=null;this.last=null}};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&game.canMove())this.look(e.movementX,e.movementY)});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas)this.lookId=null;this.keys.clear()});
let j=document.querySelector('#joystick'),stick=document.querySelector('#stick');const update=e=>{let r=j.getBoundingClientRect(),x=e.clientX-(r.x+r.width/2),y=e.clientY-(r.y+r.height/2),max=r.width*.24,m=Math.hypot(x,y);if(m>max){x*=max/m;y*=max/m}this.move={x:x/max,y:y/max};stick.style.transform='translate('+x+'px,'+y+'px)'};
j.addEventListener('pointerdown',e=>{if(!game.canMove())return;this.joyId=e.pointerId;j.setPointerCapture(e.pointerId);update(e)});j.addEventListener('pointermove',e=>{if(e.pointerId===this.joyId)update(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])j.addEventListener(ev,e=>{if(e.pointerId===this.joyId){this.joyId=null;this.move={x:0,y:0};stick.style.transform=''}});
const run=document.querySelector('#sprintBtn');
run.onpointerdown=e=>{if(world.driving){run.setPointerCapture(e.pointerId);this.braking=true}};
run.onlostpointercapture=()=>this.braking=false;
run.onclick=()=>{if(world.driving)return;this.sprint=!this.sprint;document.querySelector('#sprintBtn').classList.toggle('active',this.sprint)};document.querySelector('#interactBtn').onclick=()=>game.interact();document.querySelector('#torchBtn').onclick=()=>game.torch();
}
reset(){this.vx=this.vz=0;this.braking=false;this.keys.clear();this.move={x:0,y:0};this.joyId=null;this.lookId=null;document.querySelector('#stick').style.transform='';if(document.pointerLockElement)document.exitPointerLock?.()}
look(dx,dy,touch=false){dx*=touch?3.6:1;dy*=touch?2.35:1;if(this.w.driving)return;this.w.yaw-=dx*.0022*this.game.settings.sensitivity;this.w.pitch=Math.max(-1.36,Math.min(1.26,this.w.pitch-dy*.0022*this.game.settings.sensitivity))}
step(dt){if(!this.game.canMove())return;let lr=this.move.x+(this.keys.has('d')||this.keys.has('arrowright')?1:0)-(this.keys.has('a')||this.keys.has('arrowleft')?1:0),fb=-this.move.y+(this.keys.has('w')||this.keys.has('arrowup')?1:0)-(this.keys.has('s')||this.keys.has('arrowdown')?1:0);if(this.w.driving){
 this.w.drive(dt,Math.max(-1,Math.min(1,lr)),Math.max(-1,Math.min(1,fb)),this.keys.has(' ')||this.braking);
 return;
 }
 let n=Math.max(1,Math.hypot(lr,fb));lr/=n;fb/=n;let yaw=this.w.yaw,speed=(this.keys.has('shift')||this.sprint)?8.4:this.joyId!==null?6.6:4.6;const f=1-Math.exp(-17*dt);
 this.vx=(this.vx||0)*(1-f)+(lr*Math.cos(yaw)-fb*Math.sin(yaw))*speed*f;
 this.vz=(this.vz||0)*(1-f)+(-lr*Math.sin(yaw)-fb*Math.cos(yaw))*speed*f;
 this.w.move(this.vx*dt,this.vz*dt)}
};
