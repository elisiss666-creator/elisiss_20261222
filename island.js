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
'分開看兩個問題。黃豆從甲地來，豆漿在本島製作。還要寫明用的是基因改造黃豆，大家才能自己選。',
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
'想知道附近的生物有沒有受影響，就觀察昆蟲和花粉。包裝、售價和種子費用是做生意要考慮的事。',
'疫苗讓身體先做準備，有些能降低病得很重的機會。接種後仍有可能生病。',
'像收包裹一樣，把出發時的單子和收到的東西放在一起比對，才能確認是不是那一批。',
'家長下班時已經關門了。改在晚上或週六開放，才有時間去。只增加櫃臺仍然趕不上。',
'先查政府公告，再整理誰可以接種、要注意什麼。廣告說法不同就問負責審查的單位。打折或轉傳次數都不能證明已通過審查。',
'每隻羊吃多少、體重多重、和誰一起生活，都要分開記。只寫「羊」或「哺乳動物」，看不出是哪一隻。',
'小牛搬了家，原來的編號仍能幫我們找到牠過去的紀錄。只看整群的總重量，無法知道哪一隻長大了。',
'先看要保護誰。流感和麻疹疫苗用來預防人的疾病。抗病毒木瓜保護的是木瓜。',
'看每一種技術的目的。耐旱是讓作物更能忍受缺水，複製是得到遺傳資料很相似的新動物，疫苗用來預防特定疾病。',
'先算多花的錢，400 ＋ 100 ＝ 500 元。再從多賣的 600 元扣掉 500 元，最後多賺 100 元。',
'甲店運得遠，番茄不易撞破就可能少退貨，還要比較買進的價格。乙店客人喜歡香味，不容易撞破不代表比較香。',
'如果品種和運送方式都換了，就不知道是哪一項有幫助。要比較品種，運送時間和溫度都要相同。',
'以前缺水，現在可能不缺了。先看看目前的水夠不夠、收成如何、要多花多少錢，再決定要不要換。',
'只看活下來的作物，會以為效果很好。還要知道總共種幾株、失敗幾株、缺多少水和缺水多久。',
'原本 150 人，已有 12 人完成，剩下 138 人。再加上 8 人，共 146 人。這是預計人數，當天可能有人沒來。',
'這個月平日 70 人加週末 50 人，共 120 人，比上月多 20 人。有些人可能只是從平日改到週末。',
'長輩知道地點，困難是車少又走不遠。派車接送或把服務帶到村裡，才幫得上忙。',
'第一句問「多少人得病」，要看全部的人。第二句問「得病後有多少人住院」，只看已經得病的人。',
'多了幾隻動物，和多了幾種不同的遺傳特徵，是兩件事。找回少見的特徵，也不能保證以後都不生病。',
'飼料、地點和照顧方式都不一樣，不能只靠牛奶產量判斷原因。要知道哪一隻是複製牛，要查出生紀錄。',
'每天記下吃多少、動了多久還不夠。動物不舒服時，誰要叫停？誰確認能繼續？失敗的情況也要記，才知道動物遇到什麼困難。',
'哪天出生、跟誰合作、花了多少錢，都能查紀錄。哪件事更值得先做，大家可能有不同想法，要說出理由再討論。']
function reviewLine(o,j,good,old){
 const a=old?.includes(o.id),b=good.includes(o.id)
 const text=b?(a?'選對了':old?'漏選了':'正確答案'):a?'選錯了':old?'未勾選':'其他選項'
 return '<p class="'+(b?'yes':a?'no':'neutral')+'"><b>'+String.fromCharCode(65+j)+'　'+text+'</b>　'+escapeText(o.text)+'</p>'
}
function review(i=0,retry=false){
 const wrong=s.deck.map((z,k)=>({...z,k})).filter(z=>z.first===false&&z.k<s.i)
 if(!wrong.length)return pop('<h2>錯題回顧</h2>目前已完成的關卡都在第一次答對！<p></p>'+go('返回','closePop()'))
 const z=wrong[i],q=Q[z.id],good=q.correctOptionIds,old=z.answers||[],picked=new Set()
 const original=z.originalOrder?z.originalOrder.map(id=>z.opt.find(o=>o.id===id)):z.opt
 function draw(){
 const opts=original.map((o,j)=>{
 const a=old.includes(o.id),b=good.includes(o.id)
 if(retry)return btn((picked.has(o.id)?'✓ ':'')+escapeText(o.text),'redoPick('+j+')','choice '+(picked.has(o.id)?'on':''))
 return reviewLine(o,j,good,z.answers)
 }).join('')
 pop('<section class="revision"><h2>第 '+(z.k+1)+' 關　◆　'+(retry?'再練一次，選 '+good.length+' 項':'錯題回顧 '+(i+1)+' / '+wrong.length)+'</h2><div class="reading"><strong>'+escapeText(q.prompt)+'</strong>'+opts+(retry?'':'<blockquote>想一想<br>'+reasons[+q.id.slice(1)-1]+'</blockquote>')+'</div>'+row(retry?go('檢查答案','redoCheck()')+btn('看詳解','review('+i+')')+btn('返回','closePop()'):(i?btn('上一題','review('+(i-1)+')'):'')+go('再練一次','review('+i+',true)')+(i+1<wrong.length?btn('下一題','review('+(i+1)+')'):'')+btn('返回','closePop()'))+'<small id="practice">練習不扣心，也不改變分數。</small></section>')
 }
 window.redoPick=j=>{const id=original[j].id;if(good.length===1)picked.clear();if(picked.has(id))picked.delete(id);else picked.add(id);draw()}
 window.redoCheck=()=>{let ok=good.length===picked.size&&good.every(id=>picked.has(id));fx(ok?'correct':'wrong');$('#practice').textContent=ok?'答對了！你已經抓到重點。':'再試一次，或點「看詳解」找線索。'}
 draw()
}

