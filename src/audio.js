window.GAME_AUDIO=window.GAME_AUDIO||{ambience:"assets/audio/ambience.mp3",music:"assets/audio/music.mp3",wet:"assets/audio/step-wet.mp3",tile:"assets/audio/step-tile.mp3",door:"assets/audio/door.mp3",paper:"assets/audio/paper.mp3"};
window.AudioSystem=class{
 constructor(settings){this.settings=settings;this.players={};this.effects={};this.started=false}
 start(){if(this.started)return;this.started=true;for(const [kind,src] of Object.entries(window.GAME_AUDIO)){let a=new Audio(src);a.preload='auto';if(kind==='music'||kind==='ambience'){a.loop=true;a.volume=this.settings[kind]??.4;this.players[kind]=a;a.play().catch(()=>{})}else this.effects[kind]=a}}
 update(s){this.settings=s;for(const [k,a] of Object.entries(this.players))a.volume=s[k]??.4}
 effect(kind,volume=.6){let a=this.effects[kind];if(!a)return;a.currentTime=0;a.volume=Math.min(1,this.settings.effects*volume);a.play().catch(()=>{})}
 pause(){for(const a of Object.values(this.players))a.pause()}
 resume(){if(!this.started)this.start();else for(const a of Object.values(this.players))a.play().catch(()=>{})}
};
