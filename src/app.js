import {createWorld} from './gfx';
import {generate,levels as basicLevels,source,coord,dirs} from './engine';
import {icon,paintIcons} from './icons';
import {pathSteps,warmups,interview} from './path';
import {newLog,readLog,addRun,addHelp,restart,helpName,diffLines} from './journal';
import {lineNote,lineAbove,measures,narrate,explain} from './explain';
paintIcons();
const $=id=>document.getElementById(id);
const bind=(id,fn)=>$(id).onclick=fn;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const root=$('stage'),deck=$('deck'),progress=$('progress'),dial=$('dialog');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ranks=['Kolay','Orta','Zor'];
const mediumGrids=[
 ['111001110','101001010','110000011','010110000','000101100','110100110','010011000'],
 ['110010011','011011010','100100110','001001001','101111010','011000110','100110010'],
 ['111111111','000000001','111111101','101000101','101011101','100000001','111101111'],
 ['111111111','100000001','101110101','101010001','101110101','100000101','111111111'],
 ['110011010','111010011','001110100','110001011','010101001','011011100','101000110']
];
const hardGrids=[
 ['1110011011','1010111001','1110100110','0101100100','0000011011','1101010110','0111010111','1000110001'],
 ['1101011011','1110101101','0011010011','1101101100','0110010111','1001111001','0010100010','1110011011'],
 ['1111111111','1000000001','1011111101','1010000101','1010110101','1011100101','1000000101','1111011101'],
 ['1111111111','1000000001','1011111001','1010001011','1010101001','1011111011','1000000001','1111111111'],
 ['1101110110','1110101011','0010111001','1101001110','0111110101','1100001101','1011101001','1110110111']
];
const mapSets=[basicLevels,mediumGrids.map((grid,i)=>({...basicLevels[i],grid})),hardGrids.map((grid,i)=>({...basicLevels[i],grid}))];
let rank=0;
try{const saved=Number(localStorage.getItem('ada-zorluk'));if([0,1,2].includes(saved))rank=saved}catch{}
let levels=mapSets[rank];
const starKey=i=>'ada-avi-yildiz-1'+(i?'-'+i:'');
function readStars(i){
 try{return JSON.parse(localStorage.getItem(starKey(i)))||{}}catch{return {}}
}
const meter=n=>'<span class="rankBars" aria-hidden="true">'+[0,1,2].map(j=>'<i class="'+(n>=j?'on':'')+'"></i>').join('')+'</span>';
function showRank(){
 const b=$('difficulty');
 b.dataset.rank=rank;b.title='Zorluk seç';b.setAttribute('aria-label','Zorluk seviyesi · '+ranks[rank]);
 b.innerHTML=meter(rank)+'<span class="rankName">'+ranks[rank]+'</span>'+icon('down');
}
function pickRank(){
 if(lab)haltTrace();
 stop();
 const options=[
  ['Sarı satırları tamamla. Örnek kod ve adım adım ipucu al.','12 test','Sınırsız ipucu'],
  ['Döngüleri ve komşu kontrollerini kendin yaz. Daha büyük haritalarda çalış.','16 test','Uçuş başına 2 ipucu'],
  ['Çözümün tamamını yaz. Fonksiyon döndüğünde girdi değişmemiş olmalı.','20 test','İpucu yok']
 ];
 const text=options.map(([lesson,tests,assistance],i)=>{
  const progress=lab?allWins[i].filter(Boolean).length+' / 4 görev':Object.values(i===rank?score:readStars(i)).filter(Boolean).length+' / 15 yıldız';
  const dims=mapSets[i][0].grid;
  return '<button class="rankOption" data-rank="'+i+'" id="rank'+i+'" aria-pressed="'+(i===rank)+'"><span class="rowLabel">'+meter(i)+'<b>'+ranks[i]+'</b><small>'+progress+'</small>'+(i===rank?icon('ok'):'')+'</span><span class="rankDescription">'+lesson+'</span><span class="rankInfo">'+tests+' · '+(i?dims.length+' × '+dims[0].length:'5 × 7’den başlar')+' · Pilot modunda '+assistance.toLocaleLowerCase('tr-TR')+'</span></button>';
 }).join('');
 const custom=lab?labGrid!==goal().map:level<0;
 modal('Zorluk seviyesi', '<p>Seviyeyi tüm oyun için seç. Kod taslakların, tamamladığın görevler ve yıldızların her seviyede ayrı saklanır.</p><div id="rankOptions">'+text+'</div><p class="rankNote">'+(custom?'Seviye değişince seçtiğin harita korunur. ':'')+(lab?'Seviye değişince aynı kod görevinin o seviyedeki taslağı açılır.':pilot?'Seviye değişince uçuş baştan başlar.':'Seviye değişince bu bölüm baştan başlar.')+'</p>');
 ranks.forEach((s,i)=>bind('rank'+i,()=>setRank(i)));
}
function setRank(next){
 dial.close();
 if(next===rank)return;
 const flying=!!pilot;
 const custom=lab&&labGrid!==goal().map?labGrid:null;
 if(lab){cancelRun();haltTrace()}
 rank=next;levels=mapSets[rank];moveTalk(rank);
 try{localStorage.setItem('ada-zorluk',String(rank))}catch{}
 score=readStars(rank);previousScore=0;updateScore();showRank();
 lessons=allLessons[rank];drafts=allDrafts[rank];wins=allWins[rank];
 if(lab){
  const before=level<0?previousGame.grid:levels[level].grid.slice();
  previousGame={...previousGame,grid:before,data:generate(before,dfs,protect),step:0,feedback:null,quiz:null};
  completed.clear();fail.clear();
  initLesson(task,custom);
 }else{
  loadLevel(level,grid,customName);
  if(flying)enterPilot();
 }
 say(ranks[rank]+' seviye · '+(lab?caseList.length+' test':flying?['Sınırsız ipucu','2 ipucu','İpucusuz uçuş'][rank]:(data.m+' × '+data.n+' harita')),2000);
}

let lab=false;
let level=0,grid,data,step=0,dfs=false,protect=true,matrix=false,original=false,customName='',speed=1,playing=false,world,score={},lines,feedback=null,timer,toastTimer,quiz,fail=new Set();
let pilot=null,pilotTimer,beforePilot=0;
let completed=new Set(),currentLine,previousScore=0;
score=readStars(rank);showRank();bind('difficulty',pickRank);
const at=()=>data.events[step],final=()=>data.events.length-1,fmt=i=>coord(i,data.n);
function updateScore(){
 const total=Object.values(score).filter(Boolean).length;
 $('score').textContent=total;
 if(total>previousScore&&previousScore&&!reduce)$('stars').animate([{transform:'scale(1)'},{transform:'scale(1.26)'},{transform:'scale(1)'}],{duration:420});
 previousScore=total;
}
function say(message,ms=2800){
 const el=$('toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>el.hidden=true,ms);
}
let partyID;
function celebrate(big=false){
 if(reduce)return;
 const el=$('party'),ctx=el.getContext('2d'),w=el.width=root.clientWidth,h=el.height=root.clientHeight;
 const start=performance.now(),p=[];
 for(let i=0;i<(big?135:56);i++)p.push({x:big?Math.random()*w:w*.79,y:big?h*.51:deck.offsetTop+28,u:(Math.random()-.5)*(big?875:550),v:-Math.random()*(big?590:430)-105,angle:Math.random()*6,col:['#ffdb34','#ff7654','#13d9a8','#fff8d5','#b895ff'][i%5]});
 function frame(now){
  const t=(now-start)*.001;ctx.clearRect(0,0,w,h);
  for(const a of p){
   ctx.save();ctx.translate(a.x+a.u*t,a.y+a.v*t+439*t*t);ctx.rotate(a.angle+t*6);
   ctx.globalAlpha=Math.min(1,Math.max(0,2.4-1.6*t));ctx.fillStyle=a.col;
   ctx.fillRect(-4,-3,8,7*Math.sin(a.angle+t*8));ctx.restore();
  }
  if(t<1.6)partyID=requestAnimationFrame(frame);
 }
 cancelAnimationFrame(partyID);partyID=requestAnimationFrame(frame);
}
function syntax(s){
 return s.split(/('1'|'0'|\b[a-zA-Z_]+\b|\b\d+\b|\+=|==|<=|[=+:<>-])/g).map(a=>{
  const c=/^(from|import|def|if|for|in|while|return|not|and|or|continue)$/.test(a)?'kw':/^(len|range|deque|pop|popleft|append|ada_say|kara)$/.test(a)?'fn':/^\d+$/.test(a)?'num':a.startsWith("'")?'str':a==='YON'?'var':/^(\+=|==|<=|[=+:<>-])$/.test(a)?'op':'';
  return c?'<span class="'+c+'">'+esc(a)+'</span>':esc(a);
 }).join('');
}
function fillCode(change=''){
 lines=source(dfs,protect);
 const diff=change==='mode'?['lib','seed','while','pop','push']:change==='copy'?[protect?'copy':'mark',...(protect?[]:['visit'])]:[];
 $('lines').innerHTML=lines.map((l,i)=>'<div id="ln-'+l.id+'" data-n="'+(i+1)+'" class="line '+(diff.includes(l.id)?'flash':'')+'">'+'<span>'+syntax(l.s)+'</span></div>').join('');
 $('lines').onclick=e=>{
  const line=e.target.closest('.line');if(!line)return;
  stop();const l=lines[+line.dataset.n-1];
  modal('Satır '+line.dataset.n,'<div class="block">'+syntax(l.s.trim())+'</div><p>'+l.tip+'</p><p class="callout">Bir başka satırı incelemek için pencereyi kapatıp satıra tıkla.</p>');
 };
 $('bfs').setAttribute('aria-pressed',!dfs);$('dfs').setAttribute('aria-pressed',dfs);
 $('struct').innerHTML=icon(dfs?'dfs':'bfs');$('memName').textContent=dfs?'Yığın':'Kuyruk';
 $('policy').textContent=dfs?'LIFO':'FIFO';$('rule').textContent=dfs?'Son giren, ilk çıkar':'İlk giren, ilk çıkar';
 currentLine=null;
 fitCode();
}
function fitCode(){
 if(lab)return;
 const area=$('editor'),els=$('lines');
 if(!area.clientWidth||!lines)return;
 const gutter=parseFloat(getComputedStyle(els).getPropertyValue('--gutter'))||Math.max(44,Math.min(innerWidth*.04,70));
 const maxLen=Math.max(...lines.map(l=>l.s.length));
 const size=Math.max(10,Math.min(16,(area.clientWidth-gutter-19)/(maxLen*.601),innerWidth<901?14:Math.max(12,(area.clientHeight-21)/(lines.length*1.42))));
 const height=innerWidth<901?size*1.55:Math.max(16,Math.min(size*1.68,(area.clientHeight-(innerHeight<=820?18:26))/lines.length));
 els.style.setProperty('--fs',size.toFixed(2)+'px');els.style.setProperty('--lh',height.toFixed(2)+'px');
 highlight();
}
function highlight(){
 const active=$('ln-'+activeID());
 if(!active)return;
 if(currentLine!==active){currentLine?.classList.remove('active');active.classList.add('active');currentLine=active}
 const box=$('editor'),y=active.offsetTop;
 if(y+active.offsetHeight>box.scrollTop+box.clientHeight||y<box.scrollTop)box.scrollTop=Math.max(0,y-box.clientHeight*.42);
}
function memory(){
 const items=$('items'),q=at().q;
 items.classList.toggle('empty',q.length===0);
 const index=dfs?q.length-1:0;
 items.innerHTML=q.length?q.map((i,j)=>'<button data-idx="'+i+'" class="chip '+(j===index&&quiz?.id!==1&&(!pilot||pilot.hint)?'first':'')+'" title="Haritada göster">'+fmt(i)+'</button>').join(''):(dfs?'Yığın boş':'Kuyruk boş');
 items.querySelectorAll('button').forEach(b=>{
  b.onmouseenter=()=>world?.show(+b.dataset.idx);b.onmouseleave=()=>world?.show(-1);
  b.onclick=()=>pick(+b.dataset.idx);
 });
 items.scrollLeft=dfs?items.scrollWidth:0;
}
function getQuiz(){
 if(level<0)return null;
 if(step===0){
  const a=data.count,off=Math.min(a-1,[[1,2,0,1,2],[2,1,0,2,1],[0,2,1,1,0]][rank][level]);
  return {id:0,title:'Sence burada kaç ada var?',text:rank===2?'Her bağlı grubu bir kez say.':rank===1?'Köşeden temas eden gruplara dikkat et.':'Sadece yatay ve dikey komşular birbirine bağlı.',opts:[a-off,a-off+1,a-off+2].map(String),ans:off,explain:'Her bağlı kara grubu bir ada. <b>Oynat</b> ile robotun onları nasıl saydığını izle.'};
 }
 if(step===data.quiz2){
  const q=at().q,opts=q.map(fmt);
  return {id:1,title:'Sırada hangi hücre var?',text:rank?'Önceki eklemeleri düşün ve sıradaki hücreyi seç.':(dfs?'DFS son ekleneni':'BFS ilk ekleneni')+' çıkarır. Bir konum ya da sarı kare seç.',opts,ans:dfs?opts.length-1:0,explain:dfs?'Son eklenen <b>'+fmt(q[q.length-1])+'</b> sağdan çıkacak. Python’da <code>pop()</code> buna yarar.':'İlk eklenen <b>'+fmt(q[0])+'</b> soldan çıkacak. Python’da <code>popleft()</code> buna yarar.'};
 }
 if(step===data.quiz3){
  const [title,text,opts,ans,explain]=levels[level].quiz;return {id:2,title,text,opts,ans,explain};
 }
 return null;
}
function answer(i){
 const qu=quiz;
 if(!qu)return;
 if(i!==qu.ans){
  fail.add(i);
  if(i>=0){const bt=$('answers').children[i];if(bt){bt.classList.add('wrong');bt.disabled=true;}}
  $('desc').textContent=qu.id===0?(+qu.opts[i]>data.count?'Fazla saydın. Kenarları birleşen kareleri bir grup say.':'Bir grup eksik kalmış olabilir. Çapraz bağlantıları ayır.'):qu.id===1?(dfs?'Sağ uca bak. Son eklenen hücreyi seç.':'Sol uca bak. İlk eklenen hücreyi seç.'):'Bir daha düşün. '+qu.text;
  $('topic').textContent='Tekrar dene';
  if(!reduce)$('coach').animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:200});
  return;
 }
 const key=level+'-'+qu.id,already=score[key];
 completed.add(qu.id);score[key]=true;
 try{localStorage.setItem(starKey(rank),JSON.stringify(score))}catch{}
 updateScore();celebrate();feedback={title:qu.id===0?'Doğru, '+data.count+' ada var!':'Doğru seçim!',text:qu.explain,kind:already?'Doğru cevap':'+1 yıldız'};
 render();
}
function button(label,fn,cls=''){
 const el=document.createElement('button');el.className=cls;el.innerHTML=label;el.onclick=fn;$('answers').append(el);
}
function enterPilot(){
 if(!data.total){say('Bu haritada gidilecek kara yok. Harita çiz ile kara ekle.');return}
 if(!pilot)beforePilot=step;
 clearTimeout(pilotTimer);stop();feedback=null;original=false;
 pilot={route:[],index:0,misses:0,streak:0,busy:false,note:null,hint:false,remaining:[Infinity,2,0][rank]};
 data.events.forEach((e,i)=>{
  if(e.type==='pop'){
   const seed=data.events[i-1].type==='seed';
   pilot.route.push({seed,cell:e.current,stop:i-(seed?4:1),pop:i});
  }
 });
 step=pilot.route[0].stop;
 $('pilot').setAttribute('aria-pressed',true);$('bar').hidden=true;$('pilotbar').hidden=false;
 render(true);
}
function exitPilot(restore=true){
 if(!pilot)return;
 clearTimeout(pilotTimer);pilot=null;
 $('pilot').setAttribute('aria-pressed',false);$('bar').hidden=false;$('pilotbar').hidden=true;
 world?.show(-1);
 if(restore){step=Math.min(beforePilot,final());feedback=null;render(true)}
}
function pilotInfo(){
 const {index,route,misses,streak,busy,note,hint}=pilot;
 const entry=route[index];
 $('hint').disabled=busy||!entry||!pilot.remaining||hint;
 $('hint').textContent=rank===2?'İpucusuz':rank===1?'İpucu ('+pilot.remaining+')':'İpucu';
 $('routeCount').textContent=index+' / '+route.length;
 $('routeFill').style.width=100*index/route.length+'%';
 if(!entry&&!busy){
  button('Tekrar uç',enterPilot,'wide nextmap');
  return {kind:'Pilot modu · '+misses+' hata',title:misses===0?'Kusursuz rota!':'Rotayı tamamladın!',text:data.total+' hücreyi işledin ve <b>'+data.count+' ada</b> buldun. '+(dfs?'DFS ile en son eklenen':'BFS ile ilk eklenen')+' hücreyi takip ettin.'};
 }
 if(busy)return at();
 const {seed,cell}=entry;
 const title=seed?(index?'Yeni adanın ilk karesini seç':'İlk kara hücresine tıkla'):'Piko şimdi nereye uçmalı?';
 const text=rank===2?(seed?'Satır taramasında sıradaki adayı bul.':'İşlem sırasını takip et ve sıradaki hücreyi seç.'):seed?'Satırları yukarıdan aşağıya tara. Soldan sağa ilk işaretsiz karayı seç.':(dfs?'Yığındaki en yeni':'Kuyruktaki en eski')+' konumu haritadan veya '+(dfs?'yığından':'kuyruktan')+' seç.';
 const kind='Pilot · '+(dfs?'DFS':'BFS')+' · Üst üste '+streak+' doğru';
 return {kind,title:note?'Tekrar dene':title,text:hint?'<b>'+fmt(cell)+'</b> konumuna tıkla. '+(seed?'Sıradaki işaretsiz kara burada.':dfs?'Sağ uçtan pop() ile çıkar.':'Sol uçtan popleft() ile çıkar.'):note||text};
}
function pilotPick(i){
 if(pilot.busy||pilot.index===pilot.route.length)return;
 const entry=pilot.route[pilot.index],e=at();
 if(i!==entry.cell){
  pilot.streak=0;pilot.misses++;
  const wrong=data.base[i]==='0'?'Burası su. Piko yalnızca kara hücrelerini işler.':e.order.includes(i)?'Bu karayı zaten işledin. Henüz işlenmemiş bir kare seç.':entry.seed?'Önce daha erken gelen bir kara var. Satır 0’dan itibaren soldan sağa tara.':!e.q.includes(i)?'Bu hücre henüz eklenmedi. Sarı hücrelerden birini seç.':dfs?'O hücre daha önce eklendi. Sağ uçtaki en yeni konumu seç.':'O hücre daha sonra eklendi. Sol uçtaki en eski konumu seç.';
  pilot.note=fmt(i)+' · '+(rank===2?'Bu hücrenin sırası değil. Tekrar dene.':wrong);pilot.hint=false;render(true);
  if(!reduce)$('coach').animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:220});
  return;
 }
 pilot.note=null;pilot.hint=false;pilot.busy=true;pilot.streak++;pilot.index++;
 const target=pilot.route[pilot.index]?.stop??final();
 const frames=[];
 for(let j=step+1;j<target;j++){
  const ev=data.events[j];if(['island','mark','seed','pop','push','visit','clear'].includes(ev.type))frames.push(j);
 }
 frames.push(target);
 function advance(){
  if(!pilot)return;
  step=frames.shift();
  if(!frames.length){
   pilot.busy=false;
   if(step===final())celebrate(true);
  }
  render();
  if(frames.length)pilotTimer=setTimeout(advance,at().type==='pop'||at().type==='island'?375:245);
 }
 advance();
}

function activeID(){
 if(pilot&&!pilot.busy&&pilot.route[pilot.index])return pilot.route[pilot.index].seed?'test':'pop';
 if(quiz?.id===1||feedback&&step===data.quiz2)return 'pop';
 return at().id;
}
function watch(e){
 const nums=a=>'('+a.join(', ')+')';
 if(['size','copy'].includes(e.id))return 'm = '+data.m+', n = '+data.n;
 if(['init','count','return'].includes(e.id))return 'ada = '+e.count;
 if(['seed','push','while'].includes(e.id))return 'len('+(dfs?'yigin':'kuyruk')+') = '+e.q.length;
 if(e.id==='mark'||e.id==='visit')return 'grid['+Math.floor(e.focus/data.n)+']['+e.focus%data.n+"] = '0'";
 if(e.id==='test')return '(r, c) = '+fmt(e.scan);
 if(e.id==='pop')return '(x, y) = '+fmt(e.current);
 if(e.id==='check')return '(a, b) = '+nums(e.neighbor);
 return '';
}
function coach(){
 const e=at(),answers=$('answers');answers.replaceChildren();
 let info=feedback||e;
 if(pilot)info=pilotInfo();
 else if(quiz){
  info={...quiz,kind:'Görev '+(quiz.id+1)+' / 3'};
  quiz.opts.forEach((s,i)=>button(s,()=>answer(i),s.length>2?'wide':''));
 }else if(step===0&&level<0){
  info={title:grid.length?'Kendi haritanı keşfet':'Boş bir matris verdin',text:grid.length?'Oynat ile sayımı izle veya Adım ile satır satır ilerle.':'Kod, ilk satıra bakmadan boş girdiyi yakalayabilecek mi?',kind:'Deney alanı'};
 }else if(step===0&&!feedback){
  info={title:'İlk karadan başlayalım',text:'Oynat ile otomatik ilerle veya Adım ile kodu incele.',kind:'Keşif'};
 }else if(step===final()){
  if(level>=0){
   const stars=[0,1,2].filter(k=>score[level+'-'+k]).length;
   info={...e,kind:stars+' / 3 yıldız · Bölüm tamamlandı'};
   if(level+1<levels.length)button('Sonraki bölüm '+icon('next'),()=>loadLevel(level+1),'wide nextmap');
   else button('Bölümler',showLevels,'wide nextmap');
  }else button('Yeni harita',edit,'wide nextmap');
 }
 $('heading').textContent=info.title;$('topic').innerHTML=(quiz||feedback||step===final()&&level>=0?icon('star'):'')+info.kind;
 $('desc').innerHTML=info.text;
 $('compactLine')?.remove();
 if(step>0&&!quiz&&!feedback&&(!pilot||pilot.busy)){
  const l=lines.findIndex(row=>row.id===activeID());
  if(l<0)return;
  const val=watch(e);
  $('topic').innerHTML+='<button class="traceTag" id="traceTag">· Satır '+(l+1)+'</button>'+(val?'<span class="inspect">'+val+'</span>':'');
  $('traceTag').onclick=()=>$('ln-'+activeID()).click();
  const mini=document.createElement('div');mini.className='compactLine';mini.id='compactLine';mini.innerHTML=syntax(lines[l].s.trim());
  $('coach').append(mini);
 }
}
function pick(i){
 if(lab){haltTrace();say(fmt(i)+' · '+goal().terms[+data.base[i]]+' · '+(labEvent.seen.includes(i)?'İşaretli':data.base[i]));return}
 if(pilot){pilotPick(i);return}
 stop();
 if(quiz?.id===1){answer(at().q.indexOf(i));return}
 const {base,n,m}=data;
 const r=Math.floor(i/n),c=i%n,near=dirs.map(([dr,dc])=>[r+dr,c+dc]).filter(([a,b])=>a>=0&&a<m&&b>=0&&b<n&&base[a*n+b]==='1').length;
 const status=base[i]==='0'?'Su · 0':at().seen.includes(i)?'İşaretli kara · 1 → 0':'Kara · 1';
 say(fmt(i)+' · '+status+' · '+near+' kara komşusu');
}
function drawMatrix(){
 if(!matrix)return;
 const {m,n,base}=data,ev=sceneEvent();
 $('matTitle').textContent=original?'Başlangıç matrisi':lab?'grid':protect?'Çalışma kopyası':'Girdi matrisi';
 $('orig').textContent=original?'Koda dön':'Başlangıcı gör';
 const el=$('matcells');el.replaceChildren();const rect=$('matrixView').getBoundingClientRect();
 const size=Math.max(17,Math.floor(Math.min(62,(rect.width-96)/(n+1)-4,(rect.height-(innerWidth<=650?163:204))/(m+1)-4)));
 el.style.gridTemplateColumns='repeat('+(n+1)+','+size+'px)';
 if(!m||!n){el.style.gridTemplateColumns='1fr';el.innerHTML='<b style="padding:20px">'+(m?'[[]]':'[ ]')+'</b>'}
 else for(let r=-1;r<m;r++)for(let c=-1;c<n;c++){
   const i=r*n+c,axis=r<0||c<0;
   const cell=document.createElement(axis?'span':'button');
   if(axis){cell.className='cell axis'+(lab&&!original&&ev.robot>=0&&(r<0?c>=0&&c===ev.robot%n:r===Math.floor(ev.robot/n))?' current':'')+(lab&&(r<0?c>=0&&measured.includes('c'):measured.includes('r'))?' measured':'');cell.textContent=r<0?(c<0?'':c):r}
   else{
    const visited=!original&&ev.seen.includes(i);
    cell.className='cell '+(visited?ev.order.includes(i)?'seen':'waiting':base[i]==='1'?'land':'')+(!original&&i===(ev.focus>=0?ev.focus:ev.current)?' here':'');
    cell.style.fontSize=Math.max(11,Math.min(21,size*.45))+'px';
    const raw=lab&&!original&&ev.patch?ev.patch[i]:undefined;
    cell.textContent=lab?String(raw??base[i]).replace(/^'(.*)'$/,'$1').slice(0,3):visited?'0':base[i];
    if(lab&&raw!==undefined)cell.title='grid['+r+']['+c+'] = '+raw;
    cell.setAttribute('aria-label',fmt(i)+' '+cell.textContent);
    cell.onclick=()=>pick(i);
   }
   el.append(cell);
 }
 $('legend').innerHTML='<span><i class="marker land"></i>'+(lab?goal().terms[1]:'Kara')+'</span><span><i class="marker"></i>'+(lab?goal().terms[0]:'Su')+'</span>'+(original?'':'<span><i class="marker waiting"></i>Bekliyor</span><span><i class="marker seen"></i>İşlendi</span>');
}
function view(isMatrix){
 matrix=isMatrix||!world||!grid.length||!grid[0]?.length;original=false;
 world?.hide(matrix);$('matrixView').hidden=!matrix;
 $('viewtools').hidden=matrix;$('three').setAttribute('aria-pressed',!matrix);$('matrix').setAttribute('aria-pressed',matrix);
 $('three').disabled=!world||!grid.length||!grid[0]?.length;
 if(matrix&&document.body.classList.contains('full'))full();
 drawMatrix();
}
function updateBar(){
 $('play').innerHTML=playing?icon('pause')+'Duraklat':step===final()?icon('reset')+'Tekrar':icon('play')+'Oynat';
 $('prev').disabled=step===0;
 $('step').disabled=step===final();
 $('index').textContent=step+' / '+final();
 progress.max=final();progress.value=step;progress.style.setProperty('--pc',step/final()*100+'%');
}
function sceneEvent(){
 if(lab)return labEvent;
 if(pilot&&!pilot.busy&&pilot.route[pilot.index]){
  const t=pilot.route[pilot.index];
  return {...at(),type:'pilot',current:t.seed?-1:at().current,focus:pilot.hint?t.cell:-1};
 }
 return at();
}
function render(jump=false){
 const e=at();
 quiz=pilot?null:getQuiz();if(quiz&&completed.has(quiz.id))quiz=null;
 $('islands').textContent=e.count;$('visited').textContent=e.seen.length;
 $('total').textContent='/ '+data.total;
 coach();memory();highlight();updateBar();world?.setEvent(sceneEvent(),jump);drawMatrix();
}
function go(k,automatic=false,jump=false){
 if(pilot)return;
 if(!automatic)stop();
 if(k>step&&quiz)completed.add(quiz.id);
 const old=step;step=Math.max(0,Math.min(final(),k));feedback=null;fail.clear();
 if(step===0&&old>0)completed.clear();
 const qu=getQuiz();
 if(original)original=false;
 if(step===final()||qu&&!completed.has(qu.id))stop();
 if(step===final()&&old<step)celebrate(true);
 if(!jump&&at().type==='island'&&!reduce)$('islands').animate([{transform:'scale(1.6)',color:'#ff6e3b'},{transform:'scale(1)'}],{duration:520});
 render(jump);
}
function stop(){playing=false;clearTimeout(timer);if(data)updateBar()}
function schedule(){
 if(!playing)return;
 clearTimeout(timer);
 timer=setTimeout(()=>{if(playing){go(step+1,true);schedule()}},Math.max(54,at().delay*755/speed));
}
function play(){
 if(pilot)return;
 if(playing){stop();return}
 if(step===final()){go(0,false,true);return}
 playing=true;go(step+1,true);schedule();
}
function loadLevel(k,custom,name){
 exitPilot(false);stop();dial.close();
 level=k;grid=k>=0?levels[k].grid.slice():custom;customName=name||'Kendi Haritam';
 const wasEmpty=!data?.m;
 step=0;feedback=null;fail.clear();completed.clear();
 data=generate(grid,dfs,protect);
 $('level').textContent=k<0?'✦':String(k+1).padStart(2,'0');
 $('levelname').textContent=k>=0?levels[k].name:customName;
 if(world){world.build(data,grid);world.reset()}
 view(matrix&&!wasEmpty);fillCode();render(true);
}
function change(mode,copy,kind){
 if(dfs===mode&&protect===copy)return;
 const pilotOn=!!pilot;
 if(pilotOn)exitPilot();
 stop();
 const ev=at(),was=step;
 dfs=mode;protect=copy;feedback=null;
 data=generate(grid,dfs,protect);
 if(kind==='copy')step=Math.max(0,Math.min(final(),was+(was>=4?(protect?1:-1):0)));
 else if(ev.type==='done')step=final();
 else if(quiz?.id===1)step=data.quiz2;
 else if(quiz?.id===2)step=data.quiz3;
 else if(ev.order.length>0&&ev.current>=0){
  const nth=data.events.findIndex(e=>e.type==='pop'&&e.order.length===ev.order.length);
  step=nth>=0?nth:was;
 }
 fillCode(kind);render(true);if(pilotOn)enterPilot();
 say(kind==='copy'?(protect?'Her satırı kopyalıyoruz. Girdi korunur.':'İşaretler doğrudan girdiye yazılır.'):dfs?'DFS · pop() sağ uçtan alır.':'BFS · popleft() sol uçtan alır.');
}
function modal(title,text){
 stop();
 $('modal').innerHTML='<div class="sectionhead"><h2 id="modalHeading">'+title+'</h2><button class="close" id="close" aria-label="Kapat">'+icon('close')+'</button></div>'+text;
 bind('close',()=>dial.close());
 if(!dial.open)dial.showModal();
 dial.scrollTop=0;
}
dial.onclick=e=>{if(e.target===dial)dial.close()};
function showLevels(){
 let html='<p><b>'+ranks[rank]+' seviye</b> · Her bölümde üç soruyu yanıtlayıp yıldız topla. İstediğin bölümden başlayabilirsin.</p><div style="margin-top:13px">';
 levels.forEach(({name,grid},i)=>{
  html+='<button class="levelrow '+(level===i?'selected':'')+'" id="map'+i+'"><span>0'+(i+1)+'</span><b>'+name+'</b><small>'+grid.length+' × '+grid[0].length+'</small><span class="grow"></span><span class="stars">'+[0,1,2].map(k=>'<span class="'+(score[i+'-'+k]?'earned':'unearned')+'">'+icon('star')+'</span>').join('')+'</span></button>';
 });
 html+='</div><h3>Sınır durumları</h3><div class="choices"><button id="empty">Boş matris</button><button id="single">1 × 1 kara</button><button id="sea">1 × 1 su</button><button id="water">Hepsi su</button></div><button id="own" class="primary">'+icon('pen')+' Kendi haritanı çiz</button>';
 modal('Bölümler',html);
 levels.forEach((_,i)=>bind('map'+i,()=>loadLevel(i)));
 bind('empty',()=>loadLevel(-1,[],'Boş Matris'));bind('single',()=>loadLevel(-1,['1'],'Tek Kara'));bind('sea',()=>loadLevel(-1,['0'],'Tek Su'));
 bind('water',()=>loadLevel(-1,Array(4).fill('000000'),'Açık Deniz'));bind('own',edit);
}
function help(){
 modal('Ada Avı nasıl oynanır?',`
 <p>Robotun adı Piko. Görevin, Piko ile bütün kara gruplarını bulmak. <b>1 kara, 0 su.</b> Ortak bir kenar boyunca yürüyebiliyorsan iki hücre aynı adadadır. Çapraz geçemezsin.</p>
 <h3>Üç görev, üç yıldız</h3>
 <p>Önce ada sayısını tahmin et. <b>Oynat</b> ile başla. Piko, bir seçim yapman gerektiğinde duracak. Haritada sarı kareye veya cevaba tıkla. Soruları Adım ile geçebilirsin. Başa dönerek kaçırdığın yıldızları topla.</p>
 <h3>Zorluk seviyesi</h3>
 <p>Üst menüden Kolay, Orta veya Zor seç. Haritalar büyür ve Pilot modunda ipuçları azalır. Görevler, yıldızlar ve kodlar her seviyede ayrı saklanır.</p>
 <h3>Pilot modu</h3>
 <p>Oyun kumandasına basarak Piko’yu yönet. Her adanın başlangıcını kendin bul. Sonra sarı kareler arasından sıradakini seç. Haritaya veya bekleyen konumlara tıklayabilirsin. Yöntemi ya da girdi ayarını değiştirirsen uçuş yeniden başlar.</p>
 <h3>Harita ve kod</h3>
 <ul><li>Sarı çerçeve Piko’nun konumunu, beyaz çerçeve kontrol ettiği komşuyu gösterir. Sarı zemin bekleyen, turkuaz zemin işlenen karadır. Her bayrak yeni bir adayı gösterir.</li>
 <li><b>Matris</b> görünümünde işaretlenen hücreler 0 olur. Girdiyi koru açıksa değişen matris ayrı bir kopyadır.</li>
 <li>Bir Python satırına tıklayarak açıklamasını oku. <b>⇄</b> ile iki yöntemin ziyaret sırasını karşılaştır.</li>
 <li>Sürükleyerek kamerayı döndür. Pusula ilk açıya döner. <b>← →</b> adımlar arasında gezer, <b>boşluk</b> oynatır veya durdurur. <b>R</b> başa döner.</li></ul>
 <p class="callout">Her hücre en fazla bir kez işaretlenir. Toplam süre O(m×n), kuyruk veya yığının en kötü ek alanı O(m×n). Özyinelemeli DFS uzun adalarda Python’un çağrı derinliği sınırını aşabilir. Burada iki yöntem de döngü kullanıyor.</p>
 <button class="primary" id="understood">Anladım</button>`);
 bind('understood',()=>dial.close());
}
function edit(){
 if(lab)haltTrace();
 const editing=lab?labGrid:grid;const rows=Math.max(5,editing.length),cols=Math.max(7,editing[0]?.length||0);
 let arr=Array.from({length:rows*cols},(_,i)=>editing[Math.floor(i/cols)]?.[i%cols]==='1'?1:0);
 modal('Harita çiz','<p>Karelere dokunarak kara ile suyu değiştir. İki adayı tek bir kara hücresiyle birleştirmeyi dene.</p><div class="paint" id="paint" style="grid-template-columns:repeat('+cols+',1fr)"></div><div class="choices"><button id="clear">Hepsi su</button><button id="solid">Hepsi kara</button><button id="random">Rastgele</button></div><button id="explore" class="primary">'+icon('play')+' Haritamı keşfet</button>');
 if(lab){
  $('modal').querySelector('p').textContent='Hücrelere tıkla. 1 = '+goal().terms[1]+', 0 = '+goal().terms[0]+'. Çizdiğin harita ilk test olacak.';
  $('clear').textContent='Hepsi 0';$('solid').textContent='Hepsi 1';$('explore').textContent='Haritayı kullan';
 }
 function draw(){
  $('paint').innerHTML=arr.map((x,i)=>'<button aria-label="'+coord(i,cols)+' '+(x?'kara':'su')+'" class="cell '+(x?'land':'')+'">'+x+'</button>').join('');
  [...$('paint').children].forEach((el,i)=>el.onclick=()=>{arr[i]=1-arr[i];el.classList.toggle('land',!!arr[i]);el.textContent=arr[i];el.setAttribute('aria-label',coord(i,cols)+' '+(arr[i]?'kara':'su'))});
 }
 draw();bind('clear',()=>{arr.fill(0);draw()});bind('solid',()=>{arr.fill(1);draw()});bind('random',()=>{arr=arr.map(()=>+(Math.random()<.48));draw()});
 bind('explore',()=>{const newmap=Array.from({length:rows},(_,i)=>arr.slice(i*cols,(i+1)*cols).join(''));if(lab)initLesson(task,newmap);else loadLevel(-1,newmap);view(false)});
}
function compare(){
 const a=generate(grid,false,protect),b=generate(grid,true,protect);
 const dif=a.order.findIndex((v,i)=>v!==b.order[i]);
 function mini(d,isDFS){
  return '<div><h3>'+(isDFS?'DFS · Yığın':'BFS · Kuyruk')+'</h3><code>'+(isDFS?'yigin.pop()':'kuyruk.popleft()')+'</code><div class="mini" style="grid-template-columns:repeat('+Math.max(1,d.n)+',1fr)">'+(!d.m?'[ ]':[...d.base].map((c,i)=>{
    const rank=d.order.indexOf(i);
    return '<span class="cell '+(rank>=0?'land ':'')+(rank===dif&&dif>=0?'different':'')+'">'+(rank<0?'':rank+1)+'</span>';
  }).join(''))+'</div><span>'+(isDFS?'Son gelen önce çıkar.':'İlk gelen önce çıkar.')+'</span></div>';
 }
 modal('BFS ve DFS karşılaştırması','<p>Sayılar Piko’nun hücreleri <b>işleme sırasını</b> gösterir. Komşular iki yöntemde de sağ, aşağı, sol ve yukarı sırasıyla eklenir.</p><div class="pair">'+mini(a,false)+mini(b,true)+'</div><p>'+(dif<0?'Burada iki yöntem aynı sırayı izliyor. İki farklı yöne ayrılan bir kara çizerek tekrar dene.':'İlk fark <b>'+(dif+1)+'. adımda</b>. BFS '+fmt(a.order[dif])+', DFS '+fmt(b.order[dif])+' hücresini seçiyor.')+'</p><p class="callout">İki yöntem de <b>'+a.count+' ada</b> buldu. BFS en yakın katmanı tarar. DFS son eklenen komşudan derine gider. İkisi de tüm bağlı karaları işaretler.</p><h3>Mülakat ipucu</h3><p>Önce girdiyi değiştirmenin kabul edilip edilmediğini sor. Kopyalama O(m×n) ek alan ister. Kopyasız sürümde de kuyruk veya yığın için yer gerekir.</p>');
}
async function copyCode(){
 const txt=(lab?[goal().helper,draft()].filter(Boolean).join('\n\n'):lines.map(l=>l.s).join('\n'))+'\n\n'+'grid = ['+grid.map(row=>"list('"+row+"')").join(', ')+']\nprint(ada_say(grid))\n';
 let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch{
  const area=document.createElement('textarea');area.value=txt;document.body.append(area);area.select();
  try{ok=document.execCommand('copy')}catch{}area.remove();
 }
 if(ok){say('Python kodu ve harita kopyalandı.');$('copy').innerHTML=icon('ok');setTimeout(()=>$('copy').innerHTML=icon('copy'),1400)}
 else{modal('Python kodu','<textarea id="codeout" readonly></textarea>');$('codeout').value=txt;$('codeout').select()}
}
function full(){
 const on=document.body.classList.toggle('full');$('expand').innerHTML=icon(on?'shrink':'expand');$('expand').title=on?'Kodu göster':'Haritayı büyüt';$('expand').setAttribute('aria-label',$('expand').title);resize();
}
function resize(){
 if(lab)syncScroll();
 root.style.setProperty('--deck',deck.offsetHeight+'px');world?.resize();drawMatrix();fitCode();
}
try{world=createWorld(root,pick)}catch(err){console.warn('3D görünüm kullanılamıyor',err);say('Bu tarayıcı WebGL 2 açamadı. Matris görünümü etkin.',5500)}
bind('pilot',()=>{if(lab)toggleLab(false);pilot?exitPilot():enterPilot()});bind('exitpilot',()=>exitPilot());bind('pilotreset',enterPilot);
bind('hint',()=>{if(pilot&&!pilot.busy&&pilot.remaining>0&&!pilot.hint){pilot.remaining--;pilot.hint=true;pilot.note=null;render(true)}});
bind('help',()=>lab?labHelp():help());bind('maps',()=>lab?realCases():showLevels());bind('stars',showLevels);bind('edit',edit);bind('compare',compare);
bind('three',()=>view(false));bind('matrix',()=>view(true));bind('orig',()=>{original=!original;drawMatrix()});
bind('zoomout',()=>world?.zoom(1/1.14));bind('zoomin',()=>world?.zoom(1.14));bind('compass',()=>world?.reset());bind('expand',full);
bind('reset',()=>{completed.clear();go(0,false,true)});bind('prev',()=>go(step-1));bind('step',()=>go(step+1));bind('play',play);
bind('speed',()=>{speed=({1:2,2:4,4:8,8:.5,.5:1})[speed];$('speed').textContent=String(speed).replace('.',',')+'×';schedule()});
bind('bfs',()=>change(false,protect,'mode'));bind('dfs',()=>change(true,protect,'mode'));
$('preserve').onchange=e=>change(dfs,e.target.checked,'copy');bind('copy',copyCode);
progress.oninput=()=>go(+progress.value,false,true);
document.addEventListener('keydown',e=>{
 if(lab||dial.open||e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab')return;
 if(e.key==='Escape'&&document.body.classList.contains('full'))return full();
 if(pilot){if(e.key==='Escape')exitPilot();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(e.target===progress)return;e.preventDefault();go(step+(e.key==='ArrowRight'?1:-1));return}
 if(e.key===' '){if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&e.target.id!=='play'||e.target.tagName==='INPUT')return;e.preventDefault();play()}
 else if(e.key==='r'||e.key==='R')$('reset').click();
 else if(quiz&&'123'.includes(e.key)&&+e.key<=quiz.opts.length)answer(+e.key-1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(lab)haltTrace()}});
loadLevel(0);updateScore();
new ResizeObserver(resize).observe(root);new ResizeObserver(resize).observe(deck);
window.addEventListener('resize',resize);document.fonts.ready.then(resize);
