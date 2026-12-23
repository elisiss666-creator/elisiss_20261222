let melody=true,beat=0,lastTrack=-1,musicBus
try{melody=localStorage.getItem('island.music')!=='off'}catch{}
const tunes=[
 [0,2,4,7,9,7,4,2,5,9,12,9,7,4,2,null,0,4,7,12,11,9,7,4,5,4,2,7,0,null,null,null],
 [7,null,9,11,14,null,12,9,5,null,9,12,16,14,12,null,7,11,14,null,12,9,7,4,2,5,9,7,4,null,2,null],
 [0,null,3,7,10,null,7,5,3,5,7,null,12,null,10,7,8,null,12,15,14,12,10,7,5,7,3,2,0,null,null,null]]
function musicSwitch(el){
 melody=!melody;el.textContent=melody?'♬ 音樂':'音樂關'
 try{localStorage.setItem('island.music',melody?'on':'off')}catch{}
 if(melody)enableSound()
 mixMusic()
}
function mixMusic(){
 if(!audio)return
 if(!musicBus){musicBus=audio.createGain();musicBus.gain.value=0;musicBus.connect(audio.destination)}
 musicBus.gain.setTargetAtTime(!melody||document.hidden||!s?0:((dlg.open&&!dlg.querySelector('input[type=range]'))||s.phase==='quiz'?.61:.76)*levels.music/100,audio.currentTime,.12)
}
document.addEventListener('click',()=>{if(melody)enableSound();mixMusic()},{capture:true})
document.addEventListener('visibilitychange',mixMusic)
setInterval(()=>{
 if(!audio||!melody||!s||document.hidden||audio.state!=='running')return
 mixMusic()
 let track=s.i>=17?2:s.i>=10?1:0
 if(track!==lastTrack){beat=0;lastTrack=track}
 function pluck(n,d,v,type){
 if(n==null)return
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type=type;o.frequency.value=261.6256*Math.pow(2,(n+track*2)/12)
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.00001,t+d)
 o.connect(g);g.connect(musicBus);o.start();o.stop(t+d)
 }
 const j=beat%32,a=track===2?[0,3,8,5]:[0,5,9,7],root=a[Math.floor(j/8)]
 if(j%4===0)pluck(root-12,1.65,.058,'sine')
 if(j%4===2)pluck(root-5,1.2,.026,'triangle')
 pluck(tunes[track][j],.95,.068,track===0?'triangle':'sine')
 if(beat%64>31&&j%4===1)pluck(root+12,1.35,.025,'sine')
 beat++
},335)
function decorate(n){
 if(!s||s.phase!=='map'||![51,55,58].includes(n))return
 view.insertAdjacentHTML('beforeend','<div class="weather" aria-hidden="true">'+Array.from({length:13},(_,i)=>'<i style="left:'+(i*23%93+3)+'%;top:'+(n===58?43+i*13%28:50+i*11%25)+'%;animation-delay:-'+i*.38+'s">✦</i>').join('')+'<span class="fly">🦋</span><span class="fly other">'+(n===55?'🕊️':'🦋')+'</span></div>')
}
function animatedActor(k){
 const style='background-image:'+bg(54)+';background-position:'+k%2*100+'% '+(k>1?100:0)+'%'
 return '<span class="sprite actor pose'+k+'" style="background:none"><i style="'+style+'"></i><i style="'+style+'"></i><i style="'+style+'"></i></span>'
}
function honor(list,p=0){
 window.flipRank=k=>honor(list,k)
 pop('<section class="honor" style="background-image:'+bg(63)+'"><div class="rankBox"><h2>生命奇蹟島　◆　全校前 20 名</h2><div class="rankBody"><table class="ranking"><thead><tr><th>名次</th><th>班級</th><th>姓名</th><th>分數</th><th>通關時間</th><th>成就</th></tr></thead><tbody>'+list.slice(p*10,p*10+10).map((v,j)=>'<tr><td>'+(p===0&&j<3?'<b class="medal m'+j+'">'+(j+1)+'</b>':p*10+j+1)+'</td><td>'+escapeText(v.c)+'</td><td>'+escapeText(v.n)+'</td><td>'+v.score+'</td><td>'+(v.seconds?Math.floor(v.seconds/60)+'分'+String(v.seconds%60).padStart(2,'0')+'秒':'—')+'</td><td>'+escapeText(v.title)+'守護者</td></tr>').join('')+'</tbody></table>'+(list.length?'':'等待第一位守護員通關！')+'</div><small>每人取最佳成績。同分依序比未求救、高難度題答對數、通關較快，最後才抽籤。</small>'+row((list.length>10?btn(p?'前 10 名':'第 11～20 名','flipRank('+(1-p)+')'):'')+go('返回','closePop()'))+'</div></section>')
}
function syncPocket(){
 if(!player||!s)return
 const u=player,game=s
 const data={items:s.collection.slice(),progress:s.i,attempts:s.deck.filter(z=>z.answers).map(z=>[z.id,z.answers,z.answeredAt||0,z.tries||null,!!z.corrected])}
 const stamp=JSON.stringify(data)
 if(stamp===u.last)return
 u.last=stamp
 u.queue=(u.queue||Promise.resolve()).then(async()=>{
 if(player!==u)return
 const result=await requestSchool('sync',data)
 if(player===u&&game===s&&result.items.some(k=>!s.collection.includes(k))){
 s.collection=[...new Set([...s.collection,...result.items])];save()
 }
 }).catch(()=>{u.last=null;if(player===u)toast('校內同步暫停，已保留本機進度')})
}
window.addEventListener('online',()=>{if(player){player.last=null;syncPocket()}})
