let player=null
const trophies=['黃金奧利','星空布偶貓','月光狐狸','彩虹獨角獸'],forestPrizes=['雪貂擺飾','狐狸擺飾','救援籃','草地盆栽']
const regular=[3,4,5,6,8,9,10,11,18,19,20,21]
function awards(){
 if(s.i!==25)return
 if(s.score===100)collect(14)
 if(s.hint)collect(15)
 if(s.stats[2]>=16)collect(16)
 collect(13);save()
}
async function requestSchool(action,data={}){return islandCall(action,{c:player?.c,n:player?.n,session:player?.session,...data})}
async function board(){
 if(!player)return pop('<h2>全校前 20 名</h2><p>請先用班級和姓名完成校內報到，再從暫停選單看榜。雲端未連線時只能在本機練習。</p>'+(!s?go('前往報到','closePop();login()'):'')+btn('返回','closePop()'))
 try{honor(await requestSchool('top'))}catch{pop('暫時無法讀取榜單，請確認網路。'+go('返回','closePop()'))}
}
async function submitSchool(){
 if(!player||s.i!==25)return
 let state=s
 try{
 await requestSchool('finish_v2',{seconds:s.seconds,title:titleWild().split('守護者')[0],hint:s.hint,deck:s.deck.map(z=>({id:z.id,answers:z.answers,tries:z.tries,assisted:z.misses>=3}))})
 if(state===s){s.sent=true;save();toast('已送出，榜單保留最佳成績')}
 }catch{if(state===s)toast('送出失敗，請檢查連線後重試')}
}
const endingLabels=['透明市集','健康航線','棲地復育','動物照護','跨區協作']
const certificateArt='assets/60.webp'
function endingArt(){
 const index=endingLabels.indexOf(titleWild().split('守護者')[0])
 return 'assets/'+(37+index)+'.webp'
}
function preloadEndingArt(){
 for(const path of [endingArt(),certificateArt]){
  const image=new Image()
  image.src=path
 }
}
function certificate(){fx('magic');
 const title=titleWild().split('（')[0]
 pop('<div class="parchment" style="background-image:url('+certificateArt+')"><small>生命奇蹟島　✦　神祕動物救援計畫</small><strong>島嶼守護榮譽證書</strong><b style="font-size:'+(s.name.length>16?1.9:3)+'cqw">'+escapeText(s.name)+'</b><div>榮獲　'+title+'</div><span>完成全部 25 關　◆　通關得分 '+s.score+' 分</span><span>實際遊玩時間 '+(s.activeMs==null?'—':playTimeLabel(s.seconds))+'</span><span>你'+(s.wildVote?'為研究中的動物爭取妥善照顧':'為動物修復了通往草地的路')+'，陪小豆平安回家。</span><small>'+s.date+'　✦　'+(player?'校內挑戰':'自由練習')+'</small></div>'+go('截圖後返回','closePop()'))
}
function wildEnd(){
 awards()
 show(58,'<div class="finishArt" style="background-image:url('+endingArt()+')">'+hot(60,79,35,21,'certificate()','領取姓名證書')+'</div><div class="finishBar">'+row(go('領取姓名證書','certificate()')+btn('隱藏成就','album()')+btn('全校前20名','board()')+(player&&!s.sent?btn('送出成績','submitSchool()'):'')+(s.ticket?btn('使用機台券','startGame(false)'):'')+btn('錯題回顧','review()')+btn('更多','endMore()'))+'</div>')
 if(player&&!s.sent)submitSchool()
}
function endMore(){
 pop('<h2>'+titleWild()+'</h2>通關得分 '+s.score+' 分<p>'+['資訊透明','健康把關','棲地保育','動物照護'].map((v,i)=>v+' '+s.stats[i]).join('　')+'</p>'+row(btn(melody?'♬ 音樂':'音樂關','musicSwitch(this)')+btn('回看觀察卡','photoAgain()')+btn('重新挑戰','restart()')+btn('稍後再玩','intro()')+go('返回','closePop()')))
}
function photoAgain(){pop(foxPhoto()+'草地上的小狐狸'+go('返回','closePop()'))}

