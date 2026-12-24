window.Save = (() => {
 const KEY='siapa-buat-save-v1', SETTINGS='siapa-buat-settings-v1', defaults={quality:'medium',sensitivity:1,fov:72,reduced:false,music:.25,ambience:.6,effects:.5};
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
 const write=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}};
 const fresh=()=>({version:1,caseId:'001',evidence:[],statements:{},contradictions:[],visited:[],grid:{},notes:'',hints:0,attempts:0,completed:false,xp:0,position:[-30,1.65,3],yaw:0,pitch:0});
 return {fresh,load:()=>{const data=read(KEY,null);return data?.version===1?Object.assign(fresh(),data):null},save:s=>write(KEY,s),settings:()=>Object.assign({},defaults,read(SETTINGS,{})),saveSettings:s=>write(SETTINGS,s),defaults};
})();
