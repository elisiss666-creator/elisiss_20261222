function wildRender(p){
 if(p==='valley')return valleyStory()
 if(p==='map')return valley()
 if(p==='task')return wildTask()
 if(p==='release'||p==='home'){
 const home=p==='home'
 if(!home)preloadEndingArt()
 return show(58,nav()+'<div class="returning '+(home?'home':'')+'">'+wild(0)+'</div>'+card(home?'<h2>小豆回家了！</h2><p class="homeOutcome">'+outcomeArt(7,'小豆自己走出運輸箱，回到草地')+'小豆鑽過你種下的草叢，在洞口停了一下，抖抖鬍鬚，消失在草地裡。隔天清晨，觀察相機拍到了牠熟悉的黑腳掌。救援隊會繼續追蹤牠的生活。</p>'+go('完成守護計畫','finishWild()'):'<h2>最後一步，讓小豆自己走出來</h2><p>隊長檢查過小豆的狀況和草地上的洞口。請打開運輸箱，退到遠處，安靜等牠出發。</p>'+go('打開運輸箱',"phase('home')"),(home?'top:66%':'top:74%')+';width:77%;font-size:1.55cqw'))
 }
 if(p==='reward')return show(58,shade+actor(3)+nav()+card('<small>第三章　◆　'+(s.i-17)+' / 8</small><h2>'+tasks[s.i-1].title+'完成！</h2><div class="rewardNote">'+missionOutcome()+s.result.replace(/　?(資訊透明|健康把關|棲地保育|動物照護) *([＋+] *[0-9]+)/g,'<b>$1 $2</b>')+'</div>'+go('回到山谷',"phase('map')"))+stats())
 if(p==='end')return wildEnd()
}
function finishWild(){
 if(s.phase!=='home')return
 samplePlayTime();
 s.seconds=Math.max(1,Math.ceil((s.activeMs??0)/1000));s.i=25;s.work={};s.date=new Date().toLocaleDateString('zh-TW');collect(13);phase('end');win('finale')
}
function titleWild(){
 const leaders=s.stats.map((x,i)=>x===Math.max(...s.stats)?i:-1).filter(i=>i>=0)
 return leaders.length>1?'跨區協作守護者（'+leaders.map(i=>['資訊透明','健康把關','棲地保育','動物照護'][i]).join('、')+'）':['透明市集','健康航線','棲地復育','動物照護'][leaders[0]]+'守護者'
}
