(function(){
const T=THREE, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let seed=826;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const palette={police:[0x728b87,0x253e47,0xbec8bd],shop:[0x8b8b72,0x453e39,0x9eac92],mamak:[0x9b927c,0x664b3a,0x547c6f],hall:[0x83908b,0x344b50,0x9ab2aa],bungalow:[0x65796b,0x303e3a,0x90866b],kampung:[0x8c7257,0x464138,0xb59a70],store:[0x8c9270,0x504b3d,0x8b9c6f],plantation:[0x626b57,0x363b32,0x858572]};
const M=new Map();function mat(c,em=0){const k=c+'_'+em;if(!M.has(k))M.set(k,new T.MeshStandardMaterial({color:c,roughness:.93,metalness:0,emissive:em,emissiveIntensity:em?.75:0}));return M.get(k)}
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,12,9),cylGeo=new T.CylinderGeometry(1,1,1,10);function mesh(g,geo,c,x,y,z,sx,sy,sz,em=0){let o=new T.Mesh(geo,mat(c,em));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
const box=(g,c,x,y,z,sx,sy,sz,e=0)=>mesh(g,boxGeo,c,x,y,z,sx,sy,sz,e);
const sphere=(g,c,x,y,z,sx,sy,sz)=>mesh(g,sphereGeo,c,x,y,z,sx,sy,sz);
const cyl=(g,c,x,y,z,sx,sy,sz)=>mesh(g,cylGeo,c,x,y,z,sx,sy,sz);
function sign(g,text,x,y,z,w,h,style={}){let c=document.createElement('canvas');c.width=512;c.height=96;let a=c.getContext('2d');a.fillStyle=style.bg||'#243d38';a.fillRect(0,0,512,96);a.strokeStyle=style.border||'#d0c29a';a.lineWidth=5;a.strokeRect(8,8,496,80);a.fillStyle=style.fg||'#e3d8bb';a.font='bold '+(text.length>19?34:text.length>13?40:49)+'px Arial';a.textAlign='center';a.textBaseline='middle';a.fillText(text,256,50,475);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.FrontSide}));p.position.set(x,y,z);g.add(p);return p}
function roof(g,w,d,y,c){let shape=new T.Shape();shape.moveTo(-w/2-.45,0);shape.lineTo(0,1.5);shape.lineTo(w/2+.45,0);shape.closePath();let geo=new T.ExtrudeGeometry(shape,{depth:d+.8,bevelEnabled:false});geo.translate(0,0,-d/2-.4);let r=new T.Mesh(geo,mat(c));r.position.y=y;r.castShadow=true;g.add(r);const slope=Math.atan2(1.5,w/2+.45);let l=box(g,c,-w/4-.22,y+.75,0,Math.hypot(w/2+.45,1.5),.11,d+1.1);l.rotation.z=slope;let rr=box(g,c,w/4+.22,y+.75,0,Math.hypot(w/2+.45,1.5),.11,d+1.1);rr.rotation.z=-slope;
 for(let z=-d/2;z<d/2+.5;z+=.68){let a=box(g,0x4f5149,-w/4-.22,y+.82,z,Math.hypot(w/2+.45,1.5),.045,.035);a.rotation.z=slope;let b=box(g,0x4f5149,w/4+.22,y+.82,z,Math.hypot(w/2+.45,1.5),.045,.035);b.rotation.z=-slope}}
// One shared indexed mesh per part. Positions are signed fixed point metres or model units.
const shapes={};
function model(id){
 if(shapes[id])return shapes[id];
 const [coords,indices]=window.TOWN_MODELS[id].map(str=>new Int16Array(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer));
 const geo=new T.BufferGeometry(),p=Float32Array.from(coords,x=>x/3500);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(indices.buffer),1));
 geo.computeVertexNormals();
 if(id==='face'){
 const tones=new Float32Array(p.length);
 for(let i=0;i<p.length;i+=3){
 const x=Math.abs(p[i]),y=p[i+1],z=p[i+2];
 let c=[1,1,1];
 if(z>1.14){
 if(x<.25&&Math.abs(y-6.59)<.068)c=[.88,.48,.5];
 if(Math.abs(x-.31)<.2&&Math.abs(y-7.3)<.12)c=[.69,.58,.55];
 if(Math.abs(x-.32)<.205&&Math.abs(y-7.46+.19*(x-.32))<.036)c=[.22,.18,.15];
 }
 tones.set(c,i);
 }
 geo.setAttribute('color',new T.BufferAttribute(tones,3));
 }else{
 const uv=[];
 for(let i=0;i<p.length;i+=3)uv.push(p[i]*3+p[i+2]*1.7,p[i+1]*3+p[i+2]*1.4);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 }
 return shapes[id]=geo;
}
const surfaces={};
function finish(kind){
 if(surfaces[kind])return surfaces[kind];
 const c=document.createElement('canvas');c.width=c.height=256;
 const a=c.getContext('2d');a.fillStyle='#f4f1e9';a.fillRect(0,0,256,256);
 if(kind==='wood'||kind==='floor'){
 for(let y=0;y<256;y+=32){
 a.fillStyle=y%64?'#b88c65':'#be926e';a.fillRect(0,y,256,32);
 if(kind==='floor'){
 a.fillStyle='#664130';a.fillRect(0,y,256,1);a.fillRect((y*3+31)%256,y,1,32);
 }
 for(let j=0;j<150;j++){
 a.fillStyle=j%2?'#50241026':'#ffe4ac35';
 a.fillRect(rnd()*360-105,y+rnd()*31,6+rnd()*128,.75);
 }
 }
 }else if(kind==='weave'){
 for(let i=0;i<256;i+=3){a.fillStyle='#684a3455';a.fillRect(i,0,1,256);a.fillRect(0,i,256,1)}
 }else{
 for(let i=0;i<9200;i++){
 a.fillStyle=i%2?'#48372518':'#ffffff4e';a.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1.6);
 }
 for(let i=0;i<180;i++){a.fillStyle='#5439210a';a.fillRect(rnd()*256,220+rnd()*36,4,36)}
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 return surfaces[kind]=new T.MeshStandardMaterial({map:tex,roughness:.83,bumpMap:tex,bumpScale:.016});
}
function lounge(world,g,l,x,z,angle){
 const group=new T.Group();group.position.set(x,.144,z);group.rotation.y=angle;g.add(group);
 for(const id of ['frame','seat','metal']){
 const m=id==='metal'?mat(0x9d7843):finish(id==='frame'?'wood':'weave').clone();
 if(id==='seat')m.color.set(l.style==='kampung'?0x8e5235:0x286059);
 const chair=new T.Mesh(model(id),m);chair.scale.setScalar(1.21);chair.castShadow=chair.receiveShadow=true;
 group.add(chair);
 }
 world.collideLocal(l,x,z,1.02,1.06);
}
function tile(g,w,d,style){let c=document.createElement('canvas');c.width=c.height=128;let a=c.getContext('2d');a.fillStyle='#7d887c';a.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){a.fillStyle=(i+j)%2?'#a9ab93':'#929b8a';a.fillRect(i*32+1,j*32+1,30,30)}let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w/2,d/2);let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:tex,roughness:.85}));if(['kampung','bungalow','plantation'].includes(style)){
 m.material=finish('floor').clone();m.material.map=m.material.map.clone();m.material.map.repeat.set(w/3,d/1.7);
 m.material.color.set(style==='bungalow'?0xb59174:0x976e52);
 }
 m.rotation.x=-Math.PI/2;m.position.y=.135;m.receiveShadow=true;g.add(m)}
class World{
constructor(canvas,c,settings){this.c=c;this.settings=settings;this.scene=new T.Scene();this.scene.background=new T.Color(0x263c43);this.scene.fog=new T.FogExp2(0x526b76,.017);this.camera=new T.PerspectiveCamera(settings.fov,1,.08,145);this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.12;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
this.colliders=[];this.targets=[];this.npcs=[];this.fans=[];this.lights=[];this.groups=[];this.rain=null;this.time=0;this.player=new T.Vector3(-30,1.65,3);this.yaw=0;this.pitch=0;this.flash=false;this.scene.add(new T.HemisphereLight(0xabc6db,0x737b51,1.65));const moon=new T.DirectionalLight(0x98b9dd,1.25);moon.position.set(-20,30,15);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:100});moon.shadow.bias=-.0008;this.scene.add(moon);this.moon=moon;
this.torch=new T.SpotLight(0xf8e5b9,0,25,.36,.5,1);this.torch.target=new T.Object3D();this.scene.add(this.torch,this.torch.target);
this.makeTerrain();for(const l of c.locations)this.build(l);this.makeRoadProps();this.makeNature();this.makeRain();for(const e of c.evidence)this.addEvidence(e);for(const s of c.suspects)this.addNPC(s);this.addReport();this.batchStatic();
this.setQuality(settings);this.resize();window.addEventListener('resize',()=>this.resize());}
worldPoint(l,x,y,z){let f=l.facing||1;return new T.Vector3(l.at[0]+x*f,y,l.at[1]+z*f)}
collideLocal(l,x,z,w,d){const p=this.worldPoint(l,x,0,z);this.colliders.push({x:p.x,z:p.z,w,d})}
wall(g,l,c,x,z,w,d,y=1.65,h=3.3){box(g,c,x,y,z,w,h,d).userData.finish="plaster";this.collideLocal(l,x,z,w,d)}
makeTerrain(){
 const g=this.scene;
 this.roads={x:[-270,0,270],z:[-200,0,200]};
 this.sky=new T.Mesh(new T.SphereGeometry(125,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;
 void main(){
 vec3 d=normalize(ray);
 float r=distance(d,normalize(vec3(.54,.26,-.82)));
 vec3 c=mix(vec3(.095,.165,.195),vec3(.004,.012,.04),smoothstep(.0,.58,d.y));
 c+=vec3(.32,.33,.28)*exp(-r*8.)+vec3(1.6)*(1.-smoothstep(.031,.033,r));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }));
 g.add(this.sky);
 box(g,0x32483b,0,-.22,0,950,.4,800);
 // Fine rain streaks break up the specular reflection along the road.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#454c51';ctx.fillRect(0,0,256,256);
 for(let i=0;i<12000;i++){
 ctx.fillStyle=rnd()<.5?'#a7bec717':'#13161735';
 ctx.fillRect(rnd()*256,rnd()*256,1+rnd()*6,1);
 }
 const asphalt=new T.CanvasTexture(canvas);asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.colorSpace=T.SRGBColorSpace;
 const roadMat=new T.MeshStandardMaterial({map:asphalt,roughness:.32,metalness:.18,bumpMap:asphalt,bumpScale:.045});
 const roadGeo=new T.PlaneGeometry(10,20);
 for(let axis of ['x','z'])for(let line of this.roads[axis]){
 const v=axis==='x', end=v?210:270;
 const strip=new T.Group();strip.position.set(v?line:0,0,v?0:line);strip.rotation.y=v?0:Math.PI/2;g.add(strip);
 for(let i=-end;i<end;i+=20){
 let road=new T.Mesh(roadGeo,roadMat);road.position.set(0,v?.006:0,i+10);road.rotation.x=-Math.PI/2;road.receiveShadow=true;strip.add(road);
 }
 for(let i=-end;i<end;i+=5){
 if(this.roads[v?'z':'x'].some(a=>Math.abs(a-i-2.5)<5))continue;
 box(strip,0xd3cbb2,0,.014,i+2.5,.12,.01,2);
 for(let side of [-1,1]){
 box(strip,0xbab89f,side*4.56,.014,i+2.5,.10,.01,5);
 box(strip,0x877e69,side*5.85,.01,i+2.5,1.7,.06,4.98);
 box(strip,0x263531,side*6.85,.01,i+2.5,.3,.04,5);
 }
 }
 }
 for(const l of this.c.locations){
 if(l.style==='trail')continue;
 let f=l.facing||1;
 box(g,0x797561,l.at[0],.026,l.at[1]+f*(l.depth/2+1.2),l.width+.6,.04,2.5);
 }
 // A narrow footpath linking the two eastern properties.
 box(g,0x867659,280,.01,0,2.4,.05,402);
 for(let z of [-200,200])box(g,0x867659,276,.015,z,9,.05,2.5);
}

newLight(g,x,y,z,color=0xffc98d,intensity=30,dist=12){let bulb=box(g,0xf5c880,x,y,z,.28,.13,.28,0xffbb57);bulb.castShadow=false;let p=new T.PointLight(color,intensity,dist,1.9);p.position.set(x,y-.2,z);g.add(p);this.lights.push(p);
 if(!this.glow){
 let c=document.createElement('canvas');c.width=c.height=64;
 let ctx=c.getContext('2d');
 for(let i=0;i<64;i++)for(let j=0;j<64;j++){
 let f=Math.max(0,1-Math.hypot(i-32,j-32)/32);
 ctx.fillStyle='rgba(255,255,255,'+f**4+')';ctx.fillRect(i,j,1,1);
 }
 this.glow=new T.CanvasTexture(c);
 this.haloMat=new T.SpriteMaterial({map:this.glow,color:0xffb460,transparent:true,opacity:.58,blending:T.AdditiveBlending,depthWrite:false});
 }
 let halo=new T.Sprite(this.haloMat);halo.position.set(x,y-.14,z);halo.scale.setScalar(y>4?6:3);g.add(halo);
 return p}
build(l){let g=new T.Group();g.position.set(l.at[0],0,l.at[1]);g.rotation.y=l.facing===-1?Math.PI:0;this.scene.add(g);this.groups.push({g,l});if(l.style==='trail'){sign(g,'DENAI HUTAN',0,1.4,0,2,.45).rotation.y=-Math.PI/2;box(g,0x68574a,0,.62,0,.10,1.25,.10);return}
if(l.style==='bus'){let w=l.width,d=l.depth;
 for(let a of [-1,1])for(let b of [-1,1])this.collideLocal(l,a*(w/2-.15),b*(d/2-.15),.15,.15);
 this.collideLocal(l,0,-d/2+.34,w-.8,.48);box(g,0x767b72,0,.04,0,w,.08,d);for(let x of [-w/2+.15,w/2-.15])for(let z of [-d/2+.15,d/2-.15])box(g,0x657a77,x,1.2,z,.15,2.4,.15);box(g,0x43575a,0,2.5,0,w+.5,.18,d+.5);box(g,0x8b8e7b,0,.55,-d/2+.34,w-.8,.13,.48);for(let x of [-w/3,w/3])box(g,0x59665e,x,.28,-d/2+.34,.13,.55,.4);sign(g,'HENTIAN BAS',0,2.31,d/2+.05,4,.45);this.newLight(g,0,2.35,0,0xffce8a,15,8);return}
let [wall,roofCol,trim]=palette[l.style],w=l.width,d=l.depth,h=3.3,front=d/2;tile(g,w,d,l.style);
box(g,trim,0,.07,0,w+.5,.12,d+.5);
this.wall(g,l,wall,0,-d/2,w,.22);this.wall(g,l,wall,-w/2,0,.22,d);this.wall(g,l,wall,w/2,0,.22,d);
let door=l.style==='mamak'?3.6:2.05, side=(w-door)/2;for(let s of [-1,1]){this.wall(g,l,wall,s*(door/2+side/2),front,side,.24);box(g,trim,s*(door/2+.12),1.1,front+.035,.15,2.2,.22)}
box(g,wall,0,2.82,front,door,1.0,.24);box(g,trim,0,2.19,front+.025,door+.22,.15,.23);
// The building door opening stays accessible, with realistic trim and shallow veranda.
box(g,0x7c8070,0,.055,front+.72,w+.55,.11,1.5);for(let s of [-1,1]){let x=s*(w/2-.6);this.collideLocal(l,x,front+1.05,.2,.2);box(g,trim,x,1.45,front+1.05,.15,2.9,.15);box(g,trim,x,.19,front+1.05,.29,.38,.29)}
box(g,roofCol,0,2.96,front+.72,w+.65,.13,1.65);if(l.style==='shop'||l.style==='store'||l.style==='mamak'){box(g,roofCol,0,h+.17,0,w+.35,.38,d+.4);box(g,trim,0,h+.39,0,w+.42,.10,d+.43);for(let i=0;i<8;i++)box(g,0x697b69,-w/2+.5+i*(w-1)/7,h+.22,front+.22,.06,.4,.1)}else roof(g,w,d,h,roofCol);
box(g,trim,0,.15,front+.15,w,.18,.10);box(g,trim,0,3.0,front+.15,w,.13,.10);
for(let s of [-1,1]){let x=s*(door/2+side/2);box(g,0x2e4546,x,1.67,front+.145,Math.min(2.5,side-.5),1.45,.035,0xa05421);box(g,trim,x,1.67,front+.19,.055,1.4,.045);box(g,trim,x,1.67,front+.19,Math.min(2.5,side-.5),.055,.045);for(let dx of [-.75,.75])box(g,0x4d5b51,x+dx,1.67,front+.21,.05,1.35,.04);box(g,trim,x,.92,front+.21,2.6,.09,.18)}
let label=l.name.toUpperCase();sign(g,label,0,2.69,front+.17,Math.min(w-1,7.4),.5,{bg:l.style==='police'?'#254251':l.style==='mamak'?'#6a3d29':'#354b41'});this.newLight(g,0,2.75,front+.45,0xffc381,14,8);this.newLight(g,0,2.95,0,0xffc890,27,11);
// Interior back shelving, tables and chairs. Keep a clear central aisle.
if(!['shop','kampung','bungalow'].includes(l.style))for(let i=0;i<2;i++){const x=i===0?-w/2+1:w/2-1;box(g,0x544b3d,x,.80,-d/2+1,1.5,1.60,1.2);for(let k=0;k<4;k++)box(g,0x353b33,x,.40+k*.34,-d/2+.38,1.45,.07,.4);this.collideLocal(l,x,-d/2+1,1.5,1.2)}
const positions=this.c.evidence.filter(e=>e.loc===l.id).map(e=>e.at);if(l.style!=="shop")for(const [x,z] of positions)this.table(g,l,x,z,1.35,.85);
if(l.style==='mamak'){this.table(g,l,-3,2,1.3,.9);this.table(g,l,3,2,1.3,.9);this.chair(g,-4.1,2);this.chair(g,4.1,2);box(g,0x747564,0,.48,-d/2+.75,w-3,.95,1.2);this.collideLocal(l,0,-d/2+.75,w-3,1.2)}
if(l.style==='kampung'||l.style==='bungalow'){box(g,0x4f5b51,0,.33,-d/2+.7,2.8,.43,1.15);box(g,0x70786a,0,.85,-d/2+.23,2.8,.65,.42);this.collideLocal(l,0,-d/2+.7,2.8,1.15);}
if(l.style==='police'){this.table(g,l,3,0,2,1);this.chair(g,3,-1);sign(g,'MEJA PEGAWAI',3,1.25,.02,1.45,.25,{bg:'#324243'})}
if(l.style==='hall'){for(let i=0;i<3;i++){this.chair(g,-2+i*1.9,2.25);this.chair(g,-2+i*1.9,3.3)}}
// Recessed lintels, window casings, louvres, gutters and rainwater pipes.
 for(let side of [-1,1]){
 const x=side*(door/2+(w-door)/4),edge=side*(w/2-.21);
 for(let dx of [-1.29,1.29])box(g,roofCol,x+dx,1.66,front+.25,.098,1.61,.14);
 box(g,roofCol,x,2.438,front+.25,2.68,.107,.17);
 for(let j=0;j<6;j++)box(g,trim,x,2.32-j*.075,front+.256,2.48,.041,.082).rotation.x=.44;
 cyl(g,0x4e5550,edge,1.48,front+.28,.063,2.94,.063);
 for(let y of [.54,2.23])cyl(g,trim,edge,y,front+.28,.082,.05,.082);
 box(g,roofCol,side*(door/2+.012),1.15,front,.085,2.25,.37);
 if(['bungalow','kampung'].includes(l.style)){
 for(let j=0;j<7;j++)cyl(g,side<0?0x704735:0x835542,side*(w/2-.35),1.73,-1.2+j*.16,.092,2.84,.095);
 box(g,0x714e34,side*(w/2-.34),2.99,-.72,.25,.16,1.67);
 }
 }
 box(g,roofCol,0,2.91,front+1.54,w+.6,.105,.104);
 this.dress(g,l,w,d,front);box(g,0x313b35,0,2.98,0,.065,.3,.065);let fan=new T.Group();fan.position.set(0,2.82,0);cyl(fan,0x6a6a5a,0,0,0,.16,.13,.16);for(let i=0;i<3;i++){let blade=box(fan,0x858979,Math.sin(i*Math.PI*2/3)*.48,0,Math.cos(i*Math.PI*2/3)*.48,.16,.045,.9);blade.rotation.y=i*Math.PI*2/3}g.add(fan);this.fans.push(fan);
// Exterior shutters and local details.
for(let s of [-1,1]){const x=s*(w/2+.48);let pot=cyl(g,0x815f47,x,.26,front+.46,.27,.48,.27);sphere(g,0x3e644c,x,.81,front+.46,.46,.60,.40);for(let k=0;k<4;k++){let a=k*1.57;sphere(g,0x56765a,x+Math.sin(a)*.28,.85,front+.46+Math.cos(a)*.28,.19,.48,.21)}}
if(l.style==='kampung'){for(let x=-w/2+.4;x<w/2;x+=.5)box(g,0x826f52,x,1.64,front+.125,.035,3.1,.035)}
if(l.style==='plantation'){for(let i=0;i<4;i++)box(g,0x8a795b,-w/2+.5+i*.32,1.68,front+.22,.12,1.55,.12)}
}
dress(g,l,w,d,front){
 const kind=l.style,back=-d/2,wood=0x694330,brass=0xb9945b;
 const retail=['shop','store','mamak'].includes(kind);
 const label=(txt,x,y,z,bg='#7e3223',width=1.7)=>sign(g,txt,x,y,z,width,width*.23,{bg});
 const cup=(x,y,z)=>{
 cyl(g,0xe7dbbd,x,y+.085,z,.073,.17,.073);
 cyl(g,0x783f22,x,y+.173,z,.065,.006,.065);
 };
 const phone=(x,y,z)=>{
 box(g,0x1e302c,x,y+.08,z,.35,.16,.25);
 cyl(g,brass,x,y+.17,z+.04,.09,.02,.09);
 box(g,0x182523,x,y+.23,z-.08,.44,.07,.09);
 for(let i of [-1,1])cyl(g,0x1e2722,x+i*.166,y+.21,z-.08,.065,.09,.065);
 };
 const stock=[0x9f4029,0xe2b253,0x2b7861,0xe4d7ab,0x367490];
 for(let s of [-1,1]){
 let x=s*(w/2-1);
 if(!['shop','kampung','bungalow'].includes(kind)){
 for(let edge of [-.89,.89])box(g,wood,x+edge,2.19,back+.77,.06,1.25,.66);
 box(g,wood,x,2.83,back+.77,1.85,.065,.68);
 for(let y of [.56,1.25]){
 box(g,0x79533b,x,y,back+1.62,1.42,.63,.05);
 box(g,brass,x,y,back+1.67,.24,.038,.06);
 }
 box(g,wood,x,1.96,back+.46,1.7,1.45,.12);
 for(let i=0;i<3;i++){
 box(g,wood,x,1.61+i*.43,back+.77,1.8,.055,.66);
 for(let j=0;j<7;j++){
 let v=x-.68+j*.224,y=1.64+i*.43,h=.24+rnd()*.15;
 if(retail){
 cyl(g,stock[(j+i)%5],v,y+h/2,back+.91,.093,h,.093);
 cyl(g,0xe8d9a7,v,y+h*.6,back+.91,.095,.06,.095);
 }else{
 box(g,stock[(j+2*i)%5],v,y+h/2,back+.82,.19,h,.32);
 box(g,0xe8dec0,v,y+.18,back+.988,.12,.036,.01);
 }
 }
 }
 }
 for(let z=back+.18;z<front;z+=.32)box(g,kind==='kampung'?wood:0x375553,s*(w/2-.123),.55,z,.04,.99,.307);
 box(g,brass,s*(w/2-.15),1.07,0,.09,.06,d);
 }
 box(g,0xb3ac8d,0,3.29,0,w,.05,d);
 for(let s of [-1,1])box(g,0xe9dbb5,s*3,3.15,0,1.44,.07,.12,0xffe3b0);
 for(let e of this.c.evidence.filter(e=>e.loc===l.id)){
 let [x,z]=e.at;
 cup(x+.49,.88,z-.2);
 box(g,0xe0ad42,x-.44,.893,z+.08,.021,.02,.32).rotation.y=.28;
 box(g,0x9a3824,x+.18,.956,z-.17,.12,.015,.065);
 }
 if(retail){
 box(g,0xc2aa85,0,4.88,0,w,2.7,d);
 for(let x of [-w*.32,0,w*.32]){
 box(g,0x182e35,x,4.92,front+.06,2.21,1.84,.15,x===0?0x9c531f:0);
 for(let s of [-1,1])for(let j=0;j<11;j++)
 box(g,0x386459,x+s*.81,4.16+.15*j,front+.18,.55,.12,.12).rotation.x=.21;
 box(g,0x644d34,x,4.92,front+.2,.075,1.84,.09);
 }
 box(g,0x895442,0,6.32,0,w+.4,.29,d+.5);
 for(let j=0;j<24;j++){
 let c=j%2?0xe7cb92:kind==='shop'?0x2a7477:0xb53b2c;
 box(g,c,(j-11.5)*w/24,3.28,front+.99,w/24,.09,2.26).rotation.x=.18;
 box(g,c,(j-11.5)*w/24,2.97,front+2.07,w/24,.24,.07);
 }
 }
 if(kind==='shop'){
 // Telephone agent's desk, mail sorting wall and a bench for customers.
 const grain=document.createElement('canvas');grain.width=512;grain.height=128;
 const ctx=grain.getContext('2d');
 ctx.fillStyle='#895638';ctx.fillRect(0,0,512,128);
 for(let n=0;n<1100;n++){
 ctx.fillStyle=n%2?'#35160423':'#e6b67726';
 ctx.fillRect(rnd()*520-100,rnd()*128,20+rnd()*210,1);
 }
 const tex=new T.CanvasTexture(grain);tex.colorSpace=T.SRGBColorSpace;
 const timber=new T.MeshStandardMaterial({map:tex,roughness:.72});
 const panel=(x,y,z,a,b)=>{
 const m=new T.Mesh(new T.PlaneGeometry(a,b),timber);
 m.position.set(x,y,z);g.add(m);
 };
 box(g,0x492e20,-1.37,.48,-1.4,5.15,.68,.79);
 box(g,wood,-1.37,.84,-1.4,5.32,.08,.98);
 this.collideLocal(l,-1.37,-1.4,5.32,.98);
 for(let j=0;j<5;j++){
 const x=-3.43+j*1.03;
 panel(x,.48,-1,.94,.55);
 box(g,brass,x,.745,-.994,.92,.014,.02);
 }
 box(g,0x412d23,-1.65,1.5,back+.26,4.34,2.72,.25);
 for(let j=0;j<4;j++){
 const y=1.04+j*.4;
 box(g,wood,-1.65,y,back+.52,4.36,.052,.54);
 for(let k=0;k<8;k++){
 const x=-3.54+k*.54;
 box(g,0x77523a,x-.26,y+.2,back+.52,.038,.4,.54);
 if((j+k)%5===0)continue;
 for(let n=0;n<1+(j*3+k)%4;n++){
 box(g,[0xd6c8a1,0xaa8862,0xf2ead7][(n+k)%3],x,y+.06+n*.058,back+.61,.39,.056,.31).rotation.y=.2*rnd();
 }
 }
 }
 box(g,wood,.51,1.85,back+.52,.06,1.64,.55);
 box(g,wood,-1.65,2.65,back+.52,4.4,.08,.56);
 panel(-1.65,.57,back+.8,4.33,.85);
 label('TELEFON  •  POS',2.36,2.12,back+.15,'#244d48',2.48);
 phone(.37,.88,-1.37);
 for(let k=0;k<10;k++){
 const a=k*Math.PI/5;
 cyl(g,0x212422,.37+.063*Math.sin(a),1.063,-1.33+.063*Math.cos(a),.012,.009,.012);
 }
 for(let k=0;k<5;k++)box(g,k%2?0x79563b:0xd4c59a,-2.86, .911+k*.062,-1.4,.48,.06,.33).rotation.y=.09*k;
 this.chair(g,-1.48,-2.28);
 for(let k=0;k<4;k++)box(g,wood,3.6+k*.135,.57,1.1,.122,.08,2.65);
 for(let z of [.04,2.16])box(g,0x343936,3.8,.34,z,.55,.43,.09);
 for(let y of [.84,1.04])box(g,wood,4.08,y,1.1,.08,.17,2.65);
 this.collideLocal(l,3.8,1.1,.62,2.65);
 }else if(kind==='store'){
 this.table(g,l,0,back+1,4,.95);
 label('BAYAR DI SINI',0,2.52,back+.16,'#245253',3);
 phone(-.6,.88,back+1);box(g,0xb0aba0,.87,1.06,back+1,.64,.36,.52);
 box(g,0x2a3c39,.87,1.14,back+1.28,.42,.13,.04);
 for(let i=0;i<3;i++){
 let x=4.66,z=-1.3+i*1.7;
 this.collideLocal(l,x,z,1.35,1.52);
 for(let j=0;j<4;j++){
 box(g,wood,x,.31+j*.44,z,1.3,.075,1.52);
 for(let a of [-.44,0,.44])for(let b of [-.55,-.18,.18,.55]){
 box(g,stock[(i+j+Math.round(b*3)+5)%5],x+a,.515+j*.44,z+b,.36,.34,.3);
 box(g,0xf0e4b5,x+a,.54+j*.44,z+b+.155,.29,.09,.01);
 }
 }
 }
 for(let i=0;i<4;i++){
 cyl(g,0xc19d6e,-4.75+i*.61,.49,front-1,.29,.74,.29);
 sphere(g,0xe3cd90,-4.75+i*.61,.86,front-1,.28,.15,.28);
 }
 this.collideLocal(l,-3.85,front-1,2.45,.65);
 label('BERAS TEMPATAN',-3.8,1.5,front-.21).rotation.y=Math.PI;
 }else if(kind==='mamak'){
 label('ROTI CANAI   60 SEN',0,2.51,back+.2,'#315443',3.8);
 label('TEH TARIK   70 SEN',0,1.57,back+.2,'#315443',3.8);
 for(let j=-3;j<=3;j++){
 cyl(g,0xb6bcb4,j,1.17,back+.83,.37,.42,.37);
 cyl(g,0xd1d7cd,j,1.4,back+.83,.4,.045,.4);
 sphere(g,0x303337,j,1.46,back+.83,.09,.07,.09);
 }
 for(let x of [-3,3]){
 for(let j of [-1,1]){
 cup(x+.39*j,.88,2.22);
 cyl(g,0xe1d7b9,x+.34*j,.9,1.88,.163,.03,.163);
 cyl(g,0xc38448,x+.34*j,.93,1.88,.13,.03,.13);
 this.chair(g,x,2+j*.9);
 }
 cyl(g,0xb34021,x,1.05,2,.062,.34,.062);
 }
 }else if(kind==='police'){
 label('BALAI POLIS SERI BAYANG',0,2.56,back+.17,'#183656',4.9);
 this.table(g,l,0,back+1,3,.9);phone(1,.88,back+1);
 box(g,0x364440,0,1.02,back+1,.65,.28,.49);
 cyl(g,0xd5c9a4,0,1.21,back+.96,.09,.68,.09).rotation.z=1.57;
 box(g,0xd9d2b9,0,1.41,back+.99,.52,.4,.01);
 for(let j=0;j<4;j++)this.chair(g,-4.98+j*.75,2.88);
 for(let j=0;j<14;j++)box(g,j%2?0xf3ead1:0xb5272d,-3.8,2.12-j*.077,front+.32,2.09,.077,.02);
 box(g,0x192f61,-4.32,1.85,front+.35,1.06,.55,.02);
 sphere(g,0xffcb31,-4.45,1.85,front+.39,.17,.17,.01);
 sphere(g,0x192f61,-4.38,1.88,front+.41,.14,.14,.01);
 }else if(kind==='hall'){
 box(g,wood,0,.24,back+1,8,.46,1.9);
 this.collideLocal(l,0,back+1,8,1.9);
 for(let s of [-1,1])for(let j=0;j<9;j++)cyl(g,0x782b35,s*(2.5+j*.2),1.76,back+.47,.155,2.98,.2);
 label('MESYUARAT PENDUDUK',0,2.24,back+.25,'#714334',4.76);
 box(g,wood,0,.98,back+1,1,1.08,.56);
 cyl(g,0x252b29,0,1.72,back+1,.026,.46,.026);
 }else if(kind==='plantation'){
 for(let j=0;j<5;j++){
 let x=-4.86+j*.85;
 cyl(g,0x3e514c,x,.66,back+2,.4,1.1,.4);
 for(let y of [.28,1])cyl(g,0x262f30,x,y,back+2,.412,.06,.412);
 }
 this.collideLocal(l,-3.16,back+2,4.3,.85);
 label('STOR LATEKS',0,2.25,back+.17);
 for(let j=0;j<3;j++)box(g,wood,-4+j*.17,1.59,front+.32+j*.04,3.1,.2,.06).rotation.z=.47-j*.33;
 }else{
 lounge(this,g,l,-1.85,-1.82,1.08);
 lounge(this,g,l,1.85,-1.82,-1.08);
 // Bring the seating forward onto the rug. Keep the central approach open.
 for(let k=-1;k<=1;k++){
 box(g,0x897454,k*.89,.62,back+.89,.864,.21,.76);
 box(g,0xa08b6d,k*.89,1.04,back+.47,.863,.74,.22).rotation.x=-.14;
 }
 for(let k of [-1,1]){
 box(g,0x51453a,k*1.39,.65,back+.74,.17,.68,1.19);
 box(g,0xad7148,k*.99,.956,back+.77,.47,.48,.19).rotation.z=.22*k;
 }
 this.table(g,l,0,-1.77,1.76,.81);
 cyl(g,brass,0,.904,-1.77,.29,.045,.29);
 cup(-.13,.93,-1.72);cup(.13,.93,-1.82);
 for(let k of [-1,1]){
 box(g,0x34494a,k*3.5,1.84,front-.145,2.48,1.47,.04,0x432e17);
 for(let side of [-1,1])for(let j=0;j<5;j++)
 cyl(g,kind==='kampung'?0xd4b47d:0x784438,k*3.5+side*(.87+j*.115),1.62,front-.28,.081,2.39,.087);
 box(g,wood,k*3.5,2.87,front-.3,2.92,.093,.12);
 }
 box(g,kind==='kampung'?0x913d35:0x345849,0,.146,.2,4,.013,3.4);
 for(let j of [-1,1])for(let i=0;i<5;i++)box(g,brass,0,.157,.2+j*(1.26+.08*i),3.85,.01,.026);
 for(let x of [-3,3]){
 box(g,wood,x,1.98,back+.2,1.37,1.18,.13);
 box(g,0xd7bb88,x,1.98,back+.28,1.18,.99,.04);
 sphere(g,0x406566,x,1.94,back+.32,.38,.38,.02);
 }
 this.table(g,l,3.78,2.97,2,.84);
 if(kind==='kampung'){
 box(g,wood,3.78,1.34,2.97,1.28,.92,.62);
 box(g,0x23393d,3.68,1.34,3.3,.91,.72,.08);
 for(let s of [-1,1])cyl(g,0x40433e,3.78+s*.21,2.09,2.98,.017,.87,.017).rotation.z=-s*.56;
 }else{
 for(let i=0;i<5;i++)cyl(g,0x916341,3.12+i*.32,1.05,2.97,.12,.34,.12);
 }
 }
}
table(g,l,x,z,w,d){box(g,0xf5dbbe,x,.82,z,w,.12,d).userData.finish="wood";for(let sx of [-1,1])for(let sz of [-1,1])box(g,0x50483b,x+sx*(w/2-.13),.39,z+sz*(d/2-.1),.09,.78,.09);this.collideLocal(l,x,z,w,d)}
chair(g,x,z){const l=this.groups.find(a=>a.g===g)?.l;if(l)this.collideLocal(l,x,z,.48,.48);box(g,0xb7a285,x,.48,z,.48,.08,.48);box(g,0xb7a285,x,.80,z-.22,.48,.52,.09);for(let dx of [-.18,.18])for(let dz of [-.18,.18])box(g,0x777564,x+dx,.22,z+dz,.065,.44,.065)}
makeRoadProps(){
 const g=this.scene;
 for(let z of this.roads.z){
 for(let x=-260;x<265;x+=24){
 if(Math.abs(x)<7)continue;
 let pole=cyl(g,0x566463,x,3,z+5.7,.085,6,.085);
 box(g,0x52615b,x,5.95,z+4.7,.10,.09,2.15);
 box(g,0x243539,x,5.9,z+3.75,.54,.16,.55);
 this.newLight(g,x,5.76,z+3.75,0xffaf5b,56,17);
 this.colliders.push({x,z:z+5.7,w:.22,d:.22});
 if(x<240){
 let wire=new T.QuadraticBezierCurve3(new T.Vector3(x,5.6,z+5.7),new T.Vector3(x+12,3.95,z+5.7),new T.Vector3(x+24,5.6,z+5.7));
 g.add(new T.Line(new T.BufferGeometry().setFromPoints(wire.getPoints(12)),this.wireMat??=new T.LineBasicMaterial({color:0x17252a})));
 }
 }
 }
 for(const x of this.roads.x)for(let z=-180;z<200;z+=40){
 cyl(g,0x635e4c,x-5.6,2.7,z,.12,5.4,.12);
 this.newLight(g,x-5.6,5.4,z,0xffc682,46,17);
 this.colliders.push({x:x-5.6,z,w:.25,d:.25});
 }
 for(let x of this.roads.x)for(let z of this.roads.z){
 for(let s of [-1,1]){
 let post=new T.Group();g.add(post);post.position.set(x+s*7,0,z+s*7);post.rotation.y=s===1?Math.PI:0;
 cyl(post,0xb0b9ad,0,1.4,0,.055,2.8,.055);
 const row=this.roads.z.indexOf(z);
 const destinations=[[-110,'DEWAN',213,'JLN MELUR'],[-30,'BALAI POLIS',94,'RESTORAN'],[-215,'KG. SEBERANG',218,'LADANG']][row];
 for(let k of [0,2]){
 let right=(destinations[k]-x)*s<0;
 sign(post,(right?'':'← ')+destinations[k+1]+(right?' →':''),0,2.7-k*.33,.08,3.3,.62);
 }
 }
 }
 // Shop terraces, village houses and roadside workshops.
 let names=['KEDAI JAM KIM','KLINIK TAN','KEDAI KAIN SURI','GUNTING RAMBUT','FOTO INDAH','BENGKEL MOTOR','PAJAK GADAI','KEDAI KASET','DOBI MAJU'];
 for(const z of this.roads.z)for(let s of [-1,1])for(let x=-249;x<260;x+=z===0?11:23){
 if(Math.abs(x)<13||this.c.locations.some(l=>Math.abs(x-l.at[0])<14&&Math.abs(z-l.at[1])<22&&Math.sign(l.at[1]-z)===s))continue;
 if(z!==0&&(rnd()<.47||x>145))continue;
 const a=new T.Group();g.add(a);a.position.set(x,0,z+s*(z===0?13:18+rnd()*5));a.rotation.y=s===1?Math.PI:0;
 let h=z===0?5.8+rnd()*1.7:3.1,w=z===0?10.85:9;
 this.colliders.push({x,z:a.position.z,w,d:10});
 let trim=[0x914636,0x237471,0xa07840,0x405769][Math.floor(rnd()*4)];
 box(a,[0xa88971,0xc2bca3,0x839897,0xd1aa71][Math.floor(rnd()*4)],0,h/2,0,w,h,10);
 box(a,trim,0,h,0,w+.1,.28,10.5);
 if(z===0){
 for(let dx of [-2.5,2.5]){
 box(a,0x465257,dx,1.26,5.05,4.6,2.52,.13);
 for(let k=0;k<11;k++)box(a,0x303c41,dx,.16+k*.22,5.14,4.6,.035,.04);
 box(a,trim,dx,1.42,6.48,.16,2.84,.16);
 }
 box(a,trim,0,2.85,5.95,w,.2,2.2);
 sign(a,names[Math.floor(rnd()*names.length)],0,3.48,5.12,8.9,1,{bg:'#'+trim.toString(16)});
 }else{
 for(let side of [-1,1])box(a,trim,side*2.43,h+.83,0,5.32,.2,11).rotation.z=-side*.35;
 box(a,0x463530,0,1.15,5.1,1.45,2.3,.15);
 }
 for(let dx of [-3.6,-1.25,1.25,3.6]){
 if(z!==0&&Math.abs(dx)<2)continue;
 let y=z===0?4.98:1.8;
 box(a,0x223234,dx,y,5.08,1.74,1.57,.11,rnd()<.22?0xffad52:0);
 box(a,trim,dx,y,5.15,.09,1.65,.12);
 box(a,trim,dx,y-.8,5.14,1.92,.12,.31);
 }
 }
 this.auto=new T.Group();g.add(this.auto);
 this.sedan(this.auto,0xa74132);
 for(let [x,z] of [[202,208],[-49,-6],[117,-6],[-177,6],[65,207],[-133,-207]]){
 let a=new T.Group();a.position.set(x,0,z);a.rotation.y=Math.PI/2;g.add(a);this.sedan(a,0x577477);
 this.colliders.push({x,z,w:4.4,d:2});
 }
 this.restore({});
}
sedan(g,c){
 const dark=0x18252a;
 box(g,c,0,.59,0,1.83,.61,4.22);
 box(g,c,0,.91,0,1.75,.13,4.04);
 box(g,dark,0,1.21,.07,1.61,.54,1.98);
 box(g,c,0,1.51,.08,1.68,.11,2.07);
 for(let s of [-1,1]){
 box(g,0x29414b,0,1.21,s*1.18+.07,1.6,.73,.08).rotation.x=-s*.65;
 box(g,dark,0,.4,s*2.13,1.88,.15,.11);
 box(g,c,s*.814,1.22,0,.05,.51,.095);
 box(g,c,s*.95,1.04,-.87,.23,.13,.19);
 box(g,dark,s*.92,.57,0,.02,.07,3.96);
 box(g,0xffdd94,s*.59,.69,-2.13,.53,.18,.04,0xffefc6);
 box(g,0xb01b0b,s*.59,.69,2.13,.55,.21,.04,0xef2108);
 for(let end of [-1,1]){
 cyl(g,0x15191c,s*.875,.355,end*1.37,.344,.2,.344).rotation.z=Math.PI/2;
 cyl(g,0xaea993,s*.986,.355,end*1.37,.199,.03,.199).rotation.z=Math.PI/2;
 }
 }
 sign(g,g===this.auto?'WDD  1994':'BCP  382',0,.656,2.145,.63,.17,{bg:'#121515',fg:'#ffffff'});
}
restore(s){
 let [x,z,r,inside]=s.car||[-26,-2,-Math.PI/2,false];
 this.auto.position.set(x,0,z);this.auto.rotation.y=r;this.driving=inside;
 this.speed=this.steer=0;this.follow=r;this.boom=7.4;
 if(inside)this.player.set(x,1.65,z);
}
toggleCar(){
 let a=this.auto.position,r=this.auto.rotation.y;
 if(this.driving){
 if(Math.abs(this.speed)>1)return 'Berhenti dulu baru turun.';
 for(let [x,z] of [[1.55,0],[-1.55,0],[0,2.85],[0,-2.85]]){
 let q=new T.Vector3(x,1.65,z).applyAxisAngle(T.Object3D.DEFAULT_UP,r).add(a);
 if(!this.blocked(q.x,q.z,.36)){this.player.copy(q);this.yaw=r;this.pitch=0;this.driving=false;this.speed=0;return 'Dah parkir.'}
 }
 return 'Sempit sangat. Alih kereta sikit.';
 }
 this.driving=true;this.boom=7.4;this.follow=r;this.speed=this.steer=0;this.player.set(a.x,1.65,a.z);return 'W maju · S brek / undur · A D belok';
}
drive(dt,lr,fb,brake){
 let a=this.auto, p=a.position;
 const approach=(n,to,by)=>n+clamp(to-n,-by,by);
 let off=!this.roads.x.some(x=>Math.abs(p.x-x)<5&&Math.abs(p.z)<205)&&!this.roads.z.some(z=>Math.abs(p.z-z)<5&&Math.abs(p.x)<275);
 let limit=off?6:24;
 this.speed=approach(this.speed,brake?0:fb<0?fb*6:fb*limit,dt*(brake?21:!fb?5:fb*this.speed<0||Math.abs(this.speed)>limit?14:7));
 this.steer=approach(this.steer,lr,dt*4.5);
 let n=Math.ceil(Math.abs(this.speed)*dt/.22)||1;
 for(let i=0;i<n;i++){
 let ds=this.speed*dt/n,r=a.rotation.y-this.steer*ds/(4.2+Math.abs(this.speed)*.55);
 let x=p.x-Math.sin(r)*ds,z=p.z-Math.cos(r)*ds;
 if([-1.28,0,1.28].some(k=>this.blocked(x+k*Math.sin(r),z+k*Math.cos(r),1.08))){
 this.speed=0;break;
 }
 p.set(x,0,z);a.rotation.y=r;
 }
 this.player.set(p.x,1.65,p.z);this.follow+=(a.rotation.y-this.follow)*(1-Math.exp(-9*dt));
}

makeNature(){
 const trees=[],scene=this.scene;
 for(let i=0;i<6900;i++){
 let x=rnd()*760-380,z=rnd()*600-300;
 if(this.roads.x.some(t=>Math.abs(x-t)<(t===270?13:8))||this.roads.z.some(t=>Math.abs(z-t)<(x>145&&t!==0?8:23)))continue;
 if(this.c.locations.some(l=>Math.abs(x-l.at[0])<11&&Math.abs(z-l.at[1])<11))continue;
 const h=4+rnd()*8;
 cyl(scene,0x57473b,x,h*.4,z,.215,h*.81,.215);
 mesh(scene,this.leaf??=new T.IcosahedronGeometry(1,0),[0x204538,0x324f3c,0x163f38,0x426049][i%4],x,h*.82,z,2.5+rnd(),h*.43,3.2).rotation.y=rnd()*6;
 this.colliders.push({x,z,w:.4,d:.4});
 }
 for(let z of [-200,0,200])for(let x=-253;x<259;x+=29){
 if(Math.abs(x)<10||this.c.locations.some(l=>Math.abs(x-l.at[0])<9&&Math.abs(z-l.at[1])<22))continue;
 this.palm(x,z-7.58,5+rnd()*3);
 this.colliders.push({x,z:z-7.58,w:.36,d:.36});
 }
}

palm(x,z,h){let g=new T.Group();g.position.set(x,0,z);this.scene.add(g);let trunk=cyl(g,0x82745a,0,h/2,0,.14,h,.14);trunk.rotation.z=.08;for(let j=0;j<8;j++){let a=j*Math.PI/4;let verts=[],indices=[];let len=2.55;for(let i=0;i<=8;i++){let t=i/8;let v=Math.sin(t*Math.PI)*.27+.015;let y=h-.08+.7*Math.sin(t*Math.PI)-.88*t*t;let x=-h*.04+Math.cos(a)*t*len,z=Math.sin(a)*t*len;verts.push(x-Math.sin(a)*v,y,z+Math.cos(a)*v,x+Math.sin(a)*v,y,z-Math.cos(a)*v);if(i<8){let k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:j%2?0x536e4c:0x64805c,side:T.DoubleSide,roughness:1}));g.add(m)}}
makeRain(){let count=700,arr=new Float32Array(count*6);this.drops=[];for(let i=0;i<count;i++)this.drops.push([rnd()*60-30,rnd()*15,rnd()*60-30]);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(arr,3));this.rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xaac7d3,transparent:true,opacity:.30,depthWrite:false}));this.rain.frustumCulled=false;this.scene.add(this.rain)}
addEvidence(e){let l=this.c.locations.find(x=>x.id===e.loc),pos=this.worldPoint(l,e.at[0],.90,e.at[1]);let g=new T.Group();g.position.copy(pos);g.rotation.y=(l.facing===-1?Math.PI:0)+.14;this.scene.add(g);let color=e.type==='Gambar'?0xddd5af:0xe5dfc5;box(g,0x6e583b,0,.013,0,.56,.025,.41);box(g,color,0,.033,0,.5,.015,.36);for(let i=0;i<5;i++)box(g,0x7b8170,-.045,.044,-.12+i*.054,.31+(i%2)*.06,.003,.014);if(e.type==='Diari')box(g,0x98624d,-.24,.047,0,.06,.03,.36);if(e.type==='Gambar')box(g,0x485a50,0,.045,0,.27,.006,.25);this.targets.push({type:'evidence',id:e.id,name:e.name,point:pos.clone().add(new T.Vector3(0,.12,0)),group:g})}
addNPC(s){let l=this.c.locations.find(x=>x.id===s.loc),pos=this.worldPoint(l,s.at[0],.14,s.at[1]),g=new T.Group();g.position.copy(pos);g.rotation.y=l.facing===-1?Math.PI:0;this.scene.add(g);let skin=s.skin,cloth=s.clothes,hair=s.hair;// Elliptical cross sections give the jaw, shoulders and waist different profiles.
 const form=(color,profile,depth,x=0,z=0)=>{
 const geo=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),20);
 // Keep the origin on the head for the independent neck animation.
 const base=profile[0][0];
 geo.translate(0,-base,0);
 return mesh(g,geo,color,x,base,z,1,1,depth);
 };
 const scarf=s.id==='salmah',long=s.id==='nadia';

 const sx=s.id==='azlan'?.124:long?.107:.114;
 const face=new T.Mesh(model('face'),new T.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.77}));
 face.scale.set(sx,.112,.116);
 const headRig=new T.Group();headRig.position.y=1.44;g.add(headRig);
 face.position.set(0,-.663,-.064);headRig.add(face);
 const eyes=[];
 for(const side of [-1,1]){
 const eye=new T.Group();eye.position.set(side*.308*sx,.153,.082);headRig.add(eye);eyes.push(eye);
 sphere(eye,0xddc9b6,0,0,0,.015,.014,.014);
 sphere(eye,0x35261f,0,0,.013,.006,.006,.002);
 }
 const cap=scarf?cloth:hair;
 sphere(headRig,cap,0,.222,-.014,sx*.83,.083,.119);
 sphere(headRig,cap,0,.163,-.059,sx*.81,.114,.069);
  if(long)sphere(g,hair,0,1.47,-.103,.134,.22,.082);
 if(scarf)form(cloth,[[1.27,.206],[1.39,.174],[1.49,.13],[1.61,.128],[1.7,.108],[1.75,.046],[1.76,0]],.86,0,-.035);
 form(cloth,[[.848,.193],[.97,.172],[1.17,.202],[1.31,.227],[1.365,.182],[1.404,.075]],.675);
 for(let a of [-1,1]){
 const side=a*.219;
 sphere(g,cloth,side,1.272,0,.078,.09,.094);
 cyl(g,cloth,side+a*.013,1.146,0,.073,.266,.081).rotation.z=a*.105;
 sphere(g,cloth,a*.245,1.012,0,.065,.074,.072);
 const sleeve=scarf||long;
 cyl(g,sleeve?cloth:skin,a*.245,.897,.047,.052,.255,.061).rotation.x=-.36;
 sphere(g,skin,a*.245,.74,.105,.043,.08,.046);
 form(0x303738,[[.105,.074],[.39,.073],[.54,.081],[.855,.097],[.93,.085]],1.1,a*.096);
 sphere(g,0x242323,a*.097,.074,.038,.085,.071,.153);
 }
 if(s.id==='haris')box(g,0x673437,0,1.167,.139,.044,.344,.013);
 else for(let i=0;i<4;i++)sphere(g,0xd8c9a4,0,1.29-i*.084,.139-i*.007,.008,.008,.007);
 for(let a of [-1,1]){
 box(g,cloth,a*.054,1.363,.109,.088,.092,.028).rotation.z=a*.55;
 }
 if(s.id==='salmah'||s.id==='nadia'){
 mesh(g,new T.CylinderGeometry(.18,.239,.8,14),cloth,0,.57,0,1,1,.79);
 }else{
 cyl(g,0x39322a,0,.891,0,.198,.065,.143);
 box(g,0xb9a772,0,.89,.149,.07,.049,.015);
 if(s.id==='azlan')cyl(headRig,0x202123,0,.293,-.004,.105,.112,.131);
 }
 if(s.id==='faiz')box(g,0xe5e0c2,.105,1.19,.123,.069,.099,.017);
 if(s.id==='haris')box(headRig,0x362d26,0,.088,.115,.06,.009,.01);
 this.npcs.push({g,headRig,eyes,home:g.rotation.y,phase:rnd()*6});
this.targets.push({type:'npc',id:s.id,name:s.name,point:pos.clone().add(new T.Vector3(0,1.28,0)),group:g});this.colliders.push({x:pos.x,z:pos.z,w:.47,d:.47})}
addReport(){let l=this.c.locations[0],p=this.worldPoint(l,3,.91,0);let g=new T.Group();g.position.copy(p);this.scene.add(g);box(g,0x5e715e,0,.04,0,.53,.08,.37);box(g,0xe0d4b4,0,.085,0,.48,.025,.30);this.targets.push({type:'report',id:'report-desk',name:'Hantar laporan',point:p.clone().add(new T.Vector3(0,.15,0)),group:g})}
batchStatic(){
 this.scene.updateMatrixWorld(true);
 this.lights.forEach(l=>l.anchor=l.getWorldPosition(new T.Vector3()));
 const excluded=new Set([this.auto,...this.npcs.map(n=>n.g),...this.fans]),groups=new Map();
 this.scene.traverse(o=>{
 if(!o.isMesh||![boxGeo,sphereGeo,cylGeo,this.leaf].includes(o.geometry)||o.material.emissive.getHex())return;
 for(let q=o;q;q=q.parent)if(excluded.has(q))return;
 const [x,,z]=o.matrixWorld.elements.slice(12);
 let k=[o.userData.finish||'',o.geometry.uuid,Math.floor(x/48),Math.floor(z/48)].join('/');
 if(!groups.has(k))groups.set(k,[]);
 groups.get(k).push(o);
 });
 const material=mat(0xffffff);
 for(const a of groups.values()){
 let im=new T.InstancedMesh(a[0].geometry,a[0].userData.finish?finish(a[0].userData.finish):material,a.length);
 a.forEach((m,i)=>{im.setMatrixAt(i,m.matrixWorld);im.setColorAt(i,m.material.color);m.removeFromParent()});
 im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();this.scene.add(im);
 }
 // Static transforms never need rebuilding. Hide distant detail before draw submission.
 this.details=[];
 this.scene.traverse(o=>{
 if(!o.isMesh&&!o.isSprite&&!o.isLine)return;
 for(let q=o;q;q=q.parent)if(excluded.has(q)||q===this.sky||q===this.rain)return;
 o.matrixAutoUpdate=false;
 if(o.isInstancedMesh||o.scale.x>40||o.isLine)return;
 this.details.push({o,p:o.getWorldPosition(new T.Vector3())});
 });
 this.cells=new Map();
 for(let b of this.colliders){
 for(let i=Math.floor((b.x-b.w/2-2)/12);i<=Math.floor((b.x+b.w/2+2)/12);i++)
 for(let j=Math.floor((b.z-b.d/2-2)/12);j<=Math.floor((b.z+b.d/2+2)/12);j++){
 const k=i*1000+j;
 if(!this.cells.has(k))this.cells.set(k,[]);
 this.cells.get(k).push(b);
 }
 }
}
blocked(x,z,r=.29,ignoreCar=false){
 if(Math.abs(x)+r>307||Math.abs(z)+r>240)return true;
 if(!ignoreCar&&!this.driving&&this.auto){
 let a=this.auto.position,u=x-a.x,v=z-a.z,t=this.auto.rotation.y;
 if(Math.abs(u*Math.cos(t)-v*Math.sin(t))<.97+r&&Math.abs(u*Math.sin(t)+v*Math.cos(t))<2.16+r)return true;
 }
 let bins=this.cells.get(Math.floor(x/12)*1000+Math.floor(z/12));
 if(bins)for(const b of bins){
 let dx=Math.max(Math.abs(x-b.x)-b.w/2,0),dz=Math.max(Math.abs(z-b.z)-b.d/2,0);
 if(dx*dx+dz*dz<r*r)return true;
 }
 return false
}

move(dx,dz){let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));for(let i=0;i<n;i++){let x=this.player.x+dx/n,z=this.player.z+dz/n;if(!this.blocked(x,this.player.z))this.player.x=x;if(!this.blocked(this.player.x,z))this.player.z=z}}
lineClear(to){let p=this.player,d=to.clone().sub(p),len=Math.hypot(d.x,d.z);for(let i=.35;i<len-.72;i+=.22){let x=p.x+d.x*i/len,z=p.z+d.z*i/len;if(this.blocked(x,z,.04,to===this.auto.position))return false}return true}
nearest(){
 if(this.driving)return {type:'car',name:'Turun'};
 if(this.auto.position.distanceTo(this.player)<3.58&&this.lineClear(this.auto.position))return {type:'car',name:'Naik kereta'};
 let dir=new T.Vector3();this.camera.getWorldDirection(dir);let best=null,score=1e9;for(let t of this.targets){let v=t.point.clone().sub(this.camera.position),dist=v.length(),dot=v.normalize().dot(dir);if(dist<3.0&&dot>.64&&this.lineClear(t.point)){let sc=dist+(1-dot)*4;if(sc<score){score=sc;best=t}}}return best}
getLocation(){let p=this.player;let a=this.c.locations.filter(l=>Math.abs(p.x-l.at[0])<(l.width||7)/2+1&&Math.abs(p.z-l.at[1])<(l.depth||10)/2+1);return a[0]||null}
setQuality(s){this.settings=s;this.camera.fov=s.fov;this.camera.updateProjectionMatrix();const q=s.quality;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,q==='high'?1.6:q==='medium'?(window.matchMedia?.('(pointer:coarse)').matches?.9:1):0.70));this.renderer.shadowMap.enabled=q==='high';this.moon.castShadow=q==='high';this.resize()}
resize(){this.renderer.setSize(innerWidth,innerHeight,false);this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix()}
update(dt,active){this.time+=dt;let p=this.player;
if(active&&this.driving){
 const r=this.follow,dx=Math.sin(r),dz=Math.cos(r);
 let dist=7.4;
 for(let k=2.4;k<7.4;k+=.25)if(this.blocked(p.x+dx*k,p.z+dz*k,.32)){dist=k-.36;break}
 dist=this.boom=Math.min(dist,this.boom+dt*5);
 this.camera.position.set(p.x+dist*dx,2.24+dist*.24,p.z+dist*dz);
 this.camera.lookAt(p.x-4*dx,.63,p.z-4*dz);
 }else if(active){
 this.camera.position.copy(p);this.camera.rotation.order='YXZ';this.camera.rotation.set(this.pitch,this.yaw,0)
 }else{this.camera.position.set(-39,2.25,3.6);this.camera.lookAt(-24,1.88,-6)}
 this.sky.position.copy(this.camera.position);
 if(this.renderer.shadowMap.enabled){
 this.moon.position.copy(this.camera.position).add(new T.Vector3(-20,30,15));
 this.moon.target.position.copy(this.camera.position);this.moon.target.updateMatrixWorld();
 }
 
this.torch.position.copy(this.camera.position);let dir=new T.Vector3();this.camera.getWorldDirection(dir);this.torch.target.position.copy(this.camera.position).addScaledVector(dir,10);this.torch.intensity=active&&this.flash?115:0;
if(active&&this.driving){
 this.torch.position.copy(this.auto.position);this.torch.position.y=.92;
 this.torch.target.position.set(p.x-12*Math.sin(this.auto.rotation.y),.12,p.z-12*Math.cos(this.auto.rotation.y));this.torch.intensity=175;
 }
 if(!this.lastLight||this.lastLight.distanceToSquared(this.camera.position)>.9){
 this.lastLight=this.camera.position.clone();
 for(let item of this.details)item.o.visible=item.p.distanceToSquared(this.lastLight)<105*105;
 for(let l of this.lights)l.d=l.anchor.distanceToSquared(this.camera.position);
 this.lights.sort((a,b)=>a.d-b.d);
 }
 this.lights.forEach((l,i)=>l.visible=i<(this.settings.quality==='low'?2:4));
 for(const f of this.fans)if(!this.settings.reduced)f.rotation.y+=dt*2.7;
 for(const n of this.npcs){
 let d=n.g.position.distanceTo(this.camera.position);n.g.visible=d<32;
 if(!n.g.visible)continue;
 let r=active&&d<4?Math.atan2(p.x-n.g.position.x,p.z-n.g.position.z):n.home;
 let delta=r-n.g.rotation.y,t=this.time+n.phase;
 n.g.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-4*dt));
 if(!this.settings.reduced){
 n.headRig.rotation.set(.05*Math.sin(t*1.5),.11*Math.sin(t),.045*Math.cos(t*.67));
 n.headRig.position.y=1.44+.008*Math.sin(t*2.1);
 for(let e of n.eyes)e.scale.y=t%4>.13?1:.12;
 }
 }
 
let ar=this.rain.geometry.attributes.position,a=ar.array,center=this.camera.position;this.rain.visible=!this.settings.reduced&&!(active&&this.getLocation()?.width&&this.getLocation()?.style!=='bus');for(let i=0;i<this.drops.length;i++){let q=this.drops[i];q[1]-=dt*10;if(q[1]<0){q[1]=14;q[0]=rnd()*60-30;q[2]=rnd()*60-30}let x=q[0]+center.x,z=q[2]+center.z,y=q[1];a[i*6]=x;a[i*6+1]=y;a[i*6+2]=z;a[i*6+3]=x+.045;a[i*6+4]=y+.30;a[i*6+5]=z+.045}ar.needsUpdate=true;
this.renderer.render(this.scene,this.camera)}
}
window.World=World;
})();
