const marine=['海豚玩偶','海龜玩偶','海豹玩偶','企鵝玩偶']
function prizeName(k){if(k>=18)return forestPrizes[k-18];return k>=8?marine[k-8]:toys[k-3]}
function healthStory(replay=false){
 const letter='<section class="story bay"><small>第二章　◆　健康中心與碼頭</small><h1>海灣另一頭的呼叫</h1><p>農場會議剛結束，阿材正要去'+(s.vote?'田邊觀察蜜蜂':'市集補上食品標示')+'，對講機突然響了。</p><blockquote>「這裡是東灣！橋斷了，大家過不了河。有人說明天的說明會取消了，是真的嗎？」</blockquote><p>東灣居民和照顧黑足雪貂的救援隊，都在等消息和物資。</p><div class="routePlan">'+sceneStrip(10)+'<div><b>你的任務</b><br>① 查公告，確認說明會是否照常。<br>② 對照貨單，開快艇送物資。<br>③ 決定下週優先提供的服務。</div></div><p></p></section>'
 if(replay)return pop(letter+go('回到冒險','closePop()'))
 show(55,shade+actor(2)+nav()+card(letter+go('前往碼頭 ▶',"phase('map')"),'width:72%;left:61%')+stats())
}
function port(){
 const target=[1,0,2,2,1,0,0][s.i-10]
 const pins=['健康中心','公告欄','補給碼頭'].map((t,i)=>btn((i===target?'✦ ':'')+t,i===target?"phase('quiz')":"toast('請先到發光的地點完成任務')",'pin '+(i===target?'go':''),'style="left:'+ [22,50,85][i]+'%;top:'+ [24,32,37][i]+'%"')).join('')
 show(55,nav()+pins+actor(0)+'<div style="position:absolute;bottom:14%;left:24%">'+btn('重看故事','healthStory(true)')+'</div><div class="missionBar"><div><small>第二章　健康航線　'+(s.i-10)+' / 7</small>第 '+(s.i+1)+' 關　'+tasks[s.i].title+'</div>'+go('進入任務',"phase('quiz')")+'</div>'+stats())
}
// Each record stays on screen while the player makes a decision.
const jobs=[
 ['有人說明天不用出門了。請參考健康中心的通知，選出兩張正確的字卡，拼成海報。','最新通知　｜　明早 9 點在東灣活動中心舉辦防護說明會。只有戶外遊行取消。',['明早 9 點照常舉辦說明會','所有活動都取消','地點在東灣活動中心','請到西灣碼頭集合'],[0,2],'取消的是遊行。居民看了海報，知道明早要去哪裡聽說明了。',1],
 ['碼頭有三箱手冊。阿材只要送一箱。請看出貨單，選出箱號和地點都一樣的箱子。','出貨單　　箱號 <b>B16</b>　　送到 <b>東灣</b>',['B61　東灣','B16　西灣','B16　東灣'],[2],'箱號和地點都對上了！你把東灣的手冊送上快艇。',1],
 ['阿材把出貨單上的數量抄到船上的本子裡，有一筆抄錯了。每一欄從上往下看，點選數量不同的那一筆。','出貨單　｜　手冊 30 本　・　毛巾 12 條　・　飲水 20 瓶',['手冊 30 本','毛巾 21 條','飲水 20 瓶'],[1],'你和阿材重新數過毛巾，把 21 條改回 12 條。救援隊現在知道能領到多少物資了。',0],
 ['東灣的志工只等到上午 10 點。請看預計抵達時間，選一班能在 10 點前把物資送到東灣的快艇。','目的地　東灣　｜　下方列的是抵達時間，三班都還沒出發。',['東灣　10:30','西灣　09:00','東灣　09:40'],[2]],
 ['卸完貨，居民拿來一張新疫苗的廣告。請看島上的正式公告，選兩句有根據的話貼在留言板。','島上模擬公告　｜　主管機關已收到申請，仍在審查。尚未公布適用對象。',['已經通過審查','還在審查中','所有人都適用','還不知道哪些人適用'],[1,3],'收到申請只是開始審查。居民決定等正式結果公布後，再更新留言板。',1],
 ['東灣和西灣都辦了說明會。兩地報名人數不同，如果都以 10 人報名來算，哪裡來的人比較多？','東灣　20 人報名，16 人到場　｜　西灣　50 人報名，30 人到場',['每 10 人中，東灣來的人較多','每 10 人中，西灣來的人較多','兩邊來的人一樣多'],[0],'每 10 人報名，東灣相當於來了 8 人，西灣來了 6 人。東灣到場的比例較高。',0],
 ['兩灣都希望下週有人來解答新問題，但健康中心只能派出一組人。東灣居民過不了橋，西灣居民則看不懂公告。你會先幫哪一邊？','兩案都能過關。點選方案看它會帶來什麼改變，再確認你的決定。',['派船到東灣<br>舉辦說明會','替西灣重寫公告<br>並回答居民的問題']]
]
const plans=['東灣居民不用過橋，就能當面提問。西灣的公告要等到再下一週才能改。<br>健康把關 ＋5　資訊透明 ＋1','西灣居民看得懂公告，也知道去哪裡問。服務船要等到再下一週才能去東灣。<br>資訊透明 ＋4　健康把關 ＋2']
function outcomeArt(index, description, extra=false){
 const x=index%2*100,y=Math.floor(index/2)*100/3
 return '<span class="outcomeArt'+(extra?' extraOutcome':'')+'" role="img" aria-label="'+description+'" style="background-position:'+x+'% '+y+'%"></span>'
}
const extraOutcomes={
 2:[0,'農夫在田裡查看已經結穗的玉米'],
 14:[1,'東灣志工從快艇接到手冊、毛巾和飲水'],
 18:[2,'小星光從魔法蛋裡破殼'],
 22:[3,'小狐狸從吊籃轉移到照護站的休息墊'],
 19:[4,'巡查相機拍到小狐狸站在草叢旁'],
 20:[5,'小豆的休息區有乾淨的水碗和新的墊料'],
 8:[6,'島民在公告欄查看果園的觀察紀錄'],
 11:[7,'東灣居民在活動中心確認說明會資訊']
}
function missionOutcome(){
 const extra=extraOutcomes[s.i]
 if(extra)return outcomeArt(extra[0],extra[1],true)
 switch(s.i){
 case 10:
  return s.vote===1?outcomeArt(1,'農夫和守護員在田邊觀察蜜蜂'):s.vote===0?outcomeArt(0,'居民在市集攤位閱讀新的食品標示'):''
 case 17:
  return s.healthVote===1?outcomeArt(3,'西灣居民和護理師一起閱讀新公告'):s.healthVote===0?outcomeArt(2,'東灣居民在碼頭涼亭向服務隊提問'):''
 case 21:
  return outcomeArt(6,'復育的草地長出植物，洞口保持暢通')
 case 24:
  return s.wildVote===1?outcomeArt(5,'照護團隊討論動物的照護與暫停規則'):s.wildVote===0?outcomeArt(4,'草地步道修復後，動物有草叢可以躲藏'):''
 default:
  return ''
 }
}
function missionArt(n){
 return '<span class="missionArt" aria-hidden="true" style="background-position:'+n%3*50+'% '+Math.floor(n/3)*100/3+'%"></span>'
}
function healthTask(){
 const w=s.work,j=s.i-10,[why,data,opts,answer]=jobs[j]
 if(w.sailing)return sea()
 w.picks??=[]
 let body='<section class="story bay"><small>第二章　◆　第 '+(s.i+1)+' 關</small><h2>'+tasks[s.i].title+'</h2><p>'+(j<6?missionArt(j+4):'')+why+'</p><div class="record">'+data+'</div></section>'
 if(j===1||j===2){
 const boxes=j===1?['箱號 B61<br>送到東灣','箱號 B16<br>送到西灣','箱號 B16<br>送到東灣']:opts
 if(j===2)body=body.split('<div class="record">')[0]+'</section>'
 body+='<div class="compare">'+boxes.map((t,k)=>'<div>'+(j===2?'<b>出貨單</b>'+['手冊 30 本','毛巾 12 條','飲水 20 瓶'][k]+'<br>↓<br>':'')+btn((w.picks.includes(k)?'✓ ':'')+(j===1?'📦 '+['甲箱','乙箱','丙箱'][k]+'':'船上紀錄')+'<br>'+t,'markPort('+k+')',w.picks.includes(k)?'on':'','style="width:100%"')+'</div>').join('')+'</div>'+go(j===1?'裝上快艇':'更正紀錄','checkPort()')
 return show(55,shade+nav()+card(body,'width:80%')+stats())
 }
 if(j===5)body+=w.chart?[[8,'東灣'],[6,'西灣']].map(([a,t])=>'<div>'+t+'　'+ '🟩'.repeat(a)+'⬜'.repeat(10-a)+'　每 10 人有 '+a+' 人到場</div>').join(''):btn('點這裡看每 10 人有幾人來','s.work.chart=true;render()')
 if(j!==5||w.chart)body+='<div class="portChoices">'+opts.map((t,k)=>btn((j===6?missionArt(k):'')+(w.picks.includes(k)?'✓ ':'')+t,'markPort('+k+')',w.picks.includes(k)?'on':'')).join('')+'</div>'+(j===6&&w.picks.length?'<p>'+plans[w.picks[0]]+'</p>':'')+go(['張貼海報','裝上快艇','更正紀錄','出航','更新留言板','交出比較結果','確認決策'][j],'checkPort()')
 show(55,shade+nav()+card(body,'width:79%')+stats())
}
function markPort(k){
 const a=s.work.picks
 if(jobs[s.i-10][3]?.length===2){
 if(a.includes(k))a.splice(a.indexOf(k),1)
 else if(a.length===2)return toast('已選兩句，點一下打勾的句子就能取消')
 else a.push(k)
 }else s.work.picks=[k]
 render()
}
function checkPort(){
 const j=s.i-10,a=s.work.picks,[,,,answer,msg,bonus]=jobs[j]
 if(!a.length)return toast('請先點選你的答案')
 if(j===6){
  s.healthVote=a[0];s.stats[0]+=a[0]?4:1;s.stats[1]+=a[0]?2:5;s.ticket++;s.extra=false
  return done(plans[a[0]]+'<br>🎟 獲得機台券 1 張，海洋玩偶登場！')
 }
 if(a.length!==answer.length||!a.every(k=>answer.includes(k)))return toast(['留意取消的是哪個活動，選兩句。','再核對 B16 和東灣。','找出把兩個數字寫反的那一筆。','先找東灣，再看抵達時間。','審查結束了嗎？請選兩句。','看看哪一排綠色格子較多。'][j])
 if(j===3){Object.assign(s.work,{sailing:true,x:0,y:2});return render()}
 done(msg,j===2||j===5?-1:bonus)
}
const reefs=[2,5,10,20,25,28,30]
function sea(){
 let {x,y}=s.work
 const grid=Array.from({length:32},(_,i)=>'<div>'+(reefs.includes(i)?'🪨':i===15?'🚩':'')+'</div>').join('')
 show(55,shade+nav()+card('<strong>補給快艇　◆　東灣碼頭</strong><br>按方向鍵或點箭頭，每次移動一格。繞過礁石，抵達紅旗後卸貨。<div class="sea" style="background-image:'+bg(56)+'">'+grid+'<span id="ship" style="left:'+x*12.5+'%;top:'+y*25+'%">'+sprite(53,2)+'</span></div>'+row(['←','↑','↓','→'].map((t,i)=>btn(t,'sail('+i+')','helm')).join('')+go('卸貨','unload()')),'width:77%')+stats())
}
function sail(k){
 const w=s.work,x=w.x+[-1,0,0,1][k],y=w.y+[0,-1,1,0][k]
 if(x<0||x>7||y<0||y>3)return toast('已到航道邊緣，換個方向吧！')
 if(reefs.includes(y*8+x))return fx('back'),toast('前方有礁石！請繞路，不扣分。')
 Object.assign(w,{x,y});save();fx('boat',.97+x*.035)
 Object.assign($('#ship').style,{left:x*12.5+'%',top:y*25+'%'})
}
document.addEventListener('keydown',e=>{
 let k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
 if(k>=0&&s?.phase==='task'&&s.work.sailing&&!dlg.open){e.preventDefault();sail(k)}
})
function unload(){
 if(s.work.x!==7||s.work.y!==1)return toast('請先開到紅旗所在的格子')
 done('東灣志工接過手冊，救援隊也領到了水和毛巾。對講機傳來好消息，黑足雪貂已經肯吃東西了！')
}
function portResult(){
 const end=s.phase==='end'
 let body=end?'<h1>第二章完成！　'+s.score+' / 68 分</h1><p>兩章共完成 17 關。'+(s.healthVote?'西灣收到了新公告。':'東灣等到了服務船。')+'</p><section class="story"><blockquote>奧利捎來口信：「雪貂恢復精神了！可是林子裡的路被雨水沖壞了，我們得先找到安全的路，才能送牠回家。」</blockquote></section><p>第三章　◆　動物救援區已開放</p>'+row(go('前往動物救援區',"phase('valley')")+(s.ticket?go('使用機台券 ×'+s.ticket,'startGame(false)'):s.heart&&!s.extra?go('用 1 心加玩','startGame(true)'):'')+btn('查看收藏','book()')+btn('重新挑戰','restart()')+btn('稍後再玩','intro()')):'<small>健康航線　◆　'+(s.i-10)+' / 7</small><h1>✓ '+tasks[s.i-1].title+'完成！</h1><div class="rewardNote">'+missionOutcome()+s.result.replace(/　?(資訊透明|健康把關|棲地保育|動物照護) *([＋+] *[0-9]+)/g,'<b>$1 $2</b>')+'</div>'+go(s.i===17?'查看章末成果':'回到碼頭',s.i===17?"phase('end')":"phase('map')")
 show(55,shade+actor(3)+nav()+card(body,'width:71%;left:61%'+(!end&&s.i===17?';top:48%':''))+stats())
}

