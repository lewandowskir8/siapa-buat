(async function(){
const $=s=>document.querySelector(s);
class Game{
constructor(c){this.case=c;this.settings=Save.settings();this.state=Save.fresh();this.running=false;this.ready=false;this.waypoint=null;this.world=new World($('#world'),c,this.settings);this.ui=new UI(this);this.controls=new Controls(this.world,this);this.audio=new AudioSystem(this.settings);$('#guide').onclick=()=>this.followLead();this.ready=true;this.refreshMenu();$('#loadStatus').textContent='Sedia · Kes 001';$('#newGame').disabled=false;this.t=performance.now();this.lastSave=0;this.lastHUD=0;this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);window.addEventListener('pagehide',()=>this.save(false))}
refreshMenu(){$('#continueGame').disabled=!Save.load()}
start(resume){this.state=resume?(Save.load()||Save.fresh()):Save.fresh();const w=this.world;
 if(!this.state.car){
 this.state.position=[-30,1.65,3];this.state.yaw=this.state.pitch=0;
 for(const key of Object.keys(this.state.statements)){
 const [id,topic,proof]=key.split(':'),p=this.case.suspects.find(p=>p.id===id);
 this.state.statements[key]=proof?p.challenge[proof]||'Yang ni saya tak tahu.':p.dialogue[topic];
 }
 }
 w.player.fromArray(this.state.position);w.restore(this.state);
 if(this.world.blocked(this.world.player.x,this.world.player.z))this.world.player.set(-30,1.65,3);this.world.yaw=this.state.yaw||0;this.world.pitch=this.state.pitch||0;this.running=true;this.waypoint=this.state.pin||null;this.world.flash=false;$('#flashStatus').hidden=true;$('#menu').hidden=true;$('#hud').hidden=false;this.audio.resume();this.save();this.updateHUD();if(!resume)this.ui.open('briefing');else this.toast('Kita sambung siasatan.')}
toMenu(){this.save(false);this.running=false;this.controls.reset();this.audio.pause();$('#menu').hidden=false;$('#hud').hidden=true;this.refreshMenu()}
canMove(){return this.running&&!this.ui.opened}
torch(){if(!this.canMove()||this.world.driving)return;this.world.flash=!this.world.flash;$('#flashStatus').hidden=!this.world.flash;$('#torchBtn').classList.toggle('active',this.world.flash)}
interact(){if(!this.canMove())return;let target=this.world.nearest();if(!target){this.toast('Dekat sikit. Pandang orang, kereta atau barang tu.');return}if(target.type==='car'){
 this.toast(this.world.toggleCar());this.world.flash=false;$('#flashStatus').hidden=true;this.controls.reset();this.save(false);this.updateHUD();return
 }if(target.type==='evidence'){this.audio.effect('paper');this.ui.inspect(target)}else if(target.type==='npc')this.ui.talk(target);else if(target.type==='report')this.ui.report()}
toast(t){const a=$('#toast');a.textContent=t;a.classList.add('on');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>a.classList.remove('on'),2600)}
save(show=true){if(!this.running)return;const w=this.world,a=w.auto;
 this.state.pin=this.waypoint;this.state.car=[a.position.x,a.position.z,a.rotation.y,w.driving];
 this.state.position=w.player.toArray();this.state.yaw=this.world.yaw;this.state.pitch=this.world.pitch;let ok=Save.save(this.state);if(show&&ok){$('#saved').hidden=false;clearTimeout(this.savedTimer);this.savedTimer=setTimeout(()=>$('#saved').hidden=true,1200)}if(!ok&&show)this.toast('Tak dapat simpan dalam pelayar ni.')}
lead(){
 const step=this.case.route.find(([id])=>!this.state.evidence.includes(id));
 if(!step)return null;
 const target=this.world.targets.find(t=>t.id===step[0]);
 const loc=this.case.locations.find(l=>l.id===this.case.evidence.find(e=>e.id===step[0]).loc);
 return {target,loc,title:step[1]};
}
followLead(){
 if(!this.canMove())return;
 const w=this.world,lead=this.lead();
 if(!lead&&!this.waypoint){this.ui.report();return}
 const l=this.case.locations.find(l=>l.id===this.waypoint)||lead.loc;
 if(w.driving&&Math.abs(w.speed)>1){this.toast('Brek dulu.');return}
 const same=lead?.loc===l;
 const near=same&&!w.driving&&w.getLocation()===l;
 if(near&&w.player.distanceTo(lead.target.point)<3&&w.lineClear(lead.target.point)){
 this.ui.inspect(lead.target);return;
 }
 this.controls.reset();
 const f=l.facing||1;
 if(!near){
 const [x,z]=l.at;
 w.restore({car:[l.style==='trail'?268:x,l.style==='trail'?z:z+f*(Math.abs(z)-2),-Math.PI/2,false]});
 w.player.set(x,1.65,z+f*((l.depth||0)/2+.62));
 w.yaw=f===1?0:Math.PI;w.pitch=0;
 }
 if(same){
 const q=lead.target.point.clone().sub(w.player);
 w.yaw=Math.atan2(-q.x,-q.z);w.pitch=Math.atan2(q.y,Math.hypot(q.x,q.z));
 }
 this.waypoint=null;this.save(false);this.updateHUD();
}
radar(){
 const w=this.world,p=w.player,map=$('#radar'),ctx=map.getContext('2d');
 map.hidden=!w.driving&&!this.waypoint&&!this.lead();
 if(map.hidden)return;
 ctx.save();ctx.clearRect(0,0,220,220);ctx.translate(110,110);
 ctx.rotate(w.driving?w.follow:w.yaw);
 ctx.translate(-p.x,-p.z);ctx.strokeStyle='#76847d';ctx.lineWidth=8;ctx.beginPath();
 for(const x of w.roads.x){ctx.moveTo(x,-200);ctx.lineTo(x,200)}
 for(const z of w.roads.z){ctx.moveTo(-270,z);ctx.lineTo(270,z)}
 ctx.stroke();
 for(const l of this.case.locations){
 ctx.fillStyle=l.id===(this.waypoint||this.lead()?.loc.id)?'#ffbe4f':'#ddd6b8';
 ctx.fillRect(l.at[0]-6,l.at[1]-5,12,10);
 }
 if(!w.driving){ctx.fillStyle='#ed6046';ctx.fillRect(w.auto.position.x-4,w.auto.position.z-4,8,8)}
 ctx.restore();ctx.fillStyle='#ffce71';ctx.beginPath();ctx.moveTo(110,98);ctx.lineTo(119,119);ctx.lineTo(110,115);ctx.lineTo(101,119);ctx.fill();
}
updateHUD(){this.radar();let s=this.state;$('#clueCount').textContent=s.evidence.length+'/'+this.case.evidence.length;let loc=this.world.getLocation();$('#locationName').textContent=loc?.name||'Pekan Seri Bayang';if(loc&&!s.visited.includes(loc.id)){s.visited.push(loc.id);s.xp+=5;this.save(false)}let text=s.completed?'Kes selesai · Jom pusing pekan':!s.evidence.includes('report')?'Cari laporan kat balai':s.evidence.length===this.case.evidence.length?'Semak bukti dan hantar laporan':'Siasat kehilangan Razman';if(this.waypoint){let l=this.case.locations.find(x=>x.id===this.waypoint);let d=Math.round(Math.hypot(this.world.player.x-l.at[0],this.world.player.z-l.at[1]));if(d<7){this.waypoint=null;this.toast('Dah sampai kat '+l.name)}else {
 const w=this.world,r=w.driving?w.follow:w.yaw;
 const angle=Math.atan2(w.player.x-l.at[0],w.player.z-l.at[1])-r;
 text='↑↖←↙↓↘→↗'[(Math.round(angle*4/Math.PI)%8+8)%8]+' '+l.name+' · '+d+' m';
 }}const lead=this.lead(),button=$('#guide'),world=this.world;
 button.hidden=s.completed&&!this.waypoint;
 button.textContent=this.waypoint?'Terus ke sana →':'Pilih suspek →';
 if(!this.waypoint&&!s.completed){
 if(!lead)text='Siapa bunuh Razman?';
 else{
 const {target,loc,title}=lead,inside=world.getLocation()===loc&&!world.driving;
 const dest=inside?target.point:world.worldPoint(loc,0,0,(loc.depth||0)/2+.62);
 const dx=world.player.x-dest.x,dz=world.player.z-dest.z;
 const angle=Math.atan2(dx,dz)-(world.driving?world.follow:world.yaw);
 const dist=Math.hypot(dx,dz);
 const close=inside&&world.player.distanceTo(target.point)<3&&world.lineClear(target.point);
 text=(close?'◆':'↑↖←↙↓↘→↗'[(Math.round(angle*4/Math.PI)%8+8)%8])+' '+title+' · '+Math.ceil(dist)+' m';
 $('#locationName').textContent=(this.case.route.length-this.case.route.filter(([id])=>!s.evidence.includes(id)).length+1)+'/5 · '+loc.name;
 button.textContent=close?'Periksa →':inside?'Pandang bukti':'Terus ke sana →';
 }
 }
 $('#objective').textContent=text;
const w=this.world,drive=w.driving;
 $('#helpText').textContent=drive?'W maju · S brek / undur · A D belok · Ruang brek · E turun':'WASD gerak · Tetikus pandang · E guna · G panduan · M peta';
 $('#crosshair').hidden=drive;$('#torchBtn').hidden=drive;
 $('#sprintBtn').textContent=drive?'BREK':'LARI';
 $('#speed').hidden=!drive;
 if(drive)$('#speed').textContent=Math.round(Math.abs(w.speed)*3.6)+' km/j'+(w.speed<0?'  R':'');
 $('#prompt').classList.toggle('driving',drive);
 let target=this.canMove()?this.world.nearest():null;
 $('#interactBtn').textContent=drive?'Turun':target?.type==='car'?'Naik':target?.type==='npc'?'Tanya':target?'Periksa':'Guna';
 let p=$('#prompt');p.hidden=!target;if(target)p.textContent='E · '+(target.type==='npc'?'Tanya ':target.type==='evidence'?(s.evidence.includes(target.id)?'Semak ':'Periksa '):'')+target.name}
loop(now){let dt=Math.min(.055,(now-this.t)/1000);this.t=now;if(this.running){let old=this.world.player.clone();this.controls.step(dt);if(!this.world.driving&&this.world.player.distanceTo(old)>.009&&now-(this.lastFoot||0)>500){this.lastFoot=now;this.audio.effect(this.world.getLocation()?'tile':'wet',.4)}if(now-this.lastSave>6000){this.lastSave=now;this.save(false)}if(now-this.lastHUD>100){this.lastHUD=now;this.updateHUD()}}if(this.canMove()||!this.rendered||now-this.rendered>65){
 this.world.update(Math.min(.1,(now-(this.rendered||now))/1000),this.running);this.rendered=now;
 }requestAnimationFrame(this.loop)}
}
try{let c=window.CASE_DATA;if(!c){let r=await fetch('cases/case-001.json');if(!r.ok)throw new Error('Fail kes tak dijumpai');c=await r.json()}if(Mystery.possibilities(c,c.evidence.map(x=>x.id)).length!==1)throw new Error('Ada masalah dengan fail kes');window.game=new Game(c)}catch(e){console.error(e);$('#fatal').hidden=false;$('#fatalText').textContent='Tak dapat mula. '+e.message+' Cuba pelayar yang menyokong WebGL dan buka melalui HTTP.';$('#menu').hidden=true}
})();
