const $=s=>document.querySelector(s),main=$('main'),view=$('article'),dlg=$('dialog'),tasks=bank.tasks,Q=Object.fromEntries(bank.questions.map(q=>[q.id,q]))
const pets=['奧利','阿材的貓','阿水'],toys=['奧利玩偶','布偶貓玩偶','補給船玩偶','雪貂玩偶'],icons=[[13,34.6,59.4,11.5],[13,49.8,59,11.5],[13,66.45,59.3,11.65],[4,34,57,11],[4,49,59,11],[4,64,59,11],[24,9,80,14],[27,50,40,18]]
let trialOrder;
let s,key,page=1,sound=true,audio,busy=false,until=0,tm,trial=[],pos=50,held=false,drag=-1
const pic=n=>'assets/'+n+'.png',bg=n=>'url('+pic(n)+')',escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function sprite(n,k,c=''){return '<span class="sprite '+c+'" style="background-image:'+bg(n)+';background-position:'+(k%2*100)+'% '+(k>1?100:0)+'%"></span>'}
function actor(k){return animatedActor(k)}
function face(i){if(i>=18)return sprite(59,i-18);if(i>=14)return sprite(61,i-14);if(i===12)return '🐣';if(i===13)return wild(0);if(i>=8)return sprite(57,i-8);if(i>=3&&i<=6)return sprite(53,i-3);let [n,x,y,w]=icons[i];return '<span class="face" style="background-image:'+bg(n)+';background-size:'+10000/w+'% auto;background-position:'+((x-w/2)/(100-w)*100)+'% '+((y-w*8/9)/(100-w*16/9)*100)+'%"></span>'}
function btn(t,f,c='',attr=''){return '<button class="'+c+'" onclick="'+f+'" '+attr+'>'+t+'</button>'}
function hot(x,y,w,h,f,t,c=''){return btn('',f,'hot '+c,'aria-label="'+t+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"')}
const row=t=>'<div class="row">'+t+'</div>',go=(t,f)=>btn(t,f,'go'),card=(t,style='')=>'<div class="card" style="'+style+'">'+t+'</div>',shade='<div class="shade"></div>'
function show(n,t){if(n===58)main.style.setProperty('--valley',bg(58));main.style.backgroundImage=bg(n);view.innerHTML=t;decorate(n);mixMusic()}
function pop(t){dlg.innerHTML=t;if(!dlg.open)dlg.showModal()}
function closePop(){dlg.close();resumePlayTime()}
dlg.addEventListener('close',resumePlayTime)
function toast(t){$('.toast')?.remove();let e=document.createElement('div');e.className='toast';e.textContent=t;main.append(e);setTimeout(()=>e.remove(),1900)}
const levels={music:100,effects:100}
for(const k in levels)try{
 const v=localStorage.getItem('island.volume.'+k)
 if(v!==null&&Number.isFinite(+v))levels[k]=Math.min(100,Math.max(0,+v))
}catch{}
let effectsBus
function soundOutput(){
 if(!effectsBus){effectsBus=audio.createGain();effectsBus.gain.value=levels.effects/100;effectsBus.connect(audio.destination)}
 return effectsBus
}
function adjustLevel(el){
 const k=el.name,v=el.valueAsNumber
 levels[k]=v
 el.nextElementSibling.value=v+'%'
 try{localStorage.setItem('island.volume.'+k,v)}catch{}
 enableSound()
 const music=k==='music'
 if(v>0&&!(music?melody:sound)){
  const button=document.querySelector(music?'[onclick="musicSwitch(this)"]':'[onclick="toggleSound(this)"]')||document.createElement('button')
  if(music)musicSwitch(button);else toggleSound(button)
 }
 if(music)mixMusic()
 else if(audio)soundOutput().gain.setTargetAtTime(v/100,audio.currentTime,.015)
}
function volumePanel(){
 return '<div style="background:#fffdf6;border:2px solid #edc77b;border-radius:1em;padding:.3em .7em;margin:.45em auto">'+
 ['music','effects'].map((k,i)=>'<label style="display:grid;grid-template-columns:6em 1fr 3.4em;align-items:center;min-height:44px"><span>'+(i?'遊戲音效':'背景音樂')+'</span><input type="range" min="0" max="100" name="'+k+'" value="'+levels[k]+'" style="width:100%;padding:0;margin:0;height:40px;accent-color:'+(i?'#db7d13':'#008e83')+'" oninput="adjustLevel(this)" '+(i?'onchange="fx(&quot;tap&quot;)"':'')+'><output>'+levels[k]+'%</output></label>').join('')+'</div>'
}
function note(hz,len=.12,delay=0){if(!sound||!audio)return;let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;o.frequency.value=hz;o.connect(v);v.connect(soundOutput());v.gain.setValueAtTime(.052,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.start(t);o.stop(t+len)}
// Effects are bundled locally. The first gesture enables Web Audio on touch devices.
const sounds={
 tap:['decision1',0.0479,.21],back:['cancel2',0.2637,.35],menu:['menu1',0.1967,.52],
 correct:['correct1',0.1485],wrong:['incorrect2',0.466,.78],pass:['levelup1',0.1361],
 finale:['trumpet1',0.1463],award:['item-get1',0.2054,2.1],magic:['kira1',0.1588],
 friend:['cute-pose1',0.2789],hint:['cute-motion1',0.1492],walk:['cute-walk1',0.091,.72],
 miss:['cute-sad1',0.2959],jump:['jump-anime1',0.0975],tick:['switch1',0.0644,.16],
 water:['water-drop1',0.3037],boat:['bath-thapon1',0.2712,.44],grass:['walk-tussock1',0.2589,.63],
 camera:['camera-shutter1',0.3467],motor:['giant-motor1',0.1244,.48]
}
const loaded=new Map(),active=new Map()
let soundSerial=0,clickSerial=0
try{sound=localStorage.getItem('island.sound')!=='off'}catch{}
function enableSound(){
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)()
 if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
function silence(){
 soundSerial++
 for(const src of active.values())try{src.stop()}catch{}
 active.clear()
}
function toggleSound(el){
 sound=!sound;silence()
 el.textContent=sound?'♫ 音效':'靜音'
 try{localStorage.setItem('island.sound',sound?'on':'off')}catch{}
 if(sound){enableSound();fx('tap')}
}
async function fx(id,rate=1){
 clickSerial++
 if(!sound||!audio||document.hidden)return
 const [file,gain,limit]=sounds[id]
 const group=['tap','tick','motor','boat','jump','grass','water'].includes(id)?'action':'cue'
 const token=++soundSerial
 try{
 if(!loaded.has(file))loaded.set(file,new Promise((resolve,reject)=>audio.decodeAudioData(Uint8Array.from(atob(soundData[file]),v=>v.charCodeAt(0)).buffer,resolve,reject)))
 const buffer=await loaded.get(file)
 if(!sound||document.hidden||token!==soundSerial)return
 const old=active.get(group),now=audio.currentTime
 if(old&&old.tag===id&&now-old.when<.105)return
 if(old)old.stop()
 const src=audio.createBufferSource(),vol=audio.createGain()
 src.buffer=buffer;src.playbackRate.value=rate;src.tag=id;src.when=now
 const length=Math.min(limit||buffer.duration,buffer.duration)/rate
 vol.gain.setValueAtTime(gain,now)
 vol.gain.setValueAtTime(gain,now+length*.73)
 vol.gain.linearRampToValueAtTime(0,now+length)
 src.connect(vol);vol.connect(soundOutput())
 active.set(group,src)
 src.onended=()=>{if(active.get(group)===src)active.delete(group);vol.disconnect()}
 src.start(now);src.stop(now+length)
 }catch{loaded.delete(file);note(id==='wrong'?230:540,.08)}
}
for(const evt of ['pointerdown','keydown','touchend'])document.addEventListener(evt,()=>{if(sound)enableSound()},{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el||el.disabled||el.getAttribute('onclick')?.includes('toggleSound'))return
 if(sound)enableSound()
 const before=clickSerial,label=el.textContent
 setTimeout(()=>{if(before===clickSerial)fx(/返回|取消|關閉/.test(label)?'back':/收藏|暫停|排行榜|前20名|手冊/.test(label)?'menu':'tap')},0)
},true)

function win(cue='pass'){fx(cue);for(let i=0;i<24;i++){let e=document.createElement('b');e.className='spark';e.style.cssText='left:'+Math.random()*98+'%;top:-8%;color:'+['gold','#ff825d','#62fff2'][i%3]+';animation-delay:'+Math.random()*.5+'s';e.textContent='★';view.append(e);setTimeout(()=>e.remove(),2400)}}
async function full(){let d=document.documentElement;try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);else await (d.requestFullscreen||d.webkitRequestFullscreen).call(d)}catch{toast('請從 Safari 分享選單加入主畫面，再從主畫面開啟')}}
function tools(){return btn(melody?'♬ 音樂':'音樂關','musicSwitch(this)')+btn(sound?'♫ 音效':'靜音','toggleSound(this)')+btn('⛶ 全螢幕','full()')}
function intro(n=1){if(s&&key==='island.guest.v1'&&location.search==='?guest=1')history.replaceState(null,'',location.pathname);page=n;player=null;s=null;closePop();let u='<div class="row tools">'+tools()+(n===1?btn('🏆 全校前20名','board()')+btn('繼續冒險','login()'):'')+'</div>'
show(n,u+(n===1?hot(34,80,30,17,'intro(17)','開始冒險','pulse'):n===17?hot(54,64,39,21,'intro(18)','打開地圖','pulse'):hot(30,81,40,18,'login()','接下任務','pulse')))}
function login(){show(13,shade+card('<small>生命奇蹟島　◆　校內挑戰</small><h1>守護員報到</h1><form onsubmit="join(event)"><label>班級　<input required maxlength="10" placeholder="例如 601" id="cls"></label><br><label>姓名　<input required maxlength="16" placeholder="請輸入完整姓名" id="who"></label><p>請用自己的姓名。前 20 名會向報到的同學顯示班級、姓名與成績。</p>'+row('<button type="button" onclick="intro()">返回</button><button type="button" onclick="guestPlay()">訪客試玩</button><button class="go">報到或續玩 ▶</button>')+'</form><small id="network">換裝置前，請按暫停，等畫面顯示已同步至雲端。</small>'))}
function shuffle(arr){let a=arr.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// Keep history in the student's existing local save. Only shown questions count as seen.
function historyFor(old,tasks=bank.tasks.slice(0,10)){
 let h=old?.history||{round:0,cycle:1,answered:[],wrong:[]}
 let last=[]
 for(let z of old?.deck||[]){
  if(z.shown||z.first!==undefined||old.phase==='quiz'&&old.deck[old.i]===z)last.push(z.id)
  if(z.first!==undefined&&!h.answered.includes(z.id))h.answered.push(z.id)
  if(z.first===false&&!h.wrong.includes(z.id))h.wrong.push(z.id)
 }
 let pool=[...new Set(tasks.flatMap(t=>t.candidateQuestionIds))]
 if(pool.every(id=>h.answered.includes(id)))return {round:1,cycle:h.cycle+1,answered:[],wrong:[],last:[]}
 return {...h,last,round:(old?h.round||1:0)+1}
}
function deal(h={round:1},tasks=bank.tasks.slice(0,10)){
 // Optimize the entire assignment so that shared candidates don't block later slots.
 const weights=id=>h.round===1?0:h.round===2?+!h.last.includes(id):
  (!h.answered.includes(id)?1000:h.wrong.includes(id)?20:0)+Number(!h.last.includes(id))
 let best=-1,ids,used=new Set()
 function search(i,score){
  if(score+remaining[i]<=best)return
  if(i===tasks.length){best=score;ids=[...used];return}
  for(let id of lists[i])if(!used.has(id)){used.add(id);search(i+1,score+weights(id));used.delete(id)}
 }
 let lists=tasks.map(t=>shuffle(t.requiredQuestionId?[t.requiredQuestionId]:t.candidateQuestionIds).sort((a,b)=>weights(b)-weights(a)))
 let remaining=[...lists.map(()=>0),0]
 for(let i=lists.length-1;i>=0;i--)remaining[i]=remaining[i+1]+weights(lists[i][0])
 search(0,0)
 return ids.map(id=>({id,opt:shuffle(Q[id].options),sel:[]}))
}
function fresh(name,collection=[]){
 let history=historyFor(s&&{...s,deck:s.deck.slice(0,10)})
 let later=s?.deck.slice(10,17)||[]
 let healthHistory=later.some(z=>z.shown||z.first!==undefined)?historyFor({deck:later,history:s.healthHistory},tasks.slice(10,17)):s?.healthHistory||historyFor(null)
 let tail=s?.deck.slice(17)||[]
 let wildHistory=tail.some(z=>z.shown||z.first!==undefined)?historyFor({deck:tail,history:s.wildHistory},tasks.slice(17)):s?.wildHistory||historyFor(null)
 s={name,session:player?.session,collection,history,healthHistory,wildHistory,deck:deal(history).concat(deal(healthHistory,tasks.slice(10,17)),deal(wildHistory,tasks.slice(17))),i:0,score:0,heart:3,hint:1,streak:0,stats:[0,0,0,0],phase:page===18?'brief':'letter',ticket:0,work:{}}
 trial=[];render()
}
function upgradeSave(){
 for(const z of [...s.deck,...(s.retryGate?.question?[s.retryGate.question]:[])]){
  if(!z.opt||!Q[z.id])continue;
  const latest=new Map(Q[z.id].options.map(option=>[option.id,option]));
  // Preserve the saved order while displaying the edited wording for existing saves.
  z.opt=z.opt.map(option=>latest.get(option.id)||option);
 }
const cur=s.deck[s.i];if(s.phase==='quiz'&&cur?.first===false&&!cur.tries&&cur.misses<3&&cur.feedback!==true){cur.tries=Array(cur.misses).fill(cur.answers);s.heart=Math.min(3,s.heart+1)};for(const z of s.deck)if(['q19','q33'].includes(z.id))z.opt=z.opt.map(o=>Q[z.id].options.find(a=>a.id===o.id));
 if(s.deck.length===10){s.healthHistory=historyFor(null);s.deck.push(...deal(s.healthHistory,tasks.slice(10,17)))}
 if(s.deck.length===17){
  if(s.i>=13)s.stats[0]-=2
  if(s.i>=14)s.stats[1]-=2
  if(s.i>=16)s.stats[0]-=2
  s.wildHistory=historyFor(null);s.deck.push(...deal(s.wildHistory,tasks.slice(17)))
 }
 for(let z of s.deck)if(z.id==='q39')z.opt=z.opt.map(o=>Q.q39.options.find(v=>v.id===o.id))

 let z=s.deck.find(x=>x.id==='q38')
 if(z&&z.opt.length===5){
  z.opt=z.opt.map(o=>Q.q38.options.find(v=>v.id===o.id)).filter(Boolean)
  z.sel=[]
  if(s.deck[s.i]===z&&s.phase==='quiz'&&z.feedback!==true)delete z.feedback
 }
}
function storyAgain(){if(s.i>17||s.i===17&&['valley','quiz','map','task'].includes(s.phase))return valleyStory(true);if(s.i>10||s.i===10&&['map','task','quiz','radio'].includes(s.phase))return healthStory(true);
 pop('<section class="story">'+face(0)+'<h2>奧利的求援信</h2><p>天剛亮，奧利就叼著一封濕答答的信飛來。</p><blockquote>「昨晚大雨沖斷了橋！我們救起了黑足雪貂，可是牠回家的路不見了。」</blockquote><p>救援隊正在照顧雪貂。你接下實習守護員的任務，先到農場查清食物來源，再去健康中心核對公告，最後到森林找出安全的路。</p></section>'+go('第一章怎麼玩','briefing(true)'))
}
function briefing(replay=false){
 const content='<section class="story"><small>第一章　◆　島嶼農場</small><h1>雨後的市集</h1><p>你跟著奧利來到市集。阿材正忙著撿起被雨打落的牌子。<br>一位奶奶拿起豆漿，指著空空的架子問：</p><blockquote>「這瓶豆漿用的是哪裡的黃豆呀？」</blockquote><p>阿材搖搖頭：「標示都掉了！你能陪我回農場查一查嗎？<br>我們還得看看，新作物會不會影響田邊的動物。」</p><div class="steps">點發光地點　→　答題　→　動手完成任務</div><p>第 10 關由你決定先做哪件事，開完會就能領機台券。</p></section>'
 if(replay)return pop(content+go('回到冒險','closePop()'))
 show(51,shade+actor(2)+card(content+go('學習操作 ▶',"phase('guide')"),'left:61%;width:70%;top:50%;max-height:94%'))
}
async function join(e){e.preventDefault();let c=$('#cls').value.trim(),n=$('#who').value.trim();if(!c||!n)return toast('班級與姓名都要填寫');player=null
 if(c==='訪客'&&n==='體驗者')return guestPlay();const submit=e.target.querySelector('.go')
 if(submit.disabled)return
 submit.disabled=true
 const localKey='island.local.'+JSON.stringify([c,n])
 try{
  const v=await requestSchool('login',{c,n})
  if(!submit.isConnected)return
  key='island.cloud.'+v.id;player={c,n,session:v.session,items:v.items,revision:v.revision}
  if(v.checkpoint){
   try{
    const remote=unpack(v,c+' '+n)
    player.remote=remote
    player.last=pack(remote)
    player.status='✓ 已同步至雲端，可以換裝置'
   }catch{player=null;submit.disabled=false;$('#network').textContent='雲端存檔無法讀取，請聯絡老師。';return}
  }
 }catch(err){
  if(!submit.isConnected)return
  if(err.message==='查無學生'){submit.disabled=false;$('#network').textContent='請確認班級和姓名是否與學校名冊一致。';return}
  key=localKey
  toast('雲端尚未連線，本局為本機練習，不列入排名。')
 }
 let old;try{old=JSON.parse(localStorage.getItem(key))}catch{}
 if(player?.remote){
  if(old?.revision!==player.revision||old?.session!==player.session)old=player.remote
  delete player.remote
 }
 if(old&&old.name===c+' '+n&&(!player||!old.session||old.session===player.session)){s=old;s.collection=[...new Set([...s.collection,...(player?.items||[])])];s.session=player?.session;upgradeSave();trial=[];render();toast('歡迎回來！已接續上次進度')}else fresh(c+' '+n,player?.items||[])
 if(!player&&!dlg.open)pop('<h2>目前是本機練習</h2><p>雲端服務尚未連線。這次的進度和收藏會留在這台裝置，成績不會送到全校排行榜。</p>'+go('繼續練習','closePop()')+btn('返回首頁','intro()'))}
function save(){
 if(!s)return
 samplePlayTime()
 if(player&&Number.isInteger(player.revision))s.revision=player.revision
 let ok=true
 try{localStorage.setItem(key,JSON.stringify(s))}catch{ok=false;toast('本機無法儲存，請確認雲端同步狀態')}
 syncPocket()
 return ok
}
function phase(p){if(p==='quiz'&&!s.started)s.started=Date.now();if(p==='quiz'&&s.phase==='map')fx('walk');if(p==='home')fx('grass');if(['valley','radio','letter','arcade'].includes(p))fx('menu');s.phase=p;closePop();render();if(s.newPets?.length)setTimeout(celebrate,380)}
function nav(){return '<nav><span>🌱 '+escapeText(s.name.slice(0,10))+'　'+s.i+'/25　★ '+s.score+' 分　❤️ '+s.heart+'</span>'+row(btn('收藏 '+s.collection.length,'book()')+tools()+btn('Ⅱ 暫停','pause()'))+'</nav>'}
function pause(){if(busy)return;pausePlayTime();const saved=save();pop('<h1>冒險暫停</h1>'+escapeText(s.name)+'　◆　'+s.i+' / 25<p id="saveState">' + (player?player.status||'等待同步':saved?'✓ 進度只存本機':'無法存檔')+'</p>'+volumePanel()+row(go('繼續冒險','closePop()')+btn('錯題回顧','review()')+btn('重看故事','storyAgain()')+btn('全校前20名','board()')+btn('操作手冊','manual()')+btn('切換學生','intro()')+btn('重新挑戰','restart()')))}
function restart(){pop('<p>從第一章重玩會清除這一局的分數、進度和機台券，保留收藏。</p>'+row(btn('取消','closePop()')+go('確定重開','closePop();fresh(s.name,s.collection)')))}
function manual(){pop('<h1>守護員手冊</h1><p>第一次答對得 4 分，再試答對也能得分。遇到困難時，先看看線索，再想一想。答錯後，先訂正並完成同概念應用題，再答一道正式新題。正式新題第一次答對才解鎖任務。補充練習不扣分或愛心。</p><p>複選要選對全部。全場一次求救，可在首次送出前使用。完成任務才會前進。</p><p>會議獎勵一張保證有獎的機台券。用完機台券後，可在顯示「用 1 心加玩」時花 1 顆愛心加玩，有兩次下爪機會。愛心用完仍可通關。</p>'+go('知道了','closePop()'))}
function collect(k){
 if(s.collection.includes(k))return
 s.collection.push(k)
 if(pages[2].includes(k)){(s.newPets??=[]).push(k);if(s.phase==='end')setTimeout(celebrate,300)}
}

function stats(){return '<footer><span class="chip">'+s.stats.map((v,i)=>['📋 資訊透明','💗 健康把關','🌿 棲地保育','🐾 動物照護'][i]+' '+v).join('　│　')+'</span></footer>'}
function render(){save();clearInterval(tm);let p=s.phase
 if(s.i>=17&&['valley','map','task','home','release'].includes(p)||s.i>17&&['reward','end'].includes(p))return wildRender(p)
 if(p==='radio')return healthStory()
 if(s.i>=10&&p==='map')return port()
 if(s.i>=10&&p==='task')return healthTask()
 if(s.i>10&&(p==='reward'||p==='end'))return portResult()
if(p==='letter')return show(17,hot(54,64,39,21,"phase('route')",'打開地圖','pulse'))
if(p==='route')return show(18,hot(30,81,40,18,"phase('brief')",'接下任務','pulse'))
if(p==='brief')return briefing()
if(p==='guide')return show(19,shade+card(
 '<section class="story"><h1>守護員怎麼玩？</h1>'+
 '<div class="steps">點亮起的地點　→　答對題目　→　動手完成任務</div>'+
 '<p>每關要先答對，才能解鎖種植、救援等操作。遇到難題，可以看線索再試。答錯時先訂正，再做應用題。完成後，正式新題第一次答對才解鎖任務。</p>'+
 '<p><strong>❤️ 愛心可以加玩夾娃娃機</strong><br>每次挑戰有 3 顆愛心。用完機台券後，畫面出現「用 1 心加玩」時，就能花 1 顆愛心多玩一次。</p>'+
 '<p>愛心用完，仍可繼續答題、完成任務並通關。有機台券也可以照常玩。</p></section>'+
 go('試答看看', "phase('trial')"), 'width:72%;max-height:92%;overflow:auto'))
if(p==='trial')return quiz(true)
if(p==='quiz')return quiz(false)
if(p==='application')return application()
if(p==='task')return mission()
if(p==='arcade')return arcade()
if(p==='end')return end()
if(p==='unlock')return show(34,hot(26,81,51,18,s.streak===10?"phase('bear')":"phase('end')",'查看章末成果','pulse')+'<div class="tools chip">第二章已開放・點下方查看成果</div>')
if(p==='bear')return show(27,hot(29,81,42,18,"phase('end');book()",'查看圖鑑','pulse'))
if(p==='reward')return show(51,shade+actor(s.i%2*2+1)+nav()+card('<small>島嶼農場　✦　'+s.i+' / 10</small><h1>✓ '+tasks[s.i-1].title+'完成！</h1><p>'+s.result+'</p>'+go(s.i===10?'查看新航線':'回到農場',s.i===10?"phase('unlock')":"phase('map')"))+stats())
island()}
function island(){
let spot=[2,5,7,9].includes(s.i)?1:0
let pins=[['島嶼農場',21,21],['農產市集',52,13],['夾娃娃機',54,53],['健康中心',84,22]]
let t=pins.map(([n,x,y],i)=>btn((i===spot?'✦ ':i>1?'🔒 ':'')+n,'visit('+i+')','pin '+(i===spot?'go':''),'style="left:'+x+'%;top:'+y+'%"')+hot(x-9,y+5,18,18,'visit('+i+')',n+'入口')).join('')
window.visit=i=>{if(i===spot)return phase('quiz');pop('<h2>'+pins[i][0]+'</h2><p>'+['農場負責試種、巡查與果園記帳。','市集負責查核食品標示和公開資料。','完成第十關的農場會議，就能領取機台券。','完成第一章即可開啟航線預告。'][i]+'</p>'+go('返回地圖','closePop()'))}
let surf=[[4,54],[14,70],[92,60],[76,72],[67,16],[95,16],[35,87],[81,63]].map(([x,y],i)=>'<b class="surf" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.39+'s">✦</b>').join('')
show(51,nav()+surf+t+'<div style="position:absolute;bottom:13%;left:25%">'+btn('故事與玩法','storyAgain()')+'</div>'+actor(s.i%2*2)+'<div class="missionBar"><div><small>第一章　・　'+pins[spot][0]+'　'+s.i+' / 10</small>第 '+(s.i+1)+' 關　'+tasks[s.i].title+'</div>'+go('📍 進入任務',"phase('quiz')")+'</div>'+stats()+(s.pet!=null?'<div class="float" style="position:absolute;right:5%;top:53%">'+face(s.pet)+'</div>':''))
}
function quiz(test){let z=test?{sel:trial}:currentChallenge(),practice=!test&&z!==s.deck[s.i],q=test?{type:'multiple',prompt:'想查清果汁的原料和來源，該看哪兩項？',options:['原料表','包裝顏色','原料產地'].map((text,id)=>({text,id})),correctOptionIds:[0,2],explanation:'原料表列出材料，原料產地說明來源。包裝顏色無法證明這兩件事。'}:Q[z.id],multi=q.type==='multiple',options=z.opt||(test&&trialOrder?trialOrder.map(id=>q.options.find(o=>o.id===id)):q.options)
if(!test&&!z.shown){z.shown=true;save()}
let title=test?'試答・不計分，不扣心':practice?'第 '+(s.i+1)+' 關　◆　新題第一次答對才解鎖':'第 '+(s.i+1)+' 關　◆　正式題'
show(s.i>=17?58:s.i>=10?55:51,'<div style="position:absolute;inset:0;background:linear-gradient(90deg,#06323b22,#024954cc)"></div>'+actor(s.i%2*2)+nav()+'<div class="card quiz '+q.id+'"><small>'+title+'　｜　'+(multi?(q.id==='q39'?'複選 3 項':q.id==='q38'||test?'複選 2 項':'複選 '+q.correctOptionIds.length+' 項'):'單選 1 項')+'</small><div class="scroll"><strong>'+escapeText(q.prompt)+'</strong>'+(z.misses>=3?'<div class="advice guide">看看每個選項的內容，再選出正確答案。</div>':'')+options.map((a,i)=>btn('ABCDEFG'[i]+'　'+escapeText(a.text),'toggle('+i+')','choice '+(z.sel.includes(a.id)?'on':''))).join('')+'</div>'+row((test?btn('操作手冊','manual()'):btn('求救 ×'+s.hint,'helpMe()','',practice||z.first!==undefined||!s.hint?'disabled':''))+'已選 '+z.sel.length+' 項'+go('確認送出','submitQ()'))+'</div>'+stats())
if(!test)openBook(q.book?q.title:null,q.prompt,s.i>=17?58:s.i>=10?55:51,q.id)
window.toggle=i=>{let id=options[i].id;if(!multi)z.sel=[id];else if(z.sel.includes(id))z.sel.splice(z.sel.indexOf(id),1);else z.sel.push(id);let left=view.querySelector('.caseBody')?.scrollTop,y=$('.scroll').scrollTop;quiz(test);if(left)view.querySelector('.caseBody').scrollTop=left;$('.scroll').scrollTop=y;save()}
window.helpMe=()=>{if(practice||!s.hint||z.first!==undefined)return;fx('hint');s.hint=0;save();quiz(false);pop(face(0)+'<h2>奧利的線索</h2><p>'+escapeText(q.hint)+'</p>'+go('回去作答','closePop()'))}
function errorSheet(){
 const guide=z.misses>=3
 if(!guide)return '<h2>再想一想！</h2>'+(test?'':'<p>先訂正這一題，再挑戰同概念的應用題。</p>')+'<p>'+escapeText(test?'看看包裝上哪些字能告訴你果汁是用什麼做的。':q.hint||'再讀一次題目，找出關鍵字。')+'</p>'+go('再試一次','afterRead()')+'<p id="timer"></p>'
 const rows=options.map((o,j)=>reviewLine(o,j,q.correctOptionIds,z.sel)).join('')
 const answers=options.filter(o=>q.correctOptionIds.includes(o.id)).map(o=>escapeText(o.text)).join('、')
 const label=test?'試答練習，不扣分也不扣心':'第 '+(s.i+1)+' 題　◆　一起訂正　｜　剩餘愛心 '+s.heart
 const tip='正確答案　'+answers+'<br>回去訂正時，請依照選項內容重新選擇。<br>'+(!practice&&z.misses===3?'愛心 −'+(z.lost??0)+'，扣 '+z.cost+' 分，剩 '+s.score+' 分（最低 0 分）':'本題已提示，不再扣分')
 return '<section class="revision mistakes"><h2>'+label+'</h2><div class="advice '+(guide?'guide':'')+'">'+tip+'</div><div class="reading">'+questionText(q)+rows+'<blockquote><b>想一想</b>　'+(test?escapeText(q.explanation):explainBook(q))+'</blockquote></div>'+row(go('回去訂正','afterRead()'))+'<p role="alert" id="timer"></p></section>'
}
function feedback(ok){const needsApplication=!test&&z.first===false&&!z.application?.passed;pop(!ok?errorSheet():actor((s.i%2)*2+(ok?1:0))+'<h1>'+(ok?'🎉 答對了！':'再試一次！')+'</h1><small>'+(test||practice?'練習不計分':z.first?'答對 ＋4 分':z.earned?'答對 ＋'+z.earned+' 分':'訂正成功，不補分')+'</small>'+(needsApplication&&ok?'<p>先完成應用題，再挑戰一道正式新題。</p>':'')+'<p>'+(test?escapeText(q.explanation):explainBook(q))+'</p>'+go(ok?test?'前往農場':needsApplication?'挑戰應用題':'開始任務':'回去訂正','afterRead()')+'<p role="alert" id="timer"></p>');if(ok)win('correct');else fx('wrong')
let notice
window.afterRead=()=>{if(Date.now()<z.read){const el=$('#timer');el.textContent='請仔細閱讀';clearTimeout(notice);notice=setTimeout(()=>el.textContent='',950);return}clearInterval(tm);delete z.feedback;if(!ok&&test){
 trial=[];
 trialOrder=reshuffleChoices(options.map(o=>o.id));
}else if(!ok){
 z.originalOrder??=options.map(o=>o.id)
 const next=shuffle(options)
 if(z.misses>=3){
  const isCorrect=o=>q.correctOptionIds.includes(o.id)
  // Move at least one correct answer to a different letter during correction.
  const firstChanged=next.findIndex((o,j)=>isCorrect(o)!==isCorrect(options[j]))
  if(firstChanged<0){
   const other=next.findIndex(o=>isCorrect(o)!==isCorrect(next[0]))
   if(other>0)[next[0],next[other]]=[next[other],next[0]]
  }
 }
 if(next.every((o,j)=>o.id===options[j].id))next.push(next.shift())
 z.opt=next
 z.sel=[]
}
 if(ok&&needsApplication)return openApplication()
 phase(ok?(test?'map':'task'):test?'trial':'quiz')
 }}
window.submitQ=()=>{if(dlg.open)return;if(q.id==='q39'&&z.sel.length!==3)return toast('請選出三項');if(q.id==='q38'&&z.sel.length!==2)return toast('這一題請選兩項');if(!z.sel.length)return toast('請先選答案');let ok=z.sel.length===q.correctOptionIds.length&&z.sel.every(id=>q.correctOptionIds.includes(id))
if(!test&&z.first===undefined)z.tries=[]
if(!test&&z.tries&&z.tries.length<3)z.tries.push(z.sel.slice())
if(!test&&!practice&&ok&&z.first===false&&z.tries&&z.misses<3){z.earned=4-z.misses;s.score+=z.earned}
if(!test&&z.first===undefined){z.answeredAt=Date.now();z.answers=z.sel.slice();z.first=ok;if(!practice){if(ok){s.score+=4;s.streak++;if(s.streak===10)collect(7)}else{s.streak=0}}}
if(!ok&&!test){
 z.misses=(z.misses||0)+1
 if(!practice&&z.misses===3){z.lost=z.tries&&s.heart>0?1:0;s.heart-=z.lost;z.cost=Math.min(z.tries?3:5,s.score);s.score-=z.cost}
}
if(ok&&!test&&z.misses>=3)z.corrected=true;
z.feedback=ok;z.read=Date.now()+(ok||z.misses>=3?2000:0);save();feedback(ok)}
if(z.feedback!==undefined)feedback(z.feedback)}
dlg.oncancel=e=>{if($('#timer'))e.preventDefault()}

function done(result,bonus=-1){if(s.phase!=='task')return;if(bonus>=0){s.stats[bonus]+=2;result+='　'+['資訊透明','健康把關','棲地保育','動物照護'][bonus]+' ＋2'}s.result=result;delete s.retryGate;s.i++;s.work={};phase('reward');win([10,17].includes(s.i)?'finale':s.i===1?'friend':s.i===18?'magic':'pass')}
function mission(){let i=s.i,w=s.work,body='',title=tasks[i].title
if(i===0)body='<p>誰要陪你守護農場？</p>'+row(pets.map((p,k)=>btn(face(k)+p,'partner('+k+')','toy mini')).join(''))
if(i===1||i===2){let crop=i===1,choice=w.pick
show(crop?29:30,'<div class="tools">'+btn("Ⅱ 暫停","pause()")+"</div>"+[0,1].map(k=>hot((crop?41:34)+k*(crop?26:28),crop?31:25,crop?25:27,crop?42:52,'pick('+k+')',(crop?['耐旱玉米','抗蟲玉米']:['甲','乙'])[k],choice===k?'onMark':'')).join('')+hot(crop?48:40,79,43,18,'checkPick()','確認')+(choice!=null?'<b style="position:absolute;top:33%;left:'+((crop?42:35)+choice*27)+'%;font-size:4cqw;pointer-events:none">✅</b>':''))
window.pick=k=>{w.pick=k;render()}
window.checkPick=()=>{if(choice==null)return toast('先點一個選項');if(choice!==(crop?0:1))return toast(crop?'想想缺水和蟲害有何不同。':'找找看，哪一盒寫了產地？');if(!crop)return done('乙標出黃豆產地，方便居民查證。',0);w.plant=true;render()}
if(w.plant){
let k=w.step||0
let fx=k===2?Array.from({length:12},(_,i)=>'<b class="rain" style="left:'+(37+i*2.5)+'%;animation-delay:'+i*.05+'s">💧</b>').join(''):''
show(51,shade+nav()+actor(k===3?3:2)+'<div class="farm"><h1>耐旱玉米　・　'+['種子','發芽','展葉','結穗'][k]+'</h1><button class="field" aria-label="照顧玉米" onclick="plant()">'+sprite(52,k,k<2?'early':k===2?'late':'corn')+fx+'</button><div class="chip">'+(k===3?go('完成試種',"done('耐旱品種仍然需要水。')"):['輕點種子，覆土播種','輕點幼苗，補充水分','輕點葉片，觀察生長'][k])+'</div></div>')}

window.plant=()=>{if(w.step===3)return;w.step=Math.min(3,(w.step||0)+1);if(w.step<3)fx(w.step===1?'grass':'water');render();if(w.step===3)win('magic')};return}
if([3,6,7].includes(i)){
let [prompt,cards,trays,answer,msg]=({
3:['今年調查了兩塊試種田。',['甲田少了 3 處蟲害','明年是否仍有效？','乙田多收 2 籃','附近昆蟲會改變嗎？'],['觀察到的效果','需要繼續確認'],[0,1,0,1],'已把研究牌掛上觀察牆。'],
6:['這是另一筆果園帳單。哪些是多賣的錢？哪些是多花的錢？',['水果多賣 800 元','種子多花 300 元','運費多花 100 元'],['多賣的錢','多花的錢'],[0,1,1],'多花 300 ＋ 100 ＝ 400 元。多賣 800 元，扣掉費用後多賺 400 元。'],
7:['打開寶箱，找出可以公開的紀錄。',['每年都能豐收','本次蟲害減少','今年收成 8 籃','所有地方都適用'],['觀察紀錄','待查證的說法'],[1,0,0,1],'已將觀察紀錄公開。']})[i]
if(!w.order)w.order=shuffle(cards.map((_,j)=>j));w.loc??={};save()
function tile(k){return btn(cards[k],'event.stopPropagation();chooseCard('+k+')','drag '+(k===w.active?'on':''),'data-k="'+k+'"')}
body='<small>'+prompt+'</small><p>拖曳卡片，或點卡片再點分類框</p>'+row(w.order.filter(k=>w.loc[k]==null).map(tile).join(''))+'<p></p>'+row(trays.map((t,j)=>'<div tabindex="0" role="button" data-tray="'+j+'" class="tray" onclick="place('+j+')" onkeydown="if(event.key===\'Enter\')place('+j+')">'+t+row(w.order.filter(k=>w.loc[k]===j).map(tile).join(''))+'</div>').join(''))+'<p></p>'+go('確認分類','classify()')
window.chooseCard=k=>{w.active=k;render()}
window.place=j=>{if(w.active==null)return;w.loc[w.active]=j;delete w.active;render()}
window.classify=()=>{if(!answer.every((v,k)=>w.loc[k]===v))return toast('再檢查每張卡片的分類');if(i===6||i===7){let items=i===6?['500 元','400 元','1200 元']:['每年都能豐收','今年收成 8 籃'];pop((i===6?'<h2>果園小帳本</h2><div class="ledger">'+cards.map(t=>'<b>'+t+'</b>').join('')+'</div><p>扣掉多花的兩筆費用，果園比原來多賺多少錢？</p>':'<h2>選一張有證據的卡片公開</h2>')+row(items.map((t,j)=>btn(t,'calc('+j+')')).join(''))+'<p id="why"></p>');window.calc=k=>{if(k===1)done(msg,i===7?0:-1);else $('#why').textContent=i===6?'先算 300 ＋ 100，再從 800 元裡扣掉這筆錢。':'只能公開已經觀察到的結果。'}}else done(msg)}
}
if(i===4||i===8){let field=i===4,items=field?['🦋 蝴蝶','🪧 路牌','🌼 野花','🪨 石頭','🐝 蜜蜂']:['甲・冷藏 2 天','乙・常溫 4 天','丙・冷藏 4 天','丁・冷藏 3 天'],solution=field?[0,2,4]:[1,2];w.mark??=[]
body='<p>'+(field?'從右邊選出三種生物，再按「確認紀錄」。':'同一批水果要比較溫度的影響，請選兩筆天數相同的紀錄。')+'</p><div class="survey">'+(field?'<div class="farmScene" style="background-image:'+bg(5)+'"></div>':'')+'<div class="field">'+items.map((t,k)=>btn(t,'mark('+k+')',w.mark.includes(k)?'on':'')).join('')+'</div></div><p></p>'+go('確認紀錄','match()')
window.mark=k=>{w.mark=w.mark.includes(k)?w.mark.filter(v=>v!==k):w.mark.concat(k);render()}
window.match=()=>solution.length===w.mark.length&&solution.every(k=>w.mark.includes(k))?done(field?'已標記田邊植物和昆蟲。':'同為 4 天，才方便比較溫度的影響。',field?2:-1):toast(field?'找出植物和昆蟲。':'只改變溫度，天數要一樣。')}
if(i===5)body='<p>翻開檔案，挑出能用來討論食品安全的證據。</p>'+row(['廣告海報','評估報告','銷售排行'].map((t,k)=>btn('📂 '+t,'filePick('+k+')',w.doc===k?'on':'')).join(''))+'<h2>'+(['「好吃又安心！」','列出評估方法、結果與限制','本月最熱賣商品'][w.doc]||'請點選檔案')+'</h2>'+go('提交這份資料','fileCheck()')
window.filePick=k=>{w.doc=k;render()};window.fileCheck=()=>w.doc===1?done('評估方法和結果可以供人查核。',0):toast('找出能看見評估過程的資料。')
if(i===9)body='<section class="meeting"><p>市集明天要重新開張，阿材請你代表守護隊投票。</p><p>島民想知道食物從哪裡來，農夫也想知道新作物會不會影響蜜蜂。<br>今天的人手只夠先做一件事，你會先幫誰？</p>'+row(['<b>先幫島民看懂標示</b>查清豆漿的原料和產地，<br>把資料寫在攤位的牌子上。<small>資訊透明 +4　健康把關 +2</small>','<b>先去田邊觀察蜜蜂</b>記下試種前後的蜜蜂數量，<br>把觀察結果貼在公告欄。<small>棲地保育 +4　資訊透明 +2</small>'].map((t,k)=>btn(t,'vote('+k+')',w.vote===k?'on':'','aria-pressed="'+(w.vote===k)+'"')).join(''))+'<p class="foot">'+(w.vote==null?'兩案都能過關。加的是島嶼指標，不影響答題分數。':w.vote?'你決定先觀察蜜蜂，之後再補標示。':'你決定先補標示，之後再觀察蜜蜂。')+'</p></section>'+go('確認決策','decide()')
window.vote=k=>{w.vote=k;render()};window.decide=()=>{if(w.vote==null)return toast('請先選擇方案');s.vote=w.vote;s.stats[0]+=s.vote?2:4;s.stats[s.vote?2:1]+=s.vote?4:2;s.ticket=1;if(s.streak===10)collect(7);done((s.vote?'先觀察蜜蜂・棲地保育 +4、資訊透明 +2':'先補食品標示・資訊透明 +4、健康把關 +2')+'<br>🎟 獲得機台券 1 張！')}
show(i===7?31:51,shade+nav()+card('<h1>'+title+'</h1>'+body,'width:78%')+stats())
}
function partner(k){s.pet=k;collect(k);done(pets[k]+' 加入了你的守護隊！')}
function end(){show(34,shade+nav()+card('<small>第二章・健康中心已解鎖</small><h1>第一章完成！　'+s.score+' / 40 分</h1><p>'+escapeText(s.name)+'　'+(s.vote?'先觀察蜜蜂':'先補食品標示')+'</p>'+row(s.collection.map(face).join(''))+'<p>🎟 機台券 '+s.ticket+'　❤️ '+s.heart+'　'+(s.extra?'已加玩':'本章可加玩一次')+'</p>'+row(go('前往健康中心',"phase('radio')")+(s.ticket?go('使用機台券','startGame(false)'):s.heart&&!s.extra?go('用 1 心加玩','startGame(true)'):'')+btn('查看收藏','book()')+btn('重新挑戰','restart()')+btn('稍後再玩','intro()')),'width:74%')+stats())}
function startGame(extra){if(s.phase!=='end')return;if(extra){if(!s.heart||s.extra)return;s.heart--;s.extra=true}else{if(!s.ticket)return;s.ticket--}
s.game={extra,tries:0,list:shuffle(s.i===25?regular:s.i>=17?[8,9,10,11]:[3,4,5,6]).sort((a,b)=>Number(s.collection.includes(a))-Number(s.collection.includes(b))).slice(0,3)};pos=50;phase('arcade')}
function arcade(){let g=s.game;pos=g.pos??50
show(4,'<div style="position:absolute;inset:0;background:#042f4455;backdrop-filter:blur(2px)"></div>'+nav()+'<div class="chip" style="position:absolute;top:10%;left:50%;transform:translateX(-50%);white-space:nowrap">'+(g.extra?'加玩・剩 '+(2-g.tries)+' 爪':'基本券・保證有獎')+'　'+(g.target==null?'先點想夾的獎品':'對準 '+prizeName(g.list[g.target])+'，再下爪')+'</div><div class="machine"><div class="rail"></div>'+g.list.map((k,j)=>btn(face(k)+prizeName(k),'target('+j+')','toy '+(g.target===j?'on':''),'style="left:'+[18,50,82][j]+'%"')).join('')+'<div class="exit">出口</div><div class="claw"><svg viewBox="0 0 100 120"><defs><linearGradient id="steel"><stop stop-color="#25405c"/><stop offset=".35" stop-color="white"/><stop offset=".65" stop-color="#aac8e2"/><stop offset="1" stop-color="#243745"/></linearGradient></defs><path stroke="url(#steel)" stroke-width="8" d="M50 0V45"/><g fill="none" stroke="url(#steel)" stroke-width="9" stroke-linecap="round"><path class="jaw" style="--angle:-15deg" d="M42 45Q-10 82 22 110"/><path class="jaw" style="--angle:15deg" d="M58 45Q110 82 78 110"/></g><rect x="23" y="18" width="54" height="37" rx="14" fill="#fa603d" stroke="#ffdf54" stroke-width="4"/><circle cx="50" cy="36" r="10" fill="#fff4c3"/><circle cx="50" cy="36" r="6" fill="#12baaf"/></svg></div></div><div class="row" style="position:absolute;top:79%;width:100%">'+btn('◀ 左移','move(-8)')+go('下爪','drop()')+btn('右移 ▶','move(8)')+btn('對準協助','aim()')+'</div><footer><span class="chip">拖曳玻璃窗或用方向鍵移動・空白鍵下爪</span></footer>');move(0)}
function target(k){if(busy||s.game.tries)return;s.game.target=k;render()}
function move(d){if(busy||!$('.claw'))return;if(d&&Math.abs(d)>=1)fx('tick');pos=Math.max(10,Math.min(90,pos+d));$('.claw').style.left=pos+'%';if(d){s.game.pos=pos;if(!held)save()}}
function aim(){if(s.game.target==null)return toast('先選獎品');move([18,50,82][s.game.target]-pos)}
function drop(){let g=s.game;if(busy)return;if(g.target==null)return toast('先點選獎品');busy=true;let ok=Math.abs(pos-[18,50,82][g.target])<7;$('.claw').classList.add('down');fx('motor',.93)
const arm=$('.claw'),prize=$('.machine').querySelectorAll('button')[g.target]
setTimeout(()=>{arm.classList.add('grip');fx('tick')},520)
setTimeout(()=>{arm.classList.remove('down');if(ok){prize.classList.add('flying');prize.style.bottom='39%';fx('motor',1.15)}},710)
if(ok){
 setTimeout(()=>{arm.style.transition='left .6s';arm.style.left=prize.style.left='9%';fx('motor')},1300)
 setTimeout(()=>{arm.classList.remove('grip');prize.style.bottom='-30%';fx('jump')},1950)
}
setTimeout(()=>{busy=false;g.tries++;if(!ok&&(!g.extra||g.tries<2)){fx('miss');render();toast('落點偏'+(pos<[18,50,82][g.target]?'左':'右')+'，可按對準協助');return}
let k=g.list[g.target];if(ok)collect(k);s.game=null;phase('end');if(ok)win('award');else fx('miss');pop((ok?face(k)+'<h1>夾到了！'+prizeName(k)+'</h1>已加入收藏':'<h1>加玩結束</h1>下次再挑戰！')+'<p></p>'+go('查看成果','closePop()'))},ok?2540:1450)}
document.addEventListener('keydown',e=>{if(!$('.claw')||dlg.open||busy)return;if(e.key==='ArrowLeft')move(-4);if(e.key==='ArrowRight')move(4);if(e.code==='Space'){e.preventDefault();drop()}})
view.onpointerdown=e=>{if(e.target.closest('.drag')){drag=+e.target.closest('.drag').dataset.k;return}if(e.target.closest('.machine')&&!e.target.closest('button')){held=true;view.setPointerCapture(e.pointerId);view.onpointermove(e)}}
view.onpointermove=e=>{if(held&&$('.machine')){let r=$('.machine').getBoundingClientRect();move((e.clientX-r.left)/r.width*100-pos)}if(drag!==-1){let el=$('[data-k="'+drag+'"]');if(el){el.style.opacity='.55';let t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tray');document.querySelectorAll('.tray').forEach(a=>a.style.borderStyle=t===a?'solid':'dashed')}}}
view.onpointercancel=()=>{if(held)save();held=false;drag=-1}
view.onpointerup=e=>{if(held)save();held=false;if(drag!==-1){let t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tray');if(t&&(!document.elementFromPoint(e.clientX,e.clientY).closest('.drag')||+document.elementFromPoint(e.clientX,e.clientY).closest('.drag').dataset.k!==drag)){s.work.active=drag;place(+t.dataset.tray)}else{let el=$('[data-k="'+drag+'"]');if(el)el.style.opacity=1}drag=-1}}
intro()


function guestPlay(){
 player=null;key='island.guest.v1';s=null;trial=[];closePop()
 let old
 try{old=JSON.parse(localStorage.getItem(key))}catch{}
 if(old?.name==='訪客 體驗者'&&old.deck?.length===25){s=old;upgradeSave();render()}
 else fresh('訪客 體驗者')
 toast('訪客試玩・進度只存本機，不列入排名')
}
if(new URLSearchParams(location.search).get('guest')==='1')guestPlay()
