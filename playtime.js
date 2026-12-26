const PLAY_IDLE_MS=60000;
let pageAway=false;
let timedGame, sampledAt=null, activeUntil=0, playPaused=false;

function samplePlayTime(){
 const now=performance.now();
 if(s!==timedGame){
  timedGame=s;
  sampledAt=null;
  activeUntil=now+PLAY_IDLE_MS;
  playPaused=false;
 }
 if(!s?.started||s.i>=25)return false;
 const before=s.activeMs??0;
 const elapsed=sampledAt===null?0:Math.max(0,Math.min(now,activeUntil)-sampledAt);
 s.activeMs=before+elapsed;
 sampledAt=!playPaused&&!pageAway&&!document.hidden&&now<activeUntil?now:null;
 return elapsed>0;
}

function playActivity(){
 samplePlayTime();
 if(!s||s.i>=25||playPaused||pageAway||document.hidden)return;
 const now=performance.now();
 activeUntil=now+PLAY_IDLE_MS;
 if(s.started)sampledAt??=now;
}

function pausePlayTime(){
 samplePlayTime();
 playPaused=true;
 sampledAt=null;
}

function resumePlayTime(){
 if(!playPaused||dlg.open)return;
 playPaused=false;
 playActivity();
}

function playTimeLabel(seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return '—';
 return Math.floor(seconds/60)+' 分 '+String(seconds%60).padStart(2,'0')+' 秒';
}

for(const name of ['pointerdown','keydown','wheel','click']){
 window.addEventListener(name,playActivity,{capture:true,passive:true});
}

function saveWhenLeaving(){
 samplePlayTime();
 sampledAt=null;
 if(s?.started&&s.i<25)save();
 sampledAt=null;
}
window.addEventListener('pagehide',saveWhenLeaving);
window.addEventListener('blur',()=>{pageAway=true;saveWhenLeaving()});
window.addEventListener('focus',()=>{pageAway=false;playActivity()});
window.addEventListener('pageshow',playActivity);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)saveWhenLeaving();
 else playActivity();
});

setInterval(()=>{
 if(samplePlayTime())save();
},10000);
