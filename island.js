const pages=[[0,1,2,12,3,4,5,6],[8,9,10,11,18,19,20,21],[14,15,7,16,13,17]]
const labels=['農場夥伴','海灣與山谷','祕密動物']
const unlock=['滿分通關','不用求救通關','連續首次答對 10 題','棲地保育達 16 點並通關','送小豆回家','集滿 12 件機台獎品']
const nameOf=k=>[...pets,...toys,'白色小熊',...marine,'小星光','黑足雪貂小豆',...trophies,...forestPrizes][k]
function how(k){
 if(k<3)return '在第 1 關選牠當夥伴'
 if(k===12)return '完成第 18 關的孵化任務'
 if(pages[2].includes(k))return unlock[pages[2].indexOf(k)]
 return '在第 '+(k<8?10:k<12?17:25)+' 關後用機台券夾取'
}
function medal(k){return k===12?'<span class="chick">🐣</span>':face(k)}
function book(i=0){
 if(busy)return
 let n=regular.filter(k=>s.collection.includes(k)).length
 const cells=pages[i].map(k=>{
 let owned=s.collection.includes(k)
 return btn('<div class="portrait">'+medal(k)+'</div>'+nameOf(k),'seeCard('+k+','+i+')','sticker '+(owned?'':'pale'))
 }).join('')
 pop('<section class="folio" style="background-image:'+bg(62)+'"><header>✦ '+labels[i]+'　'+(i+1)+' / 3</header><header>我的收藏　'+s.collection.length+' / 22</header><div class="stickers '+(i===2?'six':'')+'">'+cells+'</div><div class="bookfoot">'+row(btn('◀ 上頁','book('+((i+2)%3)+')')+btn(i===2?'機台收藏':'隱藏成就',i===2?'book(1)':'album()')+btn('下頁 ▶','book('+((i+1)%3)+')')+go('返回','closePop()'))+row((i===2&&n===12&&!s.collection.includes(17)?go('領取獨角獸','claimPony()'):'')+'<small>機台 '+n+' / 12　點圖看取得方法</small>')+'</div></section>')
}
function album(){book(2)}
function seeCard(k,i){
 pop('<section class="reveal animal'+k+'" style="background-image:linear-gradient(#02374888,#042446bb),'+bg(58)+'"><h2>'+(s.collection.includes(k)?'已收藏':'尚未收藏')+'　'+nameOf(k)+'</h2><div class="heroPet '+(s.collection.includes(k)?'':'pale')+'">'+medal(k)+'</div><p>'+how(k)+'</p>'+go('回收藏本','book('+i+')')+'</section>')
}
function claimPony(){if(regular.every(k=>s.collection.includes(k))){collect(17);save();book(2);celebrate()}}
let presenting=null
function celebrate(){
 if(presenting===s)return
 const ids=s?.newPets
 if(!ids?.length||!['end','reward','quiz','map'].includes(s.phase))return
 presenting=s;const k=ids.shift();save()
 const panel=document.createElement('div')
 panel.className='unlockToast animal'+k
 panel.innerHTML=medal(k)+'<div>✦ 隱藏動物解鎖<br>'+nameOf(k)+'</div>'
 ;(dlg.open?dlg:view).append(panel)
 fx('award')
 setTimeout(()=>{panel.remove();if(s?.newPets===ids){presenting=null;celebrate()}},2450)
}
const reasons=[
'這種果樹能抵抗的是指定的病毒。要知道它能不能耐旱，還得另外觀察缺水時的情況。',
'水果還沒送到市場就軟了，才會賣不出去。如果慢一點變軟，就有更多時間送貨。',
'先看人們做了什麼。直接改變基因才是這題的基因改造。挑種子、嫁接和讓植物交配，做法都不同。',
'檢查食品時，要看成分有沒有改變，也要確認吃了會不會引起過敏。',
'番茄在車上可能互相碰撞。比較不容易撞破，就有更多完整的番茄能賣。',
'疫苗像讓身體先練習認出敵人。流感疫苗針對流感，其他原因造成的感冒仍可能發生。',
'醫師先問現在的身體狀況和以前有沒有嚴重過敏，才能判斷這個人適不適合接種。',
'批號像一批產品的身分證。同一天可能用到不同批的疫苗，所以要比對批號。',
'只量到達時的溫度，可能漏掉半路的變化。一路記錄，才知道途中是否曾太熱或太冷。',
'複製出來的動物和原來的動物有很相似的遺傳資料。牠沒有經歷過的事，不會變成牠的記憶。',
'小馬有自己的生日。算牠幾歲，要從牠出生那一天算起。',
'複製是讓新動物和原來的動物有很相似的遺傳資料。耐旱作物的例子則是希望植物更能忍受缺水。',
'本領要自己學。就像雙胞胎中只有一人學過游泳，另一人也得自己練習。',
'這次木瓜感染乙病毒。我們要問的是能不能抵抗甲病毒，還要找和甲病毒有關的資料。',
'如果一盆比較暖、一盆比較冷，花開多久可能就不同。比較品種前，要先讓環境和照顧方式相近。',
'食材產地查出貨單，製作地查工作單。紅豆從東岸來，豆沙餅在西岸烤，兩欄可以不同。',
'多賣幾箱會多收錢，但種苗也可能變貴。把多花的錢扣掉，才知道多賺多少。',
'把兩組都換成 100 人來看。接種組 200 人中有 10 人得病，相當於每百人 5 人。另一組 50 人中有 5 人，相當於每百人 10 人。這是這次的觀察結果。',
'每週五一起填同一張表，大家比較記得這週發生的事。隔了一學期再問，就容易忘記。',
'先找出哪一臺冰箱出了問題，再查是哪段時間。只有當時放在那臺冰箱裡的疫苗需要特別核對。',
'有些人得了流感卻沒有住院。比較得病比例時，要知道各組有幾個人得病，也要知道每組共有幾人。',
'就算複製出很多隻鹿，牠們的遺傳資料仍很相似。其他家族原本有的不同特徵，不會因此回來。',
'兩隻動物就算天生很像，吃的量和活動量不同，長大後也可能一胖一瘦。',
'「本園第一次」只說這座園區。別的地方早就做過，這座園區仍然可以第一次成功。',
'牛群如果都怕同一種病，一次就可能倒下很多隻。保留不同的遺傳特徵，可能有些牛比較能抵抗。',
'防風網擋風、澆水器補水，改變的是周圍環境。題目裡的木瓜、番茄和耐旱作物才有直接改變基因。',
'耐旱表示水少時也能生長。它不能讓天空下雨、修好水管，或讓水果更耐碰撞。',
'買種苗、付工資、買肥料和修設備都要花錢。每箱價格乘上賣出的箱數，算出的是收入。',
'開花前後都要觀察，也要分開記花粉到過哪裡。兩筆觀察能指引後續記錄，但不能直接證明其他生物已受影響。',
'疫苗讓身體先做準備，有些能降低病得很重的機會。接種後仍有可能生病。',
'像收包裹一樣，把出發時的單子和收到的東西放在一起比對，才能確認是不是那一批。',
'家長下班時已經關門了。改在晚上或週六開放，才有時間去。只增加櫃臺仍然趕不上。',
'先用日期及發布單位辨認版本，再向發布單位取得完整內容。保留出處與日期，下一位同學才查得到根據。',
'每隻羊吃多少、體重多重、和誰一起生活，都要分開記。只寫「羊」或「哺乳動物」，看不出是哪一隻。',
'小牛搬了家，原來的編號仍能幫我們找到牠過去的紀錄。只看整群的總重量，無法知道哪一隻長大了。',
'先看要保護誰。流感和麻疹疫苗用來預防人的疾病。抗病毒木瓜保護的是木瓜。',
'看每一種技術的目的。耐旱是讓作物更能忍受缺水，複製是得到遺傳資料很相似的新動物，疫苗用來預防特定疾病。',
'先算多花的錢，400 ＋ 100 ＝ 500 元。再從多賣的 600 元扣掉 500 元，最後多賺 100 元。',
'甲店運得遠，番茄不易撞破就可能少退貨，還要比較買進的價格。乙店客人喜歡香味，不容易撞破不代表比較香。',
'箱子和等候時間一起變了，結果不能分給其中一個原因。想確認箱子的影響，要讓其他條件相近，只改箱子。',
'以前缺水，現在可能不缺了。先看看目前的水夠不夠、收成如何、要多花多少錢，再決定要不要換。',
'只看活下來的作物，會以為效果很好。還要知道總共種幾株、失敗幾株、缺多少水和缺水多久。',
'原本 150 人，已有 12 人完成，剩下 138 人。再加上 8 人，共 146 人。這是預計人數，當天可能有人沒來。',
'38 加 34 是簽到筆數。兩場都來的 6 位各被算兩次，扣掉一次就有 66 位不同的人。',
'長輩知道地點，困難是車少又走不遠。派車接送或把服務帶到村裡，才幫得上忙。',
'第一句問「多少人得病」，要看全部的人。第二句問「得病後有多少人住院」，只看已經得病的人。',
'多了幾隻動物，和多了幾種不同的遺傳特徵，是兩件事。找回少見的特徵，也不能保證以後都不生病。',
'飼料、地點和照顧方式都不一樣，不能只靠牛奶產量判斷原因。要知道哪一隻是複製牛，要查出生紀錄。',
'照護表要能看出誰負責、何時叫停。順利和遇到問題的紀錄都要保留，才能了解每一隻動物的情況。',
'哪天出生、跟誰合作、花了多少錢，都能查紀錄。哪件事更值得先做，大家可能有不同想法，要說出理由再討論。']
function reviewLine(o,j,good,old){
 const a=old?.includes(o.id),b=good.includes(o.id)
 const text=b?(a?'選對了':old?'漏選了':'正確答案'):a?'選錯了':old?'未勾選':'其他選項'
 return '<p class="answerOption '+(b?'yes':a?'no':'neutral')+'"><b>'+String.fromCharCode(65+j)+'　'+(b?'✓ ':'')+text+'</b>　'+escapeText(o.text)+'</p>'
}
function answeredOptions(options,correct,selected){
 return '<div class="answeredOptions">'+options.map((option,index)=>reviewLine(option,index,correct,selected)).join('')+'</div>'
}
function recordLesson(z,kind,order,chosen,ok){
 const log=s.lessons??=[]
 let r=log.at(-1)
 stamp(z.id,s.i,kind,chosen,ok,r&&!r.done&&r.k===s.i&&r.id===z.id&&r.kind===kind)
 if(!r||r.done||r.k!==s.i||r.id!==z.id||r.kind!==kind){
  if(ok)return
  r={k:s.i,id:z.id,kind,order,attempts:[]}
  log.push(r)
 }
 r.attempts.push([...chosen])
 r.done=ok
}
function coach(text){
 return '<div class="coach"><i style="background-image:'+bg(54)+'"></i><div><b>阿材陪你想一想</b><br>'+text+'</div></div>'
}
function paper(title,key,prompt,right,controls,bottom=''){
 const q=Q[key.slice(0,3)],scene=q.chapterId==='farm'?51:q.chapterId==='health'?55:58
 const body=prompt.includes('｜')?bookText(prompt):caseContent(key,caseParts(prompt))
 return '<section class="revision notebook mistakes"><h2>'+title+'</h2><div class="spread"><div class="leaf"><div class="reading" tabindex="0"><div class="land" style="background-image:url(assets/'+scene+'.png)"></div>'+body+'</div></div><div class="leaf"><div class="reading" tabindex="0">'+right+'</div></div></div>'+row(controls)+bottom+'</section>'
}
function scrollCue(el){
 if(!el||el.dataset.cue)return
 el.dataset.cue='1'
 const cue=document.createElement('button')
 cue.className='moreRead'
 cue.textContent='↓ 下方還有內容，請向上滑動'
 cue.onclick=()=>el.scrollBy({top:el.clientHeight*.78,behavior:'smooth'})
 cue.hidden=true;cue.style.display='none';el.after(cue)
 function update(){
  const overflow=el.scrollHeight>el.clientHeight+2
  cue.hidden=!overflow;cue.style.display=overflow?"block":"none"
  cue.style.visibility=el.scrollTop+el.clientHeight>=el.scrollHeight-2?'hidden':'visible'
 }
 el.addEventListener('scroll',update,{passive:true})
 const observer=new ResizeObserver(()=>{if(!el.isConnected)observer.disconnect();else update()})
 observer.observe(el)
 update()
}
function review(i=0,retry=false){
 const list=(s.lessons||[]).filter(r=>r.k<s.i)
 for(const [k,z] of s.deck.entries()){
  if(k>=s.i||z.first!==false||list.some(r=>r.k===k&&r.kind==='原題'))continue
  list.push({id:z.id,k,kind:'原題',order:z.originalOrder||z.opt.map(o=>o.id),attempts:[z.answers||[]],legacy:true})
 }
 if(!list.length)return pop('<h2>錯題回顧</h2>已完成的關卡目前沒有錯題。'+row(go('返回','closePop()')))
 const freq={}
 for(const r of list)freq[r.id]=(freq[r.id]||0)+r.attempts.length-Number(!!r.done)
 list.sort((a,b)=>freq[b.id]-freq[a.id]||a.k-b.k)
 const r=list[i],q=Q[r.id],v=r.kind==='A'||r.kind==='B'?r.kind:'',app=v&&(v==='A'?applicationQuestions:alternateApplications)[r.id]
 const good=v?[app[2]]:q.correctOptionIds,opts=r.order.map(id=>v?{id,text:app[1][id]}:q.options.find(o=>o.id===id)).filter(Boolean)
 const picked=new Set(),why=v?bookText(app[5]?.explanation||app[3]):explainBook(q)
 function draw(){
  const title='第 '+(r.k+1)+' 關 ・ '+(v?'應用題 '+v:r.kind)+'　'+(retry?'再練一次 ・ '+(good.length===1?'單選題':'複選題'):'錯題回顧 '+(i+1)+' / '+list.length)
  const status=r.legacy?'舊存檔・首次作答':r.done?'第 '+r.attempts.length+' 次答對　✓ 已訂正':'尚未訂正'
  const trace=r.attempts.map((a,n)=>'第 '+(n+1)+' 次　'+opts.filter(o=>a.includes(o.id)).map(o=>o.text).join('、')).map(escapeText).join('<br>')
  const choices=opts.map((o,j)=>retry?btn(escapeText(o.text),'redoPick('+j+')','choice'):reviewLine(o,j,good,r.attempts[0])).join('')
  const right=retry?choices:'<details><summary>'+status+' ・ 查看作答過程</summary>'+trace+'</details><small>第一次作答</small>'+choices+coach(why)
  const controls=retry?go('檢查答案','redoCheck()')+btn('看詳解','review('+i+')'):(i?btn('上一題','review('+(i-1)+')'):'')+go('再練一次','review('+i+',true)')+(i+1<list.length?btn('下一題','review('+(i+1)+')'):'')
  pop(paper(title,r.id+v,v?app[0]:q.prompt,right,controls+btn('返回','closePop()'),'<small id="practice" role="status">練習不扣心，也不改變分數。</small>'))
 }
 window.redoPick=j=>{
  const id=opts[j].id
  if(good.length===1)picked.clear()
  if(picked.has(id))picked.delete(id);else picked.add(id)
  dlg.querySelectorAll('.choice').forEach((b,n)=>b.classList.toggle('on',picked.has(opts[n].id)))
  $('#practice').textContent='選好後，按「檢查答案」。'
 }
 window.redoCheck=()=>{let ok=good.length===picked.size&&good.every(id=>picked.has(id));fx(ok?'correct':'wrong');$('#practice').textContent=ok?'答對了！你已經抓到重點。':'再試一次，或點「看詳解」找線索。'}
 draw()
}

