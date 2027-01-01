const glossary={"基因改造":"科學家改變生物的基因，讓它的某些特點跟著改變。","病毒":"一種很小、可能讓生物生病的病原。","基因":"生物體內會影響特徵的遺傳資訊。","授粉":"花粉傳到花朵能接受花粉的部位。","食品安全檢驗":"檢查食品是否符合安全要求。","接種":"施打疫苗，日常也常說「打疫苗」。","疫苗":"幫助身體學習對付特定病原的製劑。","過敏":"身體對某些物質反應太強，可能出現紅疹等症狀。","批號":"生產時用來區分不同批次的代號。","生物複製":"這裡指用動物的細胞，產生另一隻遺傳資料很相似的動物。","細胞":"組成生物身體的小單位。","遺傳資料":"生物體內能傳給下一代的資訊。","耐旱":"水比較少的時候，仍能維持生長。","遺傳特徵":"能從上一代傳給下一代的特點，例如某些毛色。","品種":"同一類作物中，有不同特點的種類。","食品標示":"食品包裝上寫的產品資訊。","種苗":"用來種植的種子或幼苗。","比例":"一部分占全部多少。例如 10 人有 3 人戴帽子，比例就是 3/10。","冷藏":"把東西放在溫度較低的地方保存。","成本":"為了生產商品而付出的費用。","花粉":"花朵產生的細小粉粒。","病原":"可能讓人生病的病毒、細菌等。","審查":"依規定檢查資料，判斷是否符合要求。","主管機關":"負責管理這件事的政府單位。","支出":"付出去的錢。","灌溉":"把水送進農田，讓作物有水可用。","枯萎":"植物失去生氣，葉子變乾或垂下來。","簽到":"到場後登記自己來了。","感染":"病原進入身體並在體內繁殖。","瀕臨絕種":"這種動物已經很少，可能會完全消失。","飼料":"用來餵動物的食物。","公共經費":"政府用來辦公共事務的錢。","查證":"找資料確認一件事是不是真的。","流感":"流行性感冒的簡稱。","複製羊":"用另一隻羊的細胞複製出來的羊。","乾旱":"長時間雨水很少，土地缺水。","哺乳動物":"幼小時靠母乳長大的動物。","牛舍":"養牛的房舍。","藤蔓":"會往外爬或纏繞的細長莖。","批次":"同一次生產或處理的一批物品。","復育":"幫助數量變少的生物或受損的環境慢慢恢復。","溫室":"能調整溫度等生長條件，讓植物生長的房子。","甲病":"故事裡用「甲」代表一種病。","日照":"陽光照到的時間或情況。","巡迴站":"工作人員定期到不同地點提供服務的地方。","收支":"收入是收到的錢，支出是花出去的錢。","預算":"事先計畫可以花多少錢、要用在哪裡。","分母":"分數中寫在橫線下方的數。","送醫":"把人送到醫院接受檢查或治療。","遺傳":"親代把生物特徵傳給下一代的現象。","接駁車":"往返指定地點接送乘客的車。","保冷箱":"能讓箱內保持低溫的箱子。","交接":"把工作和要注意的事告訴下一位接手的人。","產奶量":"一段時間內生產的牛奶有多少。","萵苣":"一種蔬菜，常見的生菜就有不少是萵苣。","耐放":"放一段時間後，還不容易變壞。","重症":"病情很嚴重的情況。","食量":"吃下的食物有多少。","病害":"生病對作物造成的傷害。","冷藏櫃":"讓物品保持低溫的櫃子。"};
const topics='作物抗病|水果保鮮|辨認基因改造|食品安全審查|番茄耐碰撞|疫苗與預防|接種前評估|接種紀錄|疫苗運送|複製與遺傳|成長環境|複製與育種|學習經驗|抗病的限制|檢驗宣傳|食品標示|成本與收益|比較比例|調查方法|冷藏設備|解讀研究|族群多樣性|環境與成長|科技發展順序|遺傳多樣性|辨認基因改造|耐旱特性|成本與收益|作物與生態|疫苗與預防|核對疫苗|接種便利性|查證消息|複製與年齡|環境與成長|科技用途|比較生物科技|成本與收益|運輸需求|水果保鮮|適地種植|檢驗研究證據|人數與比例|簽到與人數|接種便利性|比較保護效果|族群多樣性|公平比較|研究動物照護|事實與意見'.split('|')
const stepsBook=['尚未理解','已完成訂正','需要再次練習','已經掌握']
function trail(p){
 return bank.questions.flatMap(q=>{
  const log=p?.data?.[q.id]
  if(!Array.isArray(log))return []
  const events=log.filter(e=>Array.isArray(e)&&e.length===4&&e.every(Number.isSafeInteger))
  let wrong=0,state=0
  for(const [run,k,t,m] of events){
   if(m>0){wrong++;state=0}
   else if(m<0)state=1
   else state=state>=2?3:2
  }
  return wrong?[{q,events,wrong,state,topic:topics[q.sourceNumber-1]}]:[]
 }).sort((a,b)=>b.wrong-a.wrong)
}
function passportStart(){
 if(!s.passport){
  s.passport={run:1,data:{}}
  for(const r of s.lessons||[])r.attempts.forEach((a,i)=>stamp(r.id,r.k,r.kind,a,r.done&&i===r.attempts.length-1,true))
  s.deck.forEach((z,k)=>{
   if(z.first===false&&z.answers&&!(s.lessons||[]).some(r=>r.k===k&&r.kind==='原題')){
    stamp(z.id,k,'原題',z.answers,false,false)
    if(z.corrected||k<s.i)stamp(z.id,k,'原題',[],true,true)
   }
  })
 }
 return s.passport
}
function stamp(id,k,kind,chosen,ok,fix){
 const p=passportStart(),t=['原題','挑戰題','A','B'].indexOf(kind)
 if(ok&&!p.data[id])return
 const mask=t>=2?1<<Number(chosen[0]):Q[id].options.reduce((m,o,i)=>chosen.includes(o.id)?m|1<<i:m,0)
 ;(p.data[id]??=[]).push([p.run,k,t,ok?(fix?-1:0):mask||64])
}
function travelRows(p,filter=-1,teacher=false){
 const list=trail(p).filter(r=>filter<0||r.state===filter)
 if(!list.length)return '<p>這一區還沒有紀錄。</p>'
 return list.map(({q,events,wrong,state,topic})=>{
  const history=events.slice().reverse().map(([run,k,t,m])=>{
   const app=t===2?applicationQuestions[q.id]:t===3?alternateApplications[q.id]:null
   const opts=app?app[1]:q.options.map(o=>o.text)
   const picked=opts.filter((_,i)=>m&(1<<i)).map(v=>teacher?esc(v):escapeText(v)).join('、')
   return '<div class="voyage">第 '+run+' 輪 · 第 '+(k+1)+' 關 · '+['原題','挑戰題','應用題 A','應用題 B'][t]+'　'+(m>0?'答錯了，當時選了「'+picked+'」':m<0?'✓ 訂正成功':'★ 一次答對')+(app?'<br><small>'+ (teacher?esc(app[0]):escapeText(app[0]))+'</small>':'')+'</div>'
  }).join('')
  return '<details><summary><b class="stamp s'+state+'">'+stepsBook[state]+'</b> '+topic+'　'+q.id+' · 答錯 '+wrong+' 次 · '+new Set(events.filter(e=>e[3]>0).map(e=>e[0])).size+' 輪</summary><p>'+(teacher?esc(q.prompt):escapeText(q.prompt))+'</p>'+history+'</details>'
 }).join('')
}
function passport(filter=-1){
 const p=passportStart(),list=trail(p)
 pop('<section class="atlas"><header>個人錯題學習護照　·　第 '+p.run+' 輪</header><nav>'+['全部',...stepsBook].map((v,i)=>'<button class="stamp s'+(i-1)+'" aria-pressed="'+(filter===i-1)+'" onclick="passport('+(i-1)+')">'+v+' '+list.filter(x=>!i||x.state===i-1).length+'</button>').join('')+'</nav><div class="leaf"><div tabindex="0" class="reading"><p>阿材提醒你，點開觀念就能看每一次作答。答錯後先訂正，之後遇到同一題組，連續兩次都一次答對，就能蓋上「已經掌握」的印章！</p>'+travelRows(p,filter)+'</div></div>'+row(btn('名詞小卡','wordShelf()')+btn('本輪錯題回顧','review()')+go('回到遊戲','closePop()'))+'</section>')
 scrollCue(dlg.querySelector('.atlas .reading'))
}
function teacherPassport(r){
 if(!('passport' in r))return '<p>歷次護照尚未連線，請先完成教師端資料庫更新。</p>'
 const a=trail(r.passport),counts={}
 for(const x of a)counts[x.topic]=(counts[x.topic]||0)+x.wrong
 return '<section class="ledger"><h3>歷次學習護照 · 反覆答錯的觀念</h3>'+ (Object.entries(counts).filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]).map(([v,n])=>v+'（'+n+' 次）').join('、')||'尚無重複錯誤')+'<p>依答錯次數排序，包含原題、挑戰題和應用題。展開可看各輪選項。</p>'+travelRows(r.passport,-1,true)+'</section><h3>最近一次作答</h3>'
}
function wordPanel(q,after=false){
 if(!q?.terms||!!q.defer!==after)return ''
 const seen=passportStart().words??=[]
 const before=seen.length
 const entries=q.terms.map(k=>{
  const first=!seen.includes(k)
  if(first)seen.push(k)
  return '<details class="term" '+(first||after?'open':'')+'><summary>'+k+'</summary>'+glossary[k]+'</details>'
 })
 if(before!==seen.length)save()
 return '<div class="terms">'+entries.join('')+'</div>'
}
function wordShelf(){
 const z=currentChallenge()
 const active=s.phase==='application'?(z.application.variant?alternateApplications:applicationQuestions)[z.id][5]:s.phase==='quiz'?Q[z?.id]:null
 const list=(passportStart().words||[]).filter(k=>Object.prototype.hasOwnProperty.call(glossary,k)&&!(active?.defer&&active.terms.includes(k)))
 pop('<section class="atlas"><header>我的名詞小卡　·　'+list.length+' 張</header><small>點一下名詞，就能重看意思。</small><div class="leaf"><div class="reading">'+(list.map(k=>'<details><summary>'+k+'</summary>'+glossary[k]+'</details>').join('')||'開始答題後，遇到的名詞會收在這裡。')+'</div></div>'+row(go('回到護照','passport()'))+'</section>')
 scrollCue(dlg.querySelector('.reading'))
}
