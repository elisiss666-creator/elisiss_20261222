const wild=k=>sprite(59,k,'wild')
const trails=['孵化所','觀察草地','照護站','草地步道','救援平台','照護站','保育區會議','野放觀察站']
function valleyStory(replay=false){
 const t='<section class="story"><small>第三章　◆　動物救援區</small><h1>那雙黑腳掌，還記得回家的路嗎？</h1><p>'+missionArt(10)+'補給船靠岸後，奧利帶你走進照護站。黑足雪貂「小豆」探出頭，鼻尖貼著窗，望向山谷那頭的草地。</p><blockquote>「牠以前住在那片草地。大雨沖走了草叢，還留下好多碎木。現在送牠回去，牠能找到藏身的地方嗎？」</blockquote><p>先學會替每隻動物做紀錄，再去拍照、修復草地。等救援隊確認小豆和牠的家都準備好了，就能打開運輸箱。</p></section>'
 if(replay)return pop(t+go('回到冒險','closePop()'))
 show(58,shade+actor(2)+nav()+card(t+go('走進山谷',"phase('map')"),'left:61%;width:72%')+stats())
}
function valley(){
 let j=s.i-17,i=[0,1,0,1,2,0,0,1][j]
 const pins=['照護站與孵化所','草地觀察區','救援平台'].map((t,k)=>btn(t,i===k?"phase('quiz')":"toast('先到發光地點完成這一關')",'pin '+(i===k?'go':''),'style="left:'+ [18,51,86][k]+'%;top:'+ [41,23,38][k]+'%"')).join('')
 show(58,nav()+pins+actor(0)+'<div class="meadow">'+(s.i>20?wild(3)+wild(3):'')+(s.i>21?wild(1):'')+'</div><div style="position:absolute;bottom:12%;left:24%">'+btn('重看故事','valleyStory(true)')+'</div><div class="missionBar"><div><small>第三章　◆　'+trails[j]+'　'+j+' / 8</small>第 '+(s.i+1)+' 關　'+tasks[s.i].title+'</div>'+go('進入任務',"phase('quiz')")+'</div>'+stats())
}
function fieldCard(text,body){
 show(58,shade+nav()+card('<section class="story"><small>第 '+(s.i+1)+' 關　◆　'+tasks[s.i].title+'</small><p>'+(s.i===24?missionArt(11):'')+text+'</p></section>'+body,'width:80%')+stats())
}
function evidence(text,items,answer,label){
 let w=s.work
 w.pick??=[]
 fieldCard(text,'<div class="portChoices">'+items.map((t,i)=>btn((w.pick.includes(i)?'✓ ':'')+t,'pickWild('+i+')',w.pick.includes(i)?'on':'')).join('')+'</div>'+go(label,'verifyWild()'))
 window.pickWild=i=>{if(answer.length===1)w.pick=[i];else if(w.pick.includes(i))w.pick.splice(w.pick.indexOf(i),1);else w.pick.push(i);render()}
 window.verifyWild=()=>{
 if(answer.length!==w.pick.length||!answer.every(i=>w.pick.includes(i)))return toast('再看看上面的紀錄。點選打勾的卡片就能取消。')
 if(s.i===17){w.egg=1;render()}
 else if(s.i===18){s.photo=w.x;done('你記下小狐狸出現在草地。照片只能證明牠來過，還要繼續觀察。',2)}
 else if(s.i===19){w.care=1;render()}
 else if(s.i===22)done('夜班同伴收到兩張不同的照護卡。小豆的紀錄沒有被套用在小狐狸身上。',3)
 else phase('release')
 }
}
function wildTask(){
 const w=s.work
 switch(s.i){
 case 17:
 if(!w.egg)return evidence('孵化所用奇幻蛋教大家做紀錄。星星和月亮天生都有金色斑點，只有星星聽過晚安曲。哪一項是星星自己的生活經歷？',['天生的金色斑點','聽過晚安曲'],[1],'建立星星的觀察卡')
 return fieldCard('這是遊戲裡的魔法蛋。輕點蛋殼三次，歡迎新夥伴。牠會有自己的名字和紀錄。',btn(['','🥚','✨🥚','🐣'][w.egg],'hatchWild()','egg')+'<p>已輕點 '+(w.egg-1)+' / 3 次</p>')
 case 18:
 if(w.shot)return evidence('照片裡的小狐狸站在草叢旁。請把拍攝地點記在觀察卡上。'+foxPhoto(),['溪水裡','草地上'],[1],'存入觀察卡')
 w.x??=0;w.fox??=2+Math.floor(Math.random()*2)
 return fieldCard('巡查員在遠處架好相機。點草地移動白框，或按左右鍵微調。框住小狐狸後按快門，別走近驚動牠。','<div class="range" onclick="focusWild(event)">'+place(w.fox,wild(1))+place(1,wild(3))+'<div id="lens" style="left:'+w.x*20+'%"></div></div>'+row(btn('◀ 左移','shiftWild(-1)')+go('📷 按快門','snapWild()')+btn('右移 ▶','shiftWild(1)')))
 case 19:
 if(!w.care)return evidence('小豆的照護卡被風吹落了。牠是編號 F07 的黑足雪貂，今天早上吃完了早餐。請找出符合這兩項紀錄的卡片。',['F07　吃完早餐','F70　吃完早餐','F07　沒有進食'],[0],'掛回照護卡')
 return careWild(false)
 case 20:return restoreWild()
 case 21:return craneWild()
 case 22:
 if(!w.ready)return careWild(true)
 return evidence('交班前請選兩張符合日誌的卡。早班記下 F07 小豆吃完早餐，下午救援隊把 R02 小狐狸送進安靜的休息區。',['F07　早上吃完早餐','R02　已經回到野外','R02　在休息區','F07　早上沒有進食'],[0,2],'交給夜班同伴')
 case 23:
 return fieldCard('小豆回家的路已經修好。下個月只夠先做一件事。要讓更多動物有地方躲藏，還是先檢查複製研究會不會讓動物受苦？兩案都會繼續照顧小豆。','<div class="portChoices">'+['再修一段草地步道<br>補上草叢，觀察動物是否回來<br>棲地保育 ＋6','先替研究中的動物訂保護規則<br>訂出誰負責照顧、何時要暫停<br>動物照護 ＋6'].map((t,k)=>btn(missionArt(k+2)+t,'s.work.vote='+k+';render()',w.vote===k?'on':'')).join('')+'</div>'+go('確認決策','voteWild()'))
 case 24:return evidence('救援隊已確認小豆能回草地。請選三張卡交給隊長，分別寫下親眼看到的事、做過的事，以及放回後還需要追蹤的問題。',['拍到狐狸在草地上','所有動物都已回家','清走碎木，補回草叢','小豆會再使用這些洞口嗎？','以後不會再有暴雨'],[0,2,3],'交出報告，陪小豆回家')
 }
}
function hatchWild(){
 if(++s.work.egg<4){fx('jump',.8+s.work.egg*.12);return render()}
 collect(12);done('小星光破殼了！你為牠另開一張卡，沒有把星星聽過的歌當成牠的記憶。',3)
}
function place(x,t){return '<div class="spot" style="left:'+x*20+'%">'+t+'</div>'}
function focusWild(e){let r=e.currentTarget.getBoundingClientRect();shiftWild(Math.floor(5*(e.clientX-r.left)/r.width)-s.work.x)}
function shiftWild(dx){let w=s.work;w.x=Math.max(0,Math.min(4,w.x+dx));fx('tick');$('#lens').style.left=w.x*20+'%';save()}
function snapWild(){
 let w=s.work
 if(w.x!==w.fox)return toast('白框還沒對準小狐狸，再移動一下！')
 fx('camera');w.shot=true;render()
}
function foxPhoto(){return '<div class="foxPic">'+wild(3)+wild(1)+'</div>'}
function careWild(fox){
 let w=s.work,k=w.step||0,order=fox?['放好軟墊','拉上遮簾','掛上 R02 名牌']:['換上乾淨水碗','鋪好乾草','記錄早餐吃完']
 fieldCard((fox?'R02 小狐狸剛抵達。請依照護員的安排準備安靜的休息區。':'請依 F07 小豆的早班清單整理休息區，最後把觀察結果寫下來。')+'<div class="record">'+order.map((t,i)=>(i<k?'✓ ':'')+t).join(' → ')+'</div>','<div class="bed '+(fox&&k===2?'quiet':'')+'">'+(k?(fox?'🛏️':'🥣'):'')+wild(+fox)+(!fox&&k===2?wild(3):'')+'</div>'+row([2,0,1].map(i=>btn(order[i],'tend('+i+')',i<k?'on':'')).join('')))
 window.tend=i=>{
 if(i!==k)return toast('請先做「'+order[k]+'」')
 if(++k===3&&!fox)return done('小豆的水碗和休息區整理好了。你也把早餐情況寫進 F07 的紀錄。',3)
 fx(k===1&&!fox?'water':k===2?'grass':'tick');w.step=k;w.ready=k===3;render()
 }
}
function restoreWild(){
 let w=s.work;w.plants??=[]
 let spots=[0,1,2,3,4].map(i=>btn(w.plants.includes(i)?wild(3):i===2?'🕳️ 洞口':i===1&&!w.clear?'🪵 碎木':i===4?'步道':'裸地','plantWild('+i+')','patch')).join('')
 fieldCard('碎木堵住了草地。先點碎木清走它，再點三塊裸地種回草叢。保留洞口和步道，讓動物能自由進出。','<div class="range plots">'+spots+'</div>'+go('檢查通道　'+w.plants.length+' / 3','finishGrass()'))
}
function plantWild(i){
 let w=s.work
 if(i===2||i===4)return toast('這裡要留空，讓動物通過。')
 if(!w.clear&&i!==1)return toast('請先移開碎木。')
 if(!w.clear){fx('tick');w.clear=true}
 else if(!w.plants.includes(i)){fx('grass');w.plants.push(i)}
 render()
}
function finishGrass(){if(s.work.plants.length!==3)return toast('還有裸地要補種。');done('幾週後，草叢長高了。巡查員確認洞口暢通，接著還要觀察哪些動物會回來。',2)}
function craneWild(){
 let w=s.work;w.x??=0;w.target??=3+Math.floor(Math.random()*2)
 let tip=w.down?'隊員已把 R02 安置在籃內。按「升起」再往左移。':w.loaded?'把吊籃移回最左邊的照護站，按「送進站」。':'瀑布旁的岩臺上困著 R02 小狐狸。按左右鍵把吊籃移到牠正上方，再按「放下」。'
 fieldCard(tip,'<div class="range cliff"><b>🏠 照護站</b>'+place(w.target,w.loaded?'岩臺':wild(1)+'R02')+'<div id="rig" class="'+(w.down?'low':'')+'" style="left:'+w.x*20+'%">'+(w.loaded?wild(1):'')+wild(2)+'</div></div>'+row(btn('◀ 左移','liftMove(-1)')+go(w.down?'升起':w.loaded?'送進站':'放下','liftAction()')+btn('右移 ▶','liftMove(1)')))
}
function liftMove(d){
 let w=s.work
 if(w.down)return toast('先把吊籃升起。')
 w.x=Math.max(0,Math.min(4,w.x+d));fx('motor',1.25);$('#rig').style.left=w.x*20+'%';save()
}
function liftAction(){
 let w=s.work
 if(w.down){fx('motor',1.18);w.down=false;render();$('#rig').animate([{top:'65%'},{top:'8%'}],400);return}
 if(w.loaded){
 if(w.x)return toast('請往左移到照護站。')
 return done('小狐狸平安抵達照護站。牠的編號是 R02，請幫下一班同伴準備照護紀錄。')
 }
 if(w.x!==w.target)return toast('請對準 R02 的位置再放下。')
 fx('motor',.9);w.down=w.loaded=true;render();$('#rig .wild').animate([{transform:'translateY(12.54cqw)'},{transform:'translateY(0)'}],450);$('#rig').animate([{top:'8%'},{top:'65%'}],450)
}
document.addEventListener('keydown',e=>{
 if(s?.phase!=='task'||dlg.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 let d=e.key==='ArrowLeft'?-1:1
 if($('#lens'))shiftWild(d)
 if($('#rig'))liftMove(d)
})
function voteWild(){
 let v=s.work.vote
 if(v==null)return toast('請先選擇一個方案。')
 s.ticket++;s.extra=false;s.wildVote=v;s.stats[2+v]+=6
 done(v?'你決定先保護動物。研究開始前，要先指定誰每天照顧牠。只要發現牠不舒服，就要暫停研究，請獸醫檢查。<br>動物照護 ＋6　🎟 機台券 ＋1':'你決定先種回草叢，讓動物有地方躲藏。巡查員會看看草地上有沒有新的腳印。<br>棲地保育 ＋6　🎟 機台券 ＋1')
}

