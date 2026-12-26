const countCode=`def ada_say(grid):
    ada = 0
    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if grid[r][c] == '1':
                ada += 1
                tara(grid, r, c)
    return ada`;
const bfsCode=`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x+1, y),
                     (x, y-1), (x-1, y)):
            if 0 <= a < m and 0 <= b < n:
                if grid[a][b] == '1':
                    grid[a][b] = '0'
                    q.append((a, b))`;
const dfsCode=bfsCode.slice(bfsCode.indexOf('def tara')).replace('q = deque([(r, c)])','yigin = [(r, c)]').replace('while q:','while yigin:').replace('q.popleft()','yigin.pop()').replace('q.append','yigin.append');
const originalLessons=[
 {name:'Mercan Koyu',short:'Ada',type:'Sayaç',title:'Her adayı bir kez say',map:basicLevels[0].grid,terms:['Deniz','Kara'],unit:'Ada',
  detail:'İlk sarı satırda <code>ada</code> sayacını bir artır. İkinci satırda <code>tara(grid, r, c)</code> çağır, sonra <b>Çalıştır</b> ile dene.',
  prompt:'İlk satırını yazıp dene',desc:'Sarı üç noktaya tıkla ve kodunu yaz. Çalıştır’a bas. Piko kodunu haritada satır satır yürütür, sonra test sonuçlarını görürsün.',
  starter:countCode.replace('ada += 1','...  # Sayacı artır').replace('tara(grid, r, c)','...  # Adayı tara'),helper:bfsCode,solution:countCode,
  hint:'Sayaç için ada += 1 yaz. Bir alt satırda aynı girintiyi koruyarak tara(grid, r, c) çağır. İç içe döngü sonraki kareye geldiğinde bu adayı yeniden saymaz.',
  why:'Bir kıyı haritasında her piksel küçük bir arazi parçasını temsil edebilir. Su seviyesi değiştikçe kara parçalarının birleşip ayrıldığını görmek için ayrı kara gruplarını sayarsın.'},
 {name:'Görüntü analizi',short:'Piksel',type:'BFS',title:'Görüntüdeki kusur kümelerini say',map:['11000011','01100010','00001000','10001100','10000010'],terms:['Arka plan','Kusur'],unit:'Küme',
  detail:'Açık pikseller kusur, koyu pikseller arka plan. Her kusur kümesini BFS ile tara. Kuyruktan soldan çıkar ve komşuyu eklemeden önce işaretle.',
  prompt:'Kuyruğu sen yönet',desc:'hazir.py sayacı yönetiyor. Sen tara fonksiyonunda popleft() ile sıradaki hücreyi al, yeni komşuyu sıfırla ve sağa ekle.',
  starter:bfsCode.replace('q.popleft()','...  # İlk gireni al').replace("grid[a][b] = '0'","...  # İşaretle").replace('q.append((a, b))','...  # Sıraya ekle'),
  helper:countCode,solution:bfsCode,
  hint:"x, y için q.popleft() kullan. Yeni komşuda grid[a][b] = '0' yaz ve q.append((a, b)) ile tek bir koordinat çifti ekle. Önce işaretlersen aynı piksel tekrar kuyruğa giremez.",
  why:'Üretim bandındaki görüntü işleme sistemi, hatalı görünen pikselleri 1 ile işaretler. Yan yana duran 20 piksel tek bir çizik olabilir. Bağlı bileşen sayısı ayrı kusur adaylarını verir. Birbirine değen iki kusur birleşebilir.'},
 {name:'Depo robotu',short:'Depo',type:'DFS',title:'Robot kaç ayrı alanda çalışabilir?',map:['11101111','01001001','11001011','00010000','11110111','10000101'],terms:['Raf','Koridor'],unit:'Bölge',
  detail:'Mavi kareler geçit, kutular engel. Yığınla DFS yaz. Son eklenen konumu çıkar ve yeni geçitleri işaretleyerek yığına ekle.',
  prompt:'Kuyruktan yığına geç',desc:'tara fonksiyonunu tamamla. Başlangıcı bir listeye koy. Döngüde sağ uçtan pop() kullan. Çapraz geçme.',
  starter:dfsCode.replace('[(r, c)]','...  # İlk konumu koy').replace("grid[r][c] = '0'","...  # Başlangıcı işaretle").replace('yigin.pop()','...  # Son gireni al').replace("grid[a][b] = '0'","...  # İşaretle").replace('yigin.append((a, b))','...  # Yığına ekle'),
  helper:countCode,solution:dfsCode,
  hint:"yigin = [(r, c)] ile başla ve ilk hücreyi '0' yap. x, y = yigin.pop() son konumu alır. Uygun komşu için önce grid[a][b] = '0', sonra yigin.append((a, b)) yaz.",
  why:'Bir depo planında robot yalnızca boş zemin üzerinde yürüyebilir. Birbirine bağlı olmayan iki koridor grubunda aynı robotun yardımsız geçişi mümkün olmaz. Raf düzenini değiştirerek kaç bölgenin birleştiğini ölçebilirsin. En kısa adım sayısını arıyorsan eşit maliyetli hareketlerde BFS kullan.'},
 {name:'Orman haritası',short:'Orman',type:'Serbest çözüm',title:'Orman parçalarını baştan sona say',map:['11100110','11000110','01011000','00011101','11000001','11100111'],terms:['Açıklık','Orman'],unit:'Parça',
  detail:'Ağaçlı kareler 1, açıklıklar 0. <code>ada_say(grid)</code> fonksiyonunu sıfırdan yaz. Boş matrisi de düşün. BFS veya DFS seçebilirsin.',
  prompt:'Sıra tamamen sende',desc:"Girdi, '1' ve '0' karakterlerinden oluşan satır listeleri. Her test yeni bir matris verir. Bağlı grup sayısını int olarak döndür.",
  starter:`def ada_say(grid):
    # Dört yönde bağlı ormanları say.
    ...`,helper:'',solution:dfsCode+'\n\n'+countCode,
  hint:"Her satırdaki hücreleri dolaş. Yeni bir '1' bulduğunda sayacı bir artır. O hücreyi ve bağlı komşuları bir yığın veya kuyruk kullanarak işaretle. Döngünün dışında sayacı döndür. Boş girdi için sonuç 0.",
  why:'Bir uydu görüntüsünde ormanlık alanları işaretleyen bir sınıflandırma haritası düşün. Bir yol açıldığında yeşil alanın toplamı çok az değişse bile tek parça orman ikiye ayrılabilir. Burada sayılan şey haritadaki kesintisiz bölgelerdir. Gerçek ekolojik bağlantı ayrıca incelenir.'}
];
const examples=[['Boş matris',[]],['Boş satır',['']],['Tek 1',['1']],['Tek 0',['0']],['Yalnızca sıfırlar',['000','000']],['Çapraz temas',['10','01']],['Dört yön',['010','111','010']],['Tek satır',['110010111']],['Halka',['111','101','111']],['Ayrı kümeler',['10011','01010','11001']],['Uzun geçit',['111111111','000000001','111111111']]];
const editor=$('codeInput'),under=$('under'),gutter=$('lns');
const storage=(key,alt='')=>{try{return localStorage.getItem('ada-atolye-'+key)??alt}catch{return alt}};
function storeLab(key,value){try{localStorage.setItem('ada-atolye-'+key,value);return true}catch{return false}}
const extraTests=[
 ['Dikey geçit',['1','0','1','1','0','1','1','1']],
 ['İki kıyı, bir köprü',['1100011','1111111','1100011']],
 ['İç içe halkalar',['1111111','1000001','1011101','1010101','1011101','1000001','1111111']],
 ['Dama tahtası',['10101010','01010101','10101010','01010101','10101010','01010101']],
 ['Sınırdaki gruplar',['10100001','00010000','01011000','00000001','10100001']],
 ['Dallı yol',['11111111','01010010','01011110','01110010','00010110','01110111']],
 ['Sarmal',hardGrids[2]],
 ['Dar bağlantılar',hardGrids[4]]
];
const mediumStarters=[
`def ada_say(grid):
    ada = 0
    # Tüm satır ve sütunları tara.
    ...
    return ada`,
`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    while q:
        # İlk gireni al.
        ...
        # Dört komşuyu kontrol et.
        ...`,
`def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    # Yığını oluştur ve ilk kareyi işaretle.
    ...
    while yigin:
        # Son konumu al ve komşuları tara.
        ...`,
`def tara(grid, r, c):
    # Bağlı ormanı BFS veya DFS ile gez.
    ...

def ada_say(grid):
    # Her yeni orman için tara çağır.
    ...`
];
const mediumInfo=[
 ['Satır ve sütunları gez. Her işaretsiz kara için sayacı bir artır ve hazır <code>tara</code> fonksiyonunu çağır.','Tarama döngülerini yaz','hazir.py içindeki tara(grid, r, c) bir grubu işaretler. Döngüleri boş bir haritada da çalışacak şekilde kur.','Yalnızca hâlâ 1 olan bir kareye ulaştığında yeni ada başlat. Her satırın uzunluğunu o satıra geldiğinde okuyabilirsin.'],
 ['Açık pikseller kusur adayları. Her kümenin komşularını BFS ile gez. Kuyruktan soldan çıkar ve sıraya girenleri işaretle.','BFS döngüsünü tamamla','Hazır sayaç tara fonksiyonunu çağırır. deque.popleft() kullan. Her komşunun önce sınırlarını, sonra değerini kontrol et.','Sağ, aşağı, sol ve yukarı yönlerini düşün. Bir hücreyi kuyruğa eklediğin anda 0 yaparsan başka bir komşu onu yeniden ekleyemez.'],
 ['Mavi koridorlarda DFS uygula. İlk konumu yığına koy, son konumu çıkar ve dört yöndeki yeni geçitleri ekle.','Yığını kur ve işlet','hazir.py sayacı yönetir. Sen liste ve pop() ile yalnızca bağlı geçitleri işaretle.','İlk kareyi de işaretle. Her komşuda sınırları kontrol ettikten sonra işaretlenmemiş geçitleri yığına ekle.'],
 ['Ağaçlı kareler 1, açıklıklar 0. Bir ormanı işaretleyen fonksiyonu ve tüm parçaları sayan döngüyü yaz.','İki fonksiyonu birleştir','Bu görevde hazır yardımcı yok. Önce tek bir ormanı gez, sonra tüm haritayı tarayarak grupları say.','Sayaç yalnızca ana taramada artmalı. Komşuya geçtiğinde aynı ormandasın. Boş matrisi ilk satırı okumadan ele al.']
];
function loadLessons(mode){
 return originalLessons.map((base,i)=>{
  if(!mode){
   if(i!==3)return base;
   const scaffold=dfsCode.replace('yigin.pop()','...  # Sonuncuyu al').replace("grid[a][b] = '0'",'...  # İşaretle').replace('yigin.append((a, b))','...  # Yığına ekle')+'\n\n'+originalLessons[0].starter;
   return {...base,starter:scaffold,title:'Orman parçalarını say',type:'Sayaç ve DFS',detail:'Ağaçlı kareler 1, açıklıklar 0. Hem sayacı hem de ormanı gezen DFS kodunu tamamla.',prompt:'İki parçayı birleştir',desc:'Bir ormanı gezen tara ve yeni grupları sayan ada_say aynı dosyada. Sarı satırları doldur, sonra boş matrisi de test et.',hint:originalLessons[2].hint+' '+originalLessons[0].hint};
  }
  const map=mapSets[mode][i].grid;
  if(mode===1){
   const [detail,prompt,desc,hint]=mediumInfo[i];
   return {...base,map,detail,prompt,desc,hint,starter:mediumStarters[i]};
  }
  const technique=['BFS veya DFS','BFS ve deque.popleft()','DFS ve liste üzerinde pop()','BFS veya DFS'][i];
  const solution=(i===1?bfsCode:dfsCode)+'\n\n'+countCode.replace('    ada = 0','    grid = [row[:] for row in grid]\n    ada = 0');
  return {...base,map,helper:'',starter:"def ada_say(grid):\n    ...",solution,
   type:i===1?'BFS':i===2?'DFS':'Serbest çözüm',
   detail:'1 = '+base.terms[1]+', 0 = '+base.terms[0]+'. '+technique+' kullanarak dört yönde bağlı grupları say. Girdiyi koru.',
   prompt:'Fonksiyonu sıfırdan yaz',desc:'ada_say(grid) bir tam sayı döndürmeli. Hücreler karakterdir. Orijinal matrisin içeriği çağrı sonunda aynı kalmalı. Boş matrisi unutma.',
   hint:'Koordinatları ayrı bir kümede tutabilir veya matrisin her satırını kopyalayabilirsin. Sadece dış listeyi kopyalamak satırları korumaz. Her grubu yalnızca ilk hücresinde say.'};
 });
}
const keyFor=(code,i=rank)=>i?'seviye'+i+'-'+code:code;
const allLessons=ranks.map((_,i)=>loadLessons(i));
const allDrafts=allLessons.map((rows,i)=>rows.map((t,j)=>storage(keyFor('code'+j,i),t.starter)));
const allWins=allLessons.map((rows,i)=>rows.map((t,j)=>storage(keyFor('won'+j,i))==='1'));
let lessons=allLessons[rank],drafts=allDrafts[rank],wins=allWins[rank];
let task=0,previousGame=null,labEvent=null,activeFile=0,labGrid,caseList=[],checks=[],pythonWorker=null,workerURL='',busy=false,runNo=0,runTimer,traceIndex=-1,traceTimer,traceCase=0,errorLine=0,traceLine=0,record=[],issue=null;
// İlk görev mülakat aşamalarıyla açılır, Kolay'da önünde ısınma vardır. solo: aşamalar yerine görevin kısa hâli açık.
const TALK=warmups.length,stages=(k=rank)=>interview[k].length,talkFrom=k=>TALK+interview.slice(0,k).flat().length;
// Mülakat aşamaları her zorlukta ayrı satırlardır, kodları ve günlükleri de ayrı durur.
const allSteps=[...warmups,...interview.flatMap((rows,k)=>rows.map(s=>s.from?{...s,from:s.from.map(j=>talkFrom(k)+j)}:s))];
const tracks=[{name:'Isınma',from:0,rows:warmups},...interview.map((rows,k)=>({name:'Mülakat',from:talkFrom(k),rows,level:k}))];
const trackOf=i=>tracks.findLast(t=>i>=t.from),stepName=i=>trackOf(i).name+' '+(i-trackOf(i).from+1);
// Kayıtlar sıraya değil sabit numaraya bağlıdır. Araya aşama eklenince eski kodlar yerinde kalır.
const idOf=i=>allSteps[i].id;
const pathDrafts=allSteps.map((s,i)=>storage('yol-kod'+idOf(i),s.starter)),pathDone=allSteps.map((_,i)=>storage('yol-gecen'+idOf(i)));
// Geçilen adım boş sayfadan yeniden yazılabilir. Bu turun taslağı ve günlüğü ayrı tutulur, asıl kod değişmez.
let fresh=false;
const warmDone=()=>pathDone.slice(0,TALK).filter(Boolean).length,talkDone=(k=rank)=>pathDone.slice(talkFrom(k),talkFrom(k+1)).filter(Boolean).length;
const nextWarm=()=>Math.max(0,pathDone.slice(0,TALK).findIndex(x=>!x));
const nextTalk=(k=rank)=>{const i=pathDone.slice(talkFrom(k),talkFrom(k+1)).findIndex(x=>!x);return talkFrom(k)+(i<0?stages(k)-1:i)};
// Zorluk değişince mülakatta aynı konuda kalınır. Isınmadan çıkan, o seviyede kaldığı aşamaya gider.
const moveTalk=k=>{part=part<TALK?nextTalk(k):talkFrom(k)+interview[k].findIndex(s=>s.base===allSteps[part].base)};
// Birleştirme aşamaları, oyuncunun önceki aşamalarda geçen koduyla başlar.
const starterOf=i=>allSteps[i].from?[...allSteps[i].from.map(k=>(pathDone[k]||allSteps[k].solution).trim()),allSteps[i].tail].filter(Boolean).join('\n\n')+'\n':allSteps[i].starter;
const given=allSteps.map(s=>s.starter);
// Yeni başlayan ısınmayla açar. Eski altı adıma başlamış olan ısınmayı atlar.
const begun=[0,1,2,3,4,5].some(i=>storage('yol-gecen'+i)||storage('yol-kod'+i));
const talking=interview[rank].some((s,k)=>pathDone[talkFrom(rank)+k]||pathDrafts[talkFrom(rank)+k]!==s.starter);
let solo=false,part=rank||talking||begun||warmDone()===TALK?nextTalk():nextWarm(),pathGoal=makePathGoal();
function makePathGoal(){
 const s=allSteps[part];
 if(s.from&&pathDrafts[part]===given[part])pathDrafts[part]=given[part]=starterOf(part);
 const parts=s.uses.map(i=>'# '+stepName(i)+' · '+(pathDone[i]?'senin kodun':'örnek çözüm')+'\n'+(pathDone[i]||allSteps[i].solution).trim());
 return {...originalLessons[0],prompt:'Sarı satırları doldur',desc:'Önce örneği, sonra yorumları oku. Üç noktanın yerine kodunu yaz.',...s,starter:s.from?starterOf(part):s.starter,old:new Set(s.old||(s.tail?starterOf(part).slice(0,-s.tail.length-1).split('\n').filter(Boolean):[])),helper:[...parts,s.driver].filter(Boolean).join('\n\n'),...(fresh?{starter:freshStarter(part),title:'Şimdi sen yaz: '+s.label,detail:s.job,prompt:'Boş sayfadan yaz',desc:'def satırıyla başla. Hatırlamadığın yerde İpucu’na bak, önce soruyu görürsün.',done:'Bu kez her satırı sen yazdın. '+s.done}:{})};
}
const onPath=()=>task===0&&!solo,onTalk=()=>onPath()&&part>=TALK,lastTalk=()=>part===talkFrom(rank+1)-1;
const countsGroups=()=>!onPath()||!allSteps[part].cases;
const hasNext=()=>onPath()||task<lessons.length-1;
const nextLabel=()=>!onPath()||lastTalk()&&rank===2?'Sonraki görev':lastTalk()?ranks[rank+1]+' seviyeye geç':onTalk()?'Sonraki aşama':part<TALK-1?'Sonraki ısınma':'Mülakata geç';
const goForward=()=>!onPath()?initLesson(task+1):lastTalk()?rank<2?levelUp():initLesson(1):openPart(part===TALK-1?nextTalk():part+1);
function levelUp(){setRank(rank+1);openPart(nextTalk())}
function openPart(i,blank=false){solo=false;part=i;fresh=blank;initLesson(0)}
function openSolo(){solo=true;fresh=false;initLesson(0)}
const onFresh=()=>fresh&&onPath(),signature=i=>allSteps[i].signature||allSteps[i].solution.match(/^def (.+):$/m)[1];
const freshStarter=i=>'# '+signature(i)+'\n# Bu fonksiyonu def satırından başlayarak sen yaz.\n'+(allSteps[i].solution.match(/^from .+\n/)?.[0]||'')+'\n';
const freshDrafts=allSteps.map((_,i)=>storage('yol-bos'+idOf(i),freshStarter(i)));
const draft=()=>onFresh()?freshDrafts[part]:onPath()?pathDrafts[part]:drafts[task];
const pathKey=(i,blank=false)=>'gunluk-yol'+idOf(i)+(blank?'-bos':''),logKey=()=>onPath()?pathKey(part,fresh):'gunluk-'+keyFor('gorev'+task);
const getLog=(key=logKey())=>readLog(storage(key))||newLog();
const setLog=(log,key=logKey())=>storeLab(key,JSON.stringify(log));
// Günlükten önce yazılmış kodlar için yardım bilgisi uydurulmaz.
if(!storage('gunluk')){
 allSteps.forEach((s,i)=>{if(pathDone[i]||pathDrafts[i]!==s.starter)setLog({...newLog(true),last:pathDone[i]},pathKey(i))});
 allLessons.forEach((rows,k)=>rows.forEach((t,j)=>{if((k||j)&&(allWins[k][j]||allDrafts[k][j]!==t.starter))setLog(newLog(true),'gunluk-'+keyFor('gorev'+j,k))}));
 storeLab('gunluk','1');
}
function writeFresh(i){
 if(getLog(pathKey(i,true)).won){freshDrafts[i]=freshStarter(i);storeLab('yol-bos'+idOf(i),freshDrafts[i]);setLog(restart(getLog(pathKey(i,true))),pathKey(i,true))}
 openPart(i,true);editor.focus({preventScroll:true});editor.setSelectionRange(editor.value.length,editor.value.length);
}
function saveDraft(text){
 if(onFresh()){freshDrafts[part]=text;return storeLab('yol-bos'+idOf(part),text)}
 if(onPath()){pathDrafts[part]=text;return storeLab('yol-kod'+idOf(part),text)}
 drafts[task]=text;return storeLab(keyFor('code'+task),text);
}
function saveWin(){
 if(onPath()){
  pathDone[part]=draft();storeLab('yol-gecen'+idOf(part),draft());
  if(part<TALK||talkDone()<stages())return;
 }
 wins[task]=true;storeLab(keyFor('won'+task),'1');
}
function drawPath(){
 $('path').hidden=task>0;if(task)return;
 if(!onPath()){$('path').innerHTML='<button id="toTalk" title="Çözümü baştan sona yazmaya hazırlan">Mülakat aşamaları '+talkDone()+'/'+stages()+'</button>';bind('toTalk',()=>openPart(nextTalk()));return}
 const {from,rows}=trackOf(part),warm=part<TALK,all=warmDone()===TALK;
 $('path').innerHTML=(warm||rank?'':'<button id="toWarm" class="'+(all?'done':'')+'" title="Beş kısa Python alıştırması">Isınma'+(all?'':' '+warmDone()+'/'+TALK)+'</button>')
  +rows.map((s,k)=>{
   const i=from+k,again=getLog(pathKey(i,true)).won;
   return '<button class="'+(pathDone[i]?'done':'')+(again?' fresh':'')+'" id="part'+i+'" title="'+s.title+'" aria-label="'+stepName(i)+' · '+s.title+(pathDone[i]?' · Tamamlandı':'')+(again?' · Boş sayfadan yazıldı':'')+'" aria-pressed="'+(i===part)+'"><b>'+(k+1)+'</b>'+(i===part?'<span>'+s.label+'</span>':'')+'</button>';
  }).join('')+(warm?'<button id="toTalk" title="Çözümü baştan sona yazmaya hazırlan">Mülakat</button>':'<button id="toTask" title="tara hazır, yalnızca sayacı yaz">Kod görevi</button>');
 for(let i=from;i<from+rows.length;i++)bind('part'+i,()=>{if(i!==part||fresh||labGrid!==goal().map)openPart(i)});
 if($('toWarm'))bind('toWarm',()=>openPart(nextWarm()));
 if(warm)bind('toTalk',()=>openPart(nextTalk()));else bind('toTask',openSolo);
}
function showWhy(){
 const s=goal();
 modal('Neden gerekli?',(s.demo?'<p>Yan yana iki kara düşün: A ve B.</p><div class="pair demo">'+s.demo.map(([name,rows])=>'<div><h3>'+name+'</h3><ol>'+rows.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>').join('')+'</div>':'')+'<p class="callout">'+s.why+'</p>');
}
function showSizes(){
 const g=goal().map,rows=g.length,cols=g[0].length,list=n=>Array.from({length:n},(_,i)=>i).join(', ');
 haltTrace();modal('Satır, sütun ve range','<p>Harita, satırlardan oluşan bir listedir. Bu görevdeki harita:</p><div class="block">'+formatLine('grid = [')+'\n'+g.map((s,i)=>formatLine("    '"+s+"',   # satır "+i)).join('\n')+'\n]</div><ul class="sizes"><li><code>len(grid)</code> listede kaç satır olduğunu sayar: <b>'+rows+' satır</b>.</li><li><code>grid[0]</code> ilk satırın kendisidir: <b>\''+g[0]+'\'</b>.</li><li><code>len(grid[0])</code> o satırda kaç kare olduğunu sayar: <b>'+cols+' sütun</b>.</li><li><code>range('+rows+')</code> 0’dan başlar, '+rows+' sayısına gelmeden durur: <b>'+list(rows)+'</b>.</li><li><code>grid[r][c]</code> önce r satırını, sonra o satırdaki c karesini alır. <code>grid[0][1]</code> burada <b>\''+g[0][1]+'\'</b>.</li></ul><p class="callout">Satır için <code>len(grid)</code>, sütun için <code>len(grid[0])</code>.</p>');
}
const goal=()=>onPath()?pathGoal:lessons[task];
const codeView=()=>activeFile?goal().helper:draft();
const labCase=()=>caseList[traceCase];
function setBoard(g,theme=task){
 const wasMatrix=matrix&&grid.length>0&&grid[0]?.length>0;
 grid=g;data=generate(g,task===2,false);step=0;labEvent=data.events[0];data.theme=theme;data.terms=goal().terms;
 world?.build(data,g);world?.reset();
 view(wasMatrix||!grid.length||!grid[0]?.length);displaySnapshot();
}
function displaySnapshot(){
 const e=labEvent;
 $('islands').textContent=traceIndex===-1?'?':e.count;
 $('visited').textContent=e.seen.length;
 $('total').textContent='/ '+data.total;
 world?.setEvent(e,traceIndex<1);drawMatrix();
}
function toggleLab(on){
 if(on===lab)return;
 if(document.body.classList.contains('full'))full();
 stop();dial.close();
 if(on){
  if(pilot)exitPilot();
  previousGame={data,grid,step,feedback,quiz,matrix};lab=true;
  document.body.classList.add('studying');$('studio').hidden=false;
  $('labToggle').innerHTML=icon('return')+'<span>Keşfe dön</span>';
  $('labToggle').title='Keşfe dön';$('labToggle').setAttribute('aria-label','Keşfe dön');
  $('expand').style.display='none';
  $('maps').setAttribute('aria-label','Kod görevi seç');
  initLesson(task,task===0&&level<0&&grid[0]?.length?grid:null);
 }else{
  cancelRun();haltTrace();setTraceUi(false);
  lab=false;document.body.classList.remove('studying');$('studio').hidden=true;$('labBar').hidden=true;
  $('labToggle').innerHTML=icon('code')+'<span>Kod yaz</span>';
  $('labToggle').title='Kod yaz';$('labToggle').setAttribute('aria-label','Kod yaz');
  $('expand').style.display='';
  $('maps').setAttribute('aria-label','Bölüm seç');
  ({grid,data,step,feedback,quiz,matrix}=previousGame);
  $('level').textContent=level<0?'✦':String(level+1).padStart(2,'0');
  $('levelname').textContent=level<0?customName:levels[level].name;
  $('unitTitle').textContent='Ada';$('visitTitle').textContent='Ziyaret';
  world?.build(data,grid);world?.reset();view(matrix);fillCode();render(true);
 }
 resize();
}
function initLesson(i,custom=null){
 dial.close();cancelRun();haltTrace();
 if(i!==task)solo=false;
 task=i;checks=[];issue=null;traceIndex=-1;traceLine=errorLine=0;traceCase=0;traceError=-1;setTraceUi(false);
 if(onPath())pathGoal=makePathGoal();
 const t=goal();if(custom===t.map)custom=null;labGrid=custom||t.map;
 caseList=!countsGroups()?[[custom?'Çizdiğin harita':t.mapName,labGrid],...t.cases].map(([name,map])=>({name,grid:map,expected:t.expect(map)})):[[custom?'Çizdiğin harita':t.name,labGrid],...examples,...extraTests.slice(0,4*rank)].map(([name,map])=>({name,grid:map,expected:generate(map).count}));
 $('level').textContent='0'+(i+1);
 $('levelname').textContent=custom?'Özel harita':t.name;
 $('unitTitle').textContent=t.unit;$('visitTitle').textContent='İşaretli';
 $('labBar').hidden=false;$('givenFile').hidden=!t.helper;
 setBoard(labGrid);instruction();file(0);initialResult();
 // Taşınacak ilk satır baştan seçili gelsin.
 if(shuffling())editor.setSelectionRange(...Array(2).fill(draft().split('\n').slice(0,3).join('\n').length+1)),showNote();
 // Soluk satırların altındaki ilk boşluk açılışta görünsün.
 if(onPath()&&pathGoal.old.size)toLine(draft().split('\n').findIndex(x=>x.split('#')[0].includes('...'))+1);
 $('saveLabel').textContent='Python 3 · Çevrimdışı';
}
function instruction(){
 delete $('deck').dataset.verdict;
 $('tracebar').hidden=true;$('missions').hidden=false;
 $('compactLine')?.remove();$('answers').replaceChildren();
 $('topic').textContent=(onPath()?stepName(part)+' / '+trackOf(part).rows.length:'Kod görevi '+(task+1)+' / 4')+' · '+goal().type;drawPath();
 $('heading').textContent=goal().title;$('desc').innerHTML=goal().detail;
 $('missions').innerHTML=lessons.map((t,i)=>'<button class="lesson '+(wins[i]?'won':'')+'" id="lesson'+i+'" aria-pressed="'+(i===task)+'"><small>'+(wins[i]?icon('ok'):i+1)+'</small>'+t.short+'</button>').join('')+'<div class="grow"></div><button id="real" title="Gerçek hayat örnekleri" aria-label="Gerçek hayat örnekleri">'+icon('globe')+'Gerçek hayat</button><button id="codeJump" aria-label="Editöre git">'+icon('code')+' Yaz</button>';
 lessons.forEach((t,i)=>bind('lesson'+i,()=>{if(task!==i||labGrid!==goal().map)initLesson(i)}));bind('real',realCases);
 if(onPath()){$('desc').insertAdjacentHTML('beforeend',' <button id="whyStep">Neden gerekli?</button>');bind('whyStep',showWhy);if(part>2&&part<=TALK){$('desc').insertAdjacentHTML('beforeend',' <button id="sizes">len ve range nedir?</button>');bind('sizes',showSizes)}}
 bind('codeJump',()=>{$('studio').scrollIntoView({behavior:reduce?'instant':'smooth'});editor.focus({preventScroll:true})});
}
function realCases(){
 haltTrace();modal('Gerçek hayatta nerede kullanılır?',`<p>Bir haritada <b>kaç ayrı grup var?</b> Önce 1’in ne olduğunu belirle, sonra hangi hücrelerin komşu olduğuna karar ver. Burada dört yönü kullanıyoruz.</p>`+lessons.map((t,i)=>`<div class="cases"><h3>${t.name} <span class="caseLabel">1 = ${t.terms[1]} · 0 = ${t.terms[0]}</span></h3><p>${t.why}</p><button id="to${i}">${i===task?'Göreve dön':'Bu görevi aç'} ${icon('next')}</button></div>`).join('')+'<p class="callout">Bu problemin adı <b>bağlı bileşenleri sayma</b>. Çaprazları da komşu kabul edersen aynı haritada daha az grup bulabilirsin.</p>');
 lessons.forEach((t,i)=>bind('to'+i,()=>i===task?dial.close():initLesson(i)));
}
function labHelp(){
 haltTrace();modal('Kod atölyesi',`<p>Python’a yeni başlıyorsan <b>Isınma</b> ile beş kısa fonksiyon yaz: kare okuma, satır ve sütun sayma, döngü kurma. Dilersen <b>Mülakat</b> düğmesiyle atla.</p><p><b>Mülakat</b> ana yoldur. Aynı soruyu her seviyede daha az yardımla yazarsın. Kolay’da dokuz küçük aşamada boşluk doldurursun, önceki aşamadan gelen satırlar soluk görünür. Ardından dört <b>köprü</b> aşaması gelir: karışan satırları sırala, üç hatayı bul, yalnızca yorumlardan yaz ve aynı işi özyinelemeyle yap. Orta’da yalnızca plan, Zor’da yalnızca soru vardır. Geçtiğin her aşamada <b>Mülakatçı soruyor</b> düğmesi açılır.</p><p>Üstteki numaralarla aşamalar arasında gez. <b>Kod görevi</b>, tarama fonksiyonu hazırken yalnızca sayacı yazdığın kısa sürümdür. Geçtiğin ısınmayı <b>Şimdi sen yaz</b> ile boş sayfadan yazabilirsin. <b>Yolculuğum</b> denemelerini, düzelttiğin hataları ve kodunun nasıl değiştiğini gösterir. <b>İpucu</b> önce bir soru sorar, sonra gereken parçayı, en son kodu verir. Sarı alana tıklayarak üç noktayı seçebilir, Tab ile girinti ekleyebilir, Alt ile ↑ ve ↓ tuşlarıyla satır taşıyabilirsin.</p>
 <h3>Zorluk seviyesi</h3><p>Üst menüdeki seviye düğmesiyle zorluğu değiştirebilirsin. Kolay seviyede sarı satırları tamamla. Orta seviyede döngüleri yaz. Zor seviyede baştan çöz ve fonksiyon bittiğinde girdinin değişmediğinden emin ol. Her seviyede ayrı bir kod taslağın var.</p>
 <h3>Satır satır ilerle</h3><p><b>Adım adım</b> ile Python’u çalıştır ve kendi kodunun ilk çalışan satırında dur. → ve ← tuşlarıyla kayıtta ilerle ya da geri git. Her tıklama haritadaki bir olaya gider: bak, karar ver, işaretle, sıraya ekle, git. Aradaki satırları da görmek için <b>Satır satır göster</b> düğmesini kullan. Değişime git, konumun, işaretin veya sayacın değiştiği bir sonraki adıma atlar. Kendi satırıma git ile hazır yardımcıyı atla. Düzenle ile koduna dön. Bir grubu iki kere sayarsan ve sayaç izlenebiliyorsa sonuçta Çift sayımı bul düğmesi açılır.</p>
 <h3>Kodunu çalıştır</h3><p><b>Çalıştır</b> ile Piko, kodunun gezdiği karelerde ilerler. Kod bir komşuya bakınca Piko’dan o kareye bir ışık uzanır. Balon, bakılan karenin üstünde deniz, kara, işaret, sınır ve hatayı gösterir. Harita kenarındaki <b>r = 1</b> gibi etiketler Piko’nun hangi değişkenlere göre durduğunu söyler. Alttaki cümle de neden hareket ettiğini anlatır. Hazır fonksiyon ilk adada satır satır, sonrakilerde hızlı oynar. 1× düğmesiyle hızı değiştir, <b>Duraklat</b> ile dur. </p><p>Çalıştır veya Ctrl/⌘ + Enter ile Python kodunu test et. İlk test ekrandaki harita, diğerleri boş matris, çapraz temas ve benzeri sınır durumları. Her test yeni bir listeyle başlar. <b>hazir.py</b> görevde sana verilen yardımcı koddur.</p>
 <h3>Hatayı bul</h3><p>Test sonuçlarına tıklayıp ilgili haritayı incele. <b>Kodumu izle</b> ile çalıştırdığın satırlar arasında gez. Adım düğmesi tek tek ilerletir.</p>
 <p class="callout">Python 3.12 bu dosyanın içinde çalışır. Kısa denemeler için süre sınırı var. Değişkenlerine istediğin adı verebilirsin. Piko sayacı return satırından, konumu grid[r][c] gibi kullanımlardan tanır. Tanıyamazsa test sonucu yine hesaplanır.</p>
 <button class="primary" id="showReal">Gerçek hayat örneklerini gör</button>`);bind('showReal',realCases);
}
function formatLine(line){
 let out='',end=0;
 for(const match of line.matchAll(/#[^\n]*|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\.\.\.|\b\w+\b|\+=|==|<=|!=|[-+<>=:]/g)){
  const a=match[0];out+=esc(line.slice(end,match.index));end=match.index+a.length;
  const c=a.startsWith('#')?'comment':a==='...'?'gap':a[0]==="'"||a[0]==='"'?'str':/^(from|import|def|if|for|in|while|return|not|and|or|continue|else|elif|pass|is|break|True|False|None)$/.test(a)?'kw':/^(len|range|deque|pop|popleft|append|ada_say|tara|set|print|list|int|add)$/.test(a)?'fn':/^\d+$/.test(a)?'num':/^[+<>:!=-]/.test(a)?'op':'';
  out+=c?'<span class="'+c+'">'+esc(a)+'</span>':esc(a);
 }
 return out+esc(line.slice(end));
}
function syncScroll(){under.scrollTop=editor.scrollTop;under.scrollLeft=editor.scrollLeft;gutter.scrollTop=editor.scrollTop}
function paint(){
 const rows=editor.value.split('\n'),meta=rows.map((s,i)=>i+1===traceLine?'live':!activeFile&&i+1===errorLine?'error':s.split('#')[0].includes('...')?'todo':'');
 gutter.innerHTML=rows.map((s,i)=>'<div class="'+meta[i]+'">'+(i+1)+'</div>').join('');
 // Önceki aşamadan gelen satırlar soluk durur, göz yeni satırlara gitsin.
 const old=!activeFile&&traceIndex<0&&onPath()&&!fresh&&goal().old;
 under.innerHTML=rows.map((s,i)=>'<div class="'+(meta[i]||(old&&old.has(s)?'old':''))+'">'+(formatLine(s)||' ')+'</div>').join('');
 $('fillNext').hidden=!!activeFile||!rows.some(x=>x.split('#')[0].includes('...'))||traceIndex>=0;
 $('rowUp').hidden=$('rowDown').hidden=!shuffling();
 showNote();syncScroll();
}
function file(idx,auto=false){
 activeFile=idx;
 const src=codeView();if(editor.value!==src){editor.value=src;editor.scrollTop=editor.scrollLeft=0}
 editor.readOnly=!!idx||traceIndex>=0||busy;
 $('myFile').setAttribute('aria-pressed',!idx);$('givenFile').setAttribute('aria-pressed',!!idx);
 $('saveLabel').textContent=traceIndex>=0?'Kayıt izleniyor':idx?'Hazır yardımcı · Salt okunur':'Python 3 · Çevrimdışı';
 paint();
 if(!auto&&traceIndex<0)toLine(idx?0:errorLine);
}
// Satır taşıma: köprüdeki sıralama aşamasında düğmelerle, her yerde Alt + ok tuşlarıyla.
const shuffling=()=>onPath()&&!!goal().shuffle&&!activeFile&&traceIndex<0;
const caretRow=()=>editor.value.slice(0,editor.selectionStart).split('\n').length-1;
function moveRow(by){
 if(editor.readOnly)return;
 const rows=editor.value.split('\n'),at=caretRow(),to=at+by,fixed=onPath()&&goal().shuffle?goal().old:new Set();
 if(to<0||to>=rows.length||fixed.has(rows[at])||fixed.has(rows[to])||fixed.size&&!(rows[at]&&rows[to]))return;
 const top=Math.min(at,to),start=rows.slice(0,top).reduce((n,s)=>n+s.length+1,0),pair=rows[top+1]+'\n'+rows[top];
 const col=editor.selectionStart-rows.slice(0,at).reduce((n,s)=>n+s.length+1,0);
 editor.setRangeText(pair,start,start+pair.length);
 const caret=(by<0?start:start+rows[top+1].length+1)+col;editor.setSelectionRange(caret,caret);
 editor.oninput();toLine(to+1);
}
function toLine(line){
 if(line>0){
  const lh=parseFloat(getComputedStyle(editor).lineHeight),top=lh*(line-1)+parseFloat(getComputedStyle(editor).paddingTop);
  if(top<editor.scrollTop||top+lh>editor.scrollTop+editor.clientHeight)editor.scrollTop=Math.max(0,top-editor.clientHeight*.46);
  syncScroll();
 }
}
new ResizeObserver(()=>{if(traceIndex>=0)toLine(traceLine)}).observe(editor);
function nextBlank(){
 if(activeFile)file(0);
 const text=editor.value,spots=[];let off=0;
 for(const row of text.split('\n')){
  const index=row.split('#')[0].indexOf('...');
  if(index>=0)spots.push(off+index);off+=row.length+1;
 }
 const start=spots.find(i=>i>=editor.selectionEnd)??spots[0];
 editor.focus();
 if(start!==undefined){editor.setSelectionRange(start,start+3);toLine(text.slice(0,start).split('\n').length)}
}
editor.onclick=()=>{
 if(editor.readOnly||editor.selectionStart!==editor.selectionEnd)return;
 const i=editor.selectionStart;
 for(let j=Math.max(i-3,0);j<=i;j++)if(editor.value.slice(j,j+3)==='...'){editor.setSelectionRange(j,j+3);return}
};
editor.oninput=()=>{
 if(activeFile||editor.readOnly)return;
 const saved=saveDraft(editor.value);
 if(traceCase||traceIndex>=0)closeTrace();
 if(checks.length||issue){labEvent=data.events[0];displaySnapshot();instruction()}
 checks=[];issue=null;errorLine=traceLine=0;initialResult();paint();
 $('saveLabel').textContent=saved?'Bu tarayıcıya kaydedildi':'Bu oturumda saklanıyor';
};
const mapSize=g=>({rows:g.length,cols:g[0]?.length||0});
let measured='';
function showNote(){
 const lines=editor.value.split('\n'),at=editor.value.slice(0,editor.selectionStart).split('\n').length-1;
 const blank=activeFile?-1:lines.findIndex(s=>s.split('#')[0].includes('...'));
 const moving=shuffling();under.childNodes.forEach((row,k)=>row.classList.toggle('here',moving&&k===at));
 const i=document.activeElement===editor||blank<0?at:blank,note=lineNote(lines[i]||'',mapSize(labGrid),lineAbove(lines,i));
 const ruler=traceIndex>=0?'':onPath()&&part===TALK&&document.activeElement!==editor?'rc':measures(lines[i]||'');
 if(ruler!==measured){measured=ruler;world?.setMeasure(ruler);drawMatrix()}
 $('lineNote').hidden=traceIndex>=0;
 $('lineNote').innerHTML=note?'<b>Satır '+(i+1)+'</b> '+esc(note):'Bir satıra tıkla, ne işe yaradığını burada gör.';
}
document.addEventListener('selectionchange',()=>{if(lab&&document.activeElement===editor)showNote()});
editor.onfocus=editor.onblur=()=>{if(lab)showNote()};
editor.onscroll=syncScroll;
editor.onkeydown=e=>{
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();moveRow(e.key==='ArrowUp'?-1:1);return}
 if(editor.readOnly||e.ctrlKey||e.metaKey||e.altKey)return;
 const s=editor.selectionStart,end=editor.selectionEnd,v=editor.value;
 const insert=t=>{if(!document.execCommand('insertText',false,t)){editor.setRangeText(t,editor.selectionStart,editor.selectionEnd,'end');editor.oninput()}};
 if(e.key==='Tab'){
  e.preventDefault();
  if(e.shiftKey||v.slice(s,end).includes('\n')){
   const start=v.lastIndexOf('\n',s-1)+1;let tail=v.indexOf('\n',Math.max(s,end-1));if(tail<0)tail=v.length;
   const val=v.slice(start,tail).split('\n').map(l=>e.shiftKey?l.replace(/^ {1,4}/,''):'    '+l).join('\n');
   editor.setSelectionRange(start,tail);insert(val);
   if(s===end)editor.setSelectionRange(Math.max(start,s+val.length-(tail-start)),Math.max(start,s+val.length-(tail-start)));
   else editor.setSelectionRange(start,start+val.length);
  }else insert('    ');
 }else if(e.key==='Enter'){
  e.preventDefault();const row=v.slice(v.lastIndexOf('\n',s-1)+1,s);
  insert('\n'+row.match(/^\s*/)[0]+(row.split('#')[0].trimEnd().endsWith(':')?'    ':''));
 }else if(e.key==='Backspace'&&s===end&&v.slice(v.lastIndexOf('\n',s-1)+1,s).match(/^ +$/)&&s>=4&&v.slice(s-4,s)==='    '){
  e.preventDefault();editor.setSelectionRange(s-4,s);document.execCommand('delete');
 }
};
function starterReset(){
 haltTrace();modal('Başlangıç koduna dönülsün mü?','<p>Burada yazdığın kod silinecek. Diğer adım ve görevlerdeki kodların korunur.</p><div class="choices"><button id="keep">Vazgeç</button><button id="startOver">Başlangıca dön</button></div>');
 bind('keep',()=>dial.close());bind('startOver',()=>{saveDraft(goal().starter);setLog(restart(getLog()));initLesson(task,labGrid);nextBlank()});
}
// İpucu üç basamaktır: soru, gereken parça, kod. Görülen en yüksek basamak günlüğe yazılır.
let clueStep=0,clueFor='';
function offerClue(){
 const steps=goal().hints;if(!steps){setLog(addHelp(getLog(),2));offerHelp();return}
 haltTrace();if(clueFor!==logKey()){clueFor=logKey();clueStep=0}
 const names=['Önce düşün','Gereken parça','Kod'],rows=[...steps,goal().hint];
 const draw=()=>{
  setLog(addHelp(getLog(),clueStep+1));
  modal('Piko’dan ipucu','<ol class="clues">'+rows.slice(0,clueStep+1).map((x,i)=>'<li><b>'+names[i]+'</b><p>'+esc(x)+'</p></li>').join('')+'</ol>'+(clueStep<2?'<div class="choices"><button id="clueTry">Şimdi deneyeyim</button><button id="clueMore">'+(clueStep?'Kodu göster':'Bir ipucu daha')+'</button></div>':'<p class="callout">'+goal().why+'</p>'));
  if(clueStep<2){bind('clueTry',()=>{dial.close();editor.focus({preventScroll:true})});bind('clueMore',()=>{clueStep++;draw()})}
 };
 draw();
}
function offerHelp(solution=false){
 haltTrace();const t=goal();if(solution)setLog(addHelp(getLog(),3));
 modal(solution?'Örnek çözüm':'Piko’dan ipucu',solution?'<p>'+t.name+' için örnek kod. Kendi taslağın değişmez.</p><div class="block sample">'+t.solution.split('\n').map(formatLine).join('\n')+'</div><p>'+t.hint+'</p>':'<p>'+t.hint+'</p><p class="callout">'+t.why+'</p>');
}
function terminal(tab){
 $('stdout').hidden=!tab;$('results').hidden=tab;$('checks').setAttribute('aria-pressed',!tab);$('print').setAttribute('aria-pressed',tab);
}
const canFresh=()=>onPath()&&!onTalk()&&!fresh&&!!pathDone[part];
const freshOffer=()=>canFresh()?'<button id="fromBlank">'+icon('pen')+'Şimdi sen yaz</button>':onFresh()?'<button id="toFirst">Önceki koduma dön</button>':onTalk()&&goal().asks&&pathDone[part]?'<button id="askMe">Mülakatçı soruyor'+(storage('yol-soru'+idOf(part))?' ✓':'')+'</button>':'';
function bindFresh(){
 if($('fromBlank'))bind('fromBlank',()=>writeFresh(part));
 if($('toFirst'))bind('toFirst',()=>openPart(part));
 if($('askMe'))bind('askMe',()=>askMe());
}
// Geçilen aşamanın kodu üzerine sorular. Seçenekler, önce sesli cevap verilsin diye sonradan açılır.
function askMe(k=0){
 haltTrace();const {asks}=goal(),a=asks[k],rows=[...a.wrong];rows.splice((part+k)%3,0,a.right);
 modal('Mülakatçı soruyor','<p>Soru '+(k+1)+' / '+asks.length+'</p><h3>'+esc(a.q)+'</h3><div id="reply"><p>Önce cevabını sesli söyle, sonra seçeneklere bak.</p><div class="choices"><button id="showReplies">Cevabımı söyledim</button></div></div>');
 bind('showReplies',()=>{
  $('reply').innerHTML='<div class="choices replies">'+rows.map((x,i)=>'<button id="reply'+i+'">'+esc(x)+'</button>').join('')+'</div><div id="replyWhy" role="status"></div>';
  rows.forEach((x,i)=>bind('reply'+i,()=>{
   const ok=x===a.right,last=k===asks.length-1;$('reply'+i).classList.add(ok?'right':'wrong');
   if(!ok){$('replyWhy').innerHTML='<p>Bu değil. Kodunu bir haritada düşün ve bir daha dene.</p>';return}
   rows.forEach((_,j)=>$('reply'+j).disabled=true);if(last)storeLab('yol-soru'+idOf(part),'1');
   $('replyWhy').innerHTML='<p class="callout"><b>Doğru.</b> '+esc(a.why)+'</p><div class="choices"><button id="askNext">'+(last?'Bitti':'Sonraki soru')+'</button></div>';
   bind('askNext',()=>{if(!last){askMe(k+1);return}dial.close();if($('askMe'))$('askMe').textContent='Mülakatçı soruyor ✓'});
  }));
 });
}
function initialResult(){
 terminal(false);$('checkCount').textContent='– / '+caseList.length;
 $('results').innerHTML='<strong>'+goal().prompt+'</strong><p>'+goal().desc+'</p>'+freshOffer();bindFresh();
 $('stdout').textContent='print() ile yazdırdığın değerleri burada görürsün.';
}
function stopWorker(){
 clearTimeout(runTimer);pythonWorker?.terminate();pythonWorker=null;
}
function cancelRun(){
 if(busy){runNo++;stopWorker();setBusy(false)}
}
function setBusy(on){
 busy=on;editor.readOnly=busy||!!activeFile||traceIndex>=0;
 $('execute').classList.toggle('busy',busy);$('execute').innerHTML=busy?'Durdur':icon('play')+'Çalıştır<kbd>'+(navigator.platform.includes('Mac')?'⌘':'Ctrl')+' ↵</kbd>';
 $('revert').disabled=on;$('debug').disabled=on;
}
async function startPython(){
 if(workerURL)return workerURL;
 const text=atob($('pythonBits').textContent.trim()),bytes=new Uint8Array(text.length);
 for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
 const blob=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
 workerURL=URL.createObjectURL(new Blob([blob],{type:'text/javascript'}));return workerURL;
}
const blanks=()=>draft().split('\n').map((s,k)=>[s,k+1]).filter(([s])=>s.split('#')[0].includes('...'));
// Eksik kod Python'a gitmeden söylenir. Boşluğu bilerek bırakan yine de çalıştırabilir.
function warnMissing(intent,selected){
 const empty=blanks(),name=onPath()&&signature(part).match(/^\w+/)[0],noDef=name&&!new RegExp('^\\s*def\\s+'+name+'\\b','m').test(draft());
 if(!empty.length&&!noDef)return false;
 const rows=draft().split('\n'),title=noDef?name+' henüz yok':'Satır '+empty.map(([,k])=>k).join(', ')+' hâlâ boş';
 const note=empty.length?lineNote(empty[0][0],mapSize(labGrid),lineAbove(rows,empty[0][1]-1)):'';
 const body=noDef?'Fonksiyonu <code>def '+esc(signature(part))+':</code> satırıyla başlat.':(note?esc(note)+' ':'')+'Üç noktanın yerine kodunu yaz.';
 file(0);terminal(false);
 $('results').innerHTML='<strong class="bad">'+title+'</strong><p>'+body+'</p>'+(noDef?'':'<button id="fillIt">Boşluğa git</button><button id="runAnyway">Böyle çalıştır</button>');
 $('heading').textContent=title;$('desc').innerHTML=body;$('deck').dataset.verdict='wrong';$('console').scrollTop=0;
 if(noDef){editor.focus({preventScroll:true});return true}
 const go=()=>{editor.setSelectionRange(0,0);nextBlank()};
 bind('fillIt',go);bind('runAnyway',()=>execute(intent,selected,true));go();
 return true;
}
// Özyineleme aşamasında en az bir fonksiyon kendini çağırmalı. Yardımcı bir fonksiyon da olabilir.
function callsItself(code){
 const rows=code.split('\n').map(s=>s.split('#')[0]);
 return rows.some((row,i)=>{
  const [,pad,name]=row.match(/^(\s*)def\s+(\w+)/)||[];if(!name)return false;
  const end=rows.findIndex((s,k)=>k>i&&s.trim()&&s.match(/^\s*/)[0].length<=pad.length);
  return rows.slice(i+1,end<0?undefined:end).some(s=>new RegExp('\\b'+name+'\\s*\\(').test(s));
 });
}
function warnNoCall(){
 if(!onPath()||!goal().recursive||callsItself(draft()))return false;
 const title='tara kendini çağırmıyor',body='Bu aşamada kuyruk veya yığın kullanma. Kareyi işaretledikten sonra dört komşu için yine <code>tara(...)</code> çağır.';
 file(0);terminal(false);
 $('results').innerHTML='<strong class="bad">'+title+'</strong><p>'+body+'</p>';
 $('heading').textContent=title;$('desc').innerHTML=body;$('deck').dataset.verdict='wrong';$('console').scrollTop=0;
 return true;
}
async function execute(intent="all",selected=0,anyway=false){
 if(!busy&&!anyway&&!(intent==='manual'&&checks[0]?.steps.length)){if(traceIndex>=0)closeTrace();if(warnMissing(intent,selected)||warnNoCall())return}
 if(busy){cancelRun();initialResult();$('results').innerHTML='<strong>Çalışma durduruldu.</strong>';return}
 if(traceIndex>=0)closeTrace();
 if(intent==='manual'&&checks[0]?.steps.length){openTrace(0,'manual');return}
 const id=++runNo;
 const indices=caseList.map((_,i)=>i);
 if(selected>0)indices.unshift(...indices.splice(selected,1));
 original=false;labEvent=data.events[0];displaySnapshot();instruction();
 checks=[];issue=null;errorLine=traceLine=0;
 file(0);setBusy(true);terminal(false);$('checkCount').textContent='…';
 $('results').innerHTML='<strong>Python başlatılıyor…</strong><p>Kod bu cihazda çalışıyor.</p>';
 $('stdout').textContent='';
 const failRun=(msg)=>{if(runNo!==id)return;stopWorker();setBusy(false);$('checkCount').textContent='–';$('results').innerHTML='<strong class="bad">Çalışma durdu</strong><p>'+esc(msg)+'</p>'};
 try{
  const url=await startPython();if(id!==runNo)return;
  stopWorker();pythonWorker=new Worker(url);
  runTimer=setTimeout(()=>failRun('Python başlatılamadı. Dosyayı güncel bir tarayıcıda tekrar aç.'),25000);
  pythonWorker.onerror=e=>failRun(e.message||'Python ortamı açılamadı.');
  pythonWorker.onmessage=e=>{
   if(id!==runNo)return;
   const {kind,data:res,message,version}=e.data;
   if(kind==='ready'){
    $('runtime').textContent='Python '+version;
    $('results').innerHTML='<strong>Testler çalışıyor…</strong>';
    clearTimeout(runTimer);runTimer=setTimeout(()=>failRun('Süre doldu. while döngüsü her adımda bir hücre çıkarıyor mu? Ziyaretleri kontrol et.'),6500);
    pythonWorker.postMessage({code:draft(),helper:goal().helper,task,protect:onPath()?!!goal().protect:rank===2,cases:indices.map(i=>caseList[i])});return;
   }
   if(kind==='error'){failRun(message);return}
   if(kind!=='result')return;
   stopWorker();setBusy(false);checks=[];issue=res.syntax;
   (res.checks||[]).forEach((t,j)=>checks[indices[j]]=t);
   const target=intent==='all'?0:selected,won=intent==='all'&&!issue&&allPassed();
   if(!issue&&checks[target]?.steps.length){
    showResult(true,false);openTrace(target,intent==='manual'?'manual':'live');partyAtEnd=won&&traceMode;
   }else showResult(true,intent==='all');
  };
 }catch(e){failRun('Bu tarayıcı çevrimdışı Python ortamını açamadı. '+e.message)}
}
function explainError(err,i=0){
 if(onPath()&&goal().syntax&&/^(Syntax|Indentation|Tab)Error$/.test(err.name))return goal().syntax;
 const empty=blanks();
 return (empty.length&&err.name!=='SyntaxError'?'Satır '+empty.map(([,k])=>k).join(', ')+' hâlâ boş, hata bundan olabilir. ':'')+errorText(err,i);
}
function errorText(err,i){
 const c=caseList[Math.max(0,i)],code=err.where==='hazir.py'?goal().helper:draft();
 const at=checks[i]?.steps?.findLast(s=>s[12]&&s[1]===err.line);
 return esc(explain(err,{src:code.split('\n')[err.line-1]||'',locals:at?.[7],rows:c.grid.length,cols:c.grid[0]?.length||0,code})||String(err.msg));
}
const rawError=err=>'<p class="raw">Python’un mesajı: '+esc(err.name+': '+String(err.msg))+'</p>';
function diagnosis(i){
 const t=checks[i],a=caseList[i];if(!t)return '';
 if(t.error)return explainError(t.error,i);
 if(t.ok)return 'Beklenen '+a.expected+' · Kodun '+esc(t.result)+' döndürdü.';
 const empty=blanks();
 if(empty.length)return 'Satır '+empty.map(([,k])=>k).join(', ')+' hâlâ boş. '+esc(lineNote(empty[0][0],mapSize(labGrid),lineAbove(draft().split('\n'),empty[0][1]-1)));
 if(t.result==='None')return 'Fonksiyon bir sonuç döndürmedi. return satırını kontrol et.';
 if(onPath()&&!countsGroups()&&t.result!==String(a.expected))return Number(t.result)>a.expected?goal().more:goal().less;
 if(t.result==='0'&&a.expected>0)return 'Sonuç 0 oldu. Her yeni grup için sayacı bir kez artır ve son değerini döndür.';
 if(Number(t.result)>a.expected)return 'Fazladan grup saydın. Bağlı hücrelerin hepsini aynı aramada işaretledin mi?';
 if(a.name==='Çapraz temas')return 'Köşeden temas eden hücreleri ayır. Yalnızca dört yön geçerli.';
 if(t.result===String(a.expected))return 'Sonucun sayısal değeri doğru. Python int türünde bir sayı döndür.';
 return 'Eksik bir grup olabilir. Taramanın her satırı ve sütunu gezdiğini kontrol et.';
}
function showResult(award=true,celebration=true){
 const ok=checks.filter(t=>t.ok).length,idx=checks.findIndex(t=>t&&!t.ok);
 const pass=ok===caseList.length,bad=issue||checks[idx]?.error;
 $('checkCount').textContent=ok+' / '+caseList.length;
 $('stdout').textContent=checks.filter(t=>t.out).length?checks.map((t,i)=>t.out?caseList[i].name+'\n'+t.out:'').filter(Boolean).join('\n'):'print() çıktısı yok.';
 const replay=checks[0]?.steps.length;
 let title,body,raw='';
 if(pass){
  title='Tüm testler geçti!';body=onPath()?goal().done:'Haritada '+checks[0].result+' ayrı grup buldun. Kodunu adım adım izleyebilirsin.';
  if(award){saveWin();if(celebration)celebrate(true)}instruction();
 }else if(bad){
  title=(bad.line?'Satır '+bad.line+' · ':'')+esc(bad.name);
  body=(idx>=0?esc(caseList[idx].name)+' · ':'')+explainError(bad,idx);raw=rawError(bad);
  errorLine=bad.where==='hazir.py'?0:(bad.line||0);file(0);
 }else{
  const c=caseList[idx];title=esc(c.name)+' · Beklenen '+c.expected+', dönen '+esc(checks[idx].result);
  body=diagnosis(idx);
 }
 if(!pass&&!bad&&task===0&&solo&&rank<2){
  if(!/^[^#\n]*\.\.\./m.test(draft())&&checks[3]?.ok&&!checks[7]?.ok)body='Sayaç artıyor ama aynı adayı birden çok kez sayıyorsun. Sayaçtan sonra tara(grid, r, c) çağrılıyor mu?';
 }
 if(award){
  const at=errorLine||0,plain=document.createElement('p');plain.innerHTML=body;
  setLog(addRun(getLog(),{code:draft(),pass,title:bad?bad.name:title.replace(/&[^;]+;/g,'’'),body:plain.textContent,line:at?draft().split('\n')[at-1].trim():''}));
  if(pass)drawPath();
 }
 terminal(false);
 $('results').innerHTML='<strong class="'+(pass?'good':'bad')+'">'+title+'</strong><p>'+body+'</p>'+raw+(errorLine?'<button id="fixLine">Satıra git</button>':'')+(idx>=0?'<button id="analyze">Hatayı incele</button>':'')+(replay?'<button id="replay">'+icon('play')+'Kodumu izle</button>':'')+(pass?freshOffer():'')+(pass&&hasNext()?'<button id="nextLesson">'+nextLabel()+' '+icon('next')+'</button>':'');
 if($('fixLine'))bind('fixLine',()=>{file(0);const e=editor.value.split('\n'),off=e.slice(0,errorLine-1).join('\n').length+(errorLine>1?1:0);editor.focus();editor.setSelectionRange(off,off+(e[errorLine-1]||'').length);toLine(errorLine)});
 if($('analyze'))bind('analyze',()=>openCase(idx));
 if($('replay'))bind('replay',()=>openTrace(idx>=0&&checks[idx]?.steps.length?idx:0));
 if($('nextLesson'))bind('nextLesson',goForward);
 bindFresh();
 renderEndState();
 if(bad&&!checks[idx]?.steps?.length){
  labEvent={...data.events[0],say:{kind:'bad',text:bad.name+(bad.line?' · Satır '+bad.line:'')}};displaySnapshot();
 }
 $('deck').dataset.verdict=pass?'right':'wrong';
 $('topic').textContent=goal().name+' · '+ok+' / '+caseList.length+' test geçti';
 $('heading').innerHTML=title;
 $('desc').innerHTML=pass?onPath()?goal().done:'Yeni bir görev seçebilir veya <b>Adım adım</b> ile kendi çözümünü inceleyebilirsin.':body;
 $('console').scrollTop=0;
}
function renderEndState(){
 const result=checks[0];
 if(!result||result.error)return;
 const frames=result.steps;
 if(frames.length){
  const [,,,,count,q,seen,,,,patch]=frames[frames.length-1];
  let prev=0;
  const roots=[];
  for(const [, ,cell,,num] of frames){
   if(countsGroups()&&num>prev&&cell>=0&&data.base[cell]==='1'&&!roots.includes(cell))roots.push(cell);
   prev=num;
  }
  labEvent={focus:-1,current:-1,roots,q,seen,count,patch,order:seen.filter(p=>!q.includes(p)),type:'run'};
  displaySnapshot();
 }
 $('islands').textContent=/^-?\d{1,4}$/.test(result.result)?result.result:'?';
}
function suite(){
 haltTrace();modal('Test haritaları','<p>Her test aynı fonksiyonu yeni bir matrisle çağırır. Bir satıra dokunarak girdiyi ve sonucu incele.</p>'+caseList.map((t,i)=>{
  const c=checks[i];return '<button class="caseCheck" id="case'+i+'"><span>'+esc(t.name)+'</span><b>Beklenen '+t.expected+'</b><strong class="'+(c&&!c.ok?'bad':'')+'">'+(c?c.ok?'Geçti':c.error?'Hata':'Dönen '+esc(c.result.slice(0,8)):'—')+'</strong>'+icon('next')+'</button>';
 }).join(''));
 caseList.forEach((c,i)=>bind('case'+i,()=>openCase(i)));
}
function openCase(i){
 const c=caseList[i],t=checks[i],n=c.grid[0]?.length||0;
 const cells=n?'<div class="viewGrid" style="grid-template-columns:repeat('+n+',minmax(0,1fr));max-width:'+Math.min(300,n*49)+'px">'+Array.from(c.grid.join(''),s=>'<span class="cell '+(s==='1'?'land':'')+'">'+s+'</span>').join('')+'</div>':'<div class="block">'+(c.grid.length?'[[]]':'[]')+'</div>';
 modal(c.name,'<p>1 = '+goal().terms[1]+' · 0 = '+goal().terms[0]+'</p>'+cells+'<p><b>Beklenen '+c.expected+'</b>'+(t?' · '+(t.error?'Hata '+esc(t.error.name):'Dönen '+esc(t.result)):'')+'</p>'+(t&&!t.ok?'<p class="message">'+diagnosis(i)+'</p>':'')+(t?.out?'<pre class="block">'+esc(t.out)+'</pre>':'')+'<div class="caseFooter"><button id="suiteBack">Tüm testler</button>'+(t?.steps.length?'<button id="casePlay">Adım adım '+icon('step')+'</button>':!t?'<button id="testNow">Bu testi çalıştır '+icon('play')+'</button>':'')+'</div>');
 bind('suiteBack',suite);if($('casePlay'))bind('casePlay',()=>openTrace(i,'manual'));if($('testNow'))bind('testNow',()=>{dial.close();execute('trial',i)});
}
let repeatedAt=-1,repeatedFrom=-1;
function findRecount(){
 repeatedAt=-1;repeatedFrom=-1;
 const result=checks[traceCase];
 if(!countsGroups()||result.ok||result.error||!data.n||Number(result.result)<=labCase().expected)return;
 const owner=new Map(),{n,m,base}=data;
 for(let s=0;s<base.length;s++){
  if(owner.has(s)||base[s]!=='1')continue;
  const cells=[s];owner.set(s,s);
  for(let k=0;k<cells.length;k++){
   const here=cells[k];
   for(const [dr,dc] of dirs){
    const r=Math.floor(here/n)+dr,c=here%n+dc,i=r*n+c;
    if(r>=0&&c>=0&&r<m&&c<n&&base[i]==='1'&&!owner.has(i)){owner.set(i,s);cells.push(i)}
   }
  }
 }
 const first=new Map();
 for(let i=1;i<record.length;i++){
  const t=record[i],pr=record[i-1];
  if(t.count!==pr.count+1||!owner.has(t.current))continue;
  const region=owner.get(t.current);
  if(first.has(region)){
   repeatedAt=i;repeatedFrom=first.get(region);break;
  }
  first.set(region,t.current);
 }
}
function nextUserStep(){
 return stops.find(i=>i>traceIndex&&!record[i].file)??-1;
}
// Olay olay ilerlerken yalnızca haritada veya sayaçta karşılığı olan adımlar gösterilir.
// Oyuncunun her satırı yine en az bir kez görünür.
let stops=[],byEvent=storage('ilerleme','olay')==='olay';
const place=e=>e.robot+':'+(e.peek?spot(e.peek):'');
function markEvents(){
 const own=new Set();let last='',filled=0;
 record.forEach((t,i)=>{
  const p=record[i-1],first=!t.file&&!t.call&&!own.has(t.line);if(first)own.add(t.line);
  const looks=t.entered!==false&&(t.peek||t.robot!==p?.robot)&&place(t)!==last;
  const asks=/^(el)?if\b/.test(t.src)&&!t.call&&(t.peek||t.current>=0)&&(/\]\s*\[|kara_mi\(|kare_oku\(/.test(t.src)||t.entered===false);
  const calls=['isaretle','tara'].includes(t.call?.[0]),back=p?.fn==='tara'&&t.fn!=='tara'&&/\btara\(/.test(t.src);
  const queue=t.qname&&p?.qname===t.qname&&t.q.join()!==p.q.join()||t.qname&&/^while\b/.test(t.src)&&t.entered===false;
  t.asks=asks;
  t.event=!i||first||!t.file&&!!t.ret||looks&&t.src!==''&&!t.call||asks||calls||back||!!queue||t.added.length>0||t.count!==p?.count||t.outLen>filled||t.thrown;
  if(t.event)last=place(t);
  filled=t.outLen;
 });
}
function buildStops(){
 // Sonsuz döngüde tekrarın kendisi görünmeli, bu yüzden her satır gösterilir.
 const endless=checks[traceCase]?.error?.name==='TimeoutError';$('stepMode').hidden=endless;
 stops=record.map((_,i)=>i).filter(i=>!byEvent||endless||record[i].event||i===record.length-1||i===repeatedAt);
}
const stopAt=()=>Math.max(0,stops.findLastIndex(i=>i<=traceIndex));
function move(by){
 haltTrace();const i=stopAt();
 slide(stops[Math.max(0,Math.min(stops.length-1,by<0&&stops[i]<traceIndex?i:i+by))]);
}
function stepMode(){
 haltTrace();byEvent=!byEvent;storeLab('ilerleme',byEvent?'olay':'satir');
 buildStops();$('traceRange').max=stops.length-1;slide(stops[stopAt()]);
}
let partyAtEnd=false,traceSpeed=1;
const allPassed=()=>checks.filter(t=>t?.ok).length===caseList.length;
let traceMode=false,traceError=-1,traceReturnMatrix=false;
function endSummary(i){
 const t=checks[i],a=caseList[i];
 if(!t)return '';
 if(t.error)return (t.error.line?'Satır '+t.error.line+' · ':'')+t.error.name;
 return (t.ok?'Doğru':'Yanlış')+' · Beklenen '+a.expected+' · Dönen '+t.result;
}
function setTraceUi(open){
 traceMode=open;document.body.classList.toggle('stepping-code',open);
 $('stepMode').hidden=!open;$('saveLabel').hidden=open;
 $('missions').hidden=open;$('tracebar').hidden=!open;
 $('editorActions').hidden=open;$('debugTools').hidden=!open;
 $('studio').classList.toggle('tracing',open);
 $('revert').disabled=open||busy;
 $('revert').hidden=open;
 $('checks').innerHTML=(open?'Adım':'Testler')+' <span id="checkCount"></span>';
 $('checkCount').textContent=open?'':(checks.length?checks.filter(t=>t?.ok).length:'–')+' / '+caseList.length;
 if(!open){$('nextMine').hidden=true;$('studio').classList.remove('failedLine');delete $('deck').dataset.verdict;$('deck').classList.remove('stepping')}
}
function haltTrace(){
 clearTimeout(traceTimer);traceTimer=null;
 $('tracePlay').innerHTML=icon('play')+(traceIndex>=0&&traceIndex===record.length-1?'Baştan':'İzle');
}
function closeTrace(focus=false){
 const active=record[traceIndex];
 haltTrace();partyAtEnd=false;traceIndex=-1;traceLine=0;traceError=-1;setTraceUi(false);
 if(traceCase){traceCase=0;setBoard(labGrid);view(traceReturnMatrix)}
 else{labEvent=data.events[0];displaySnapshot()}
 instruction();file(0);terminal(false);
 if(checks.length&&!issue)showResult(false);
 if(focus){
  const line=errorLine||(!active?.file&&active?.line)||0;
  if(line){
   const lines=editor.value.split('\n'),start=lines.slice(0,line-1).join('\n').length+(line>1?1:0);
   editor.setSelectionRange(start,start);toLine(line);
  }
  if(!errorLine&&editor.value.includes('...'))nextBlank();
  else editor.focus({preventScroll:true});
  if(innerWidth<=900)$('studio').scrollIntoView({behavior:reduce?'instant':'smooth'});
 }
}
function openTrace(i,style='live'){
 haltTrace();partyAtEnd=false;dial.close();
 if(!checks[i]?.steps?.length){openCase(i);return}
 if(!traceMode)traceReturnMatrix=matrix;
 original=false;traceCase=i;
 const c=caseList[i],rows=checks[i].steps;
 if(grid!==c.grid)setBoard(c.grid);
 const flags=[];
 const learned=new Set();
 let prev=0,robot=data.base.length?0:-1;
 record=rows.map(([f,l,cur,pos,count,q,seen,locals,changes,qname,patch,outLen,thrown,probe,outside,fn,ret,who,next,call],idx)=>{
  const lines=(f?goal().helper:draft()).split('\n'),src=lines[l-1]?.trim()||'';
  // Sıradaki satır içerideyse koşul doğru çıkmış veya döngü yeni bir değer almıştır.
  const indent=i=>(lines[i-1]||'').search(/\S/),entered=!call&&next&&/:\s*(#.*)?$/.test(src)?next>l&&indent(next)>indent(l):null;
  if(countsGroups()&&count>prev&&cur>=0&&data.base[cur]==='1'&&!flags.includes(cur))flags.push(cur);
  const grew=count>prev,moved=cur>=0&&cur!==robot;prev=count;
  const before=rows[idx-1]?.[6]||[],added=seen.filter(x=>!before.includes(x));
  // Satır komşu değişkenlerini kullanıyorsa Piko o yöne eğilir. Diğer adımlarda son bilinen karesinde kalır.
  const uses=p=>p&&(src.match(/[A-Za-z_]\w*/g)||[]).some(w=>w===p[0]||w===p[1]);
  // Dış döngü yeni satıra geçtiğinde sütun henüz eskidir. Piko sütun belli olana kadar yerinde bekler.
  const row=who&&!call&&src.startsWith('for '+who[0]+' in range');
  if(cur>=0&&!row)robot=cur;
  // Komşular bitince Piko doğrulur.
  const over=entered===false&&/^for \w+\s*,/.test(src),leaf=['kare_oku','kara_mi','isaretle'].includes(fn);
  const look=over?null:leaf||uses(probe)?probe:cur<0?outside:null,cell=look===probe?pos:-1;
  const peek=look&&data.n&&cell!==robot?{names:look.slice(0,2),r:look[2],c:look[3],cell}:null;
  const touch=added[0]??(peek&&cell>=0?cell:cur);
  // Hazır bir fonksiyon ilk kez satır satır oynar. Sonraki çağrılarında yalnızca haritayı değiştiren adımlar görünür.
  const brief=!!f&&!added.length&&!thrown&&(learned.has(fn)||fn==='ada_say'&&count>0&&!moved&&!grew);
  if(f&&ret)learned.add(fn);
  return {brief,file:f,line:l,current:cur,focus:touch,count,q,seen,locals,changes,roots:flags.slice(),order:seen.filter(x=>!q.includes(x)),type:'run',src,qname,patch,outLen,thrown,added,robot,peek,who:row?null:who,fn,entered,ret,call};
 });
 markEvents();
 findRecount();
 const err=checks[i].error;
 if(err?.name==='TimeoutError')record.length=Math.min(record.length,200);
 traceError=err?.line?record.findLastIndex(t=>t.line===err.line&&t.file===+(err.where==='hazir.py')):-1;
 if(traceError>=0&&record[traceError].thrown)record.length=traceError+1;
 setTraceUi(true);
 buildStops();
 $('deck').classList.add('stepping');$('answers').replaceChildren();$('traceRange').max=stops.length-1;
 const start=style==='last'?record.length-1:style==='manual'?stops.find(i=>!record[i].file)??0:0;
 terminal(false);slide(start);
 if(innerWidth<=900)root.scrollIntoView({behavior:reduce?'instant':'smooth'});
 if(style==='live'&&record.length>1)autoTrace();
}
// Değişkenler yalnızca aynı fonksiyonun önceki adımıyla karşılaştırılır. Yeni başlayan bir çağrının öncesi yoktur.
function homeOf(t,previous){
 if(!previous||previous.fn===t.fn&&previous.file===t.file)return previous;
 return new RegExp('\\b'+previous.fn+'\\(').test(t.src)?record.slice(0,record.indexOf(t)).findLast(x=>x.fn===t.fn&&x.file===t.file):undefined;
}
function snapshotDetail(t,previous,home){
 const changes=[],vars=[],before=home?.locals||{},q0=home?home.q:t.q;
 const compact=v=>v===true?'True':v===false?'False':String(v);
 for(const [k,v] of Object.entries(t.locals)){
  const changed=before[k]!==v;
  if(changed&&Object.hasOwn(before,k))changes.push(k+'  '+compact(before[k])+' → '+compact(v));
  else if(changed)changes.push(k+' = '+compact(v));
  vars.push('<span class="watchVal '+(changed?'updated':'')+'">'+esc(k)+' = '+esc(compact(v))+'</span>');
 }
 for(const i of new Set([...Object.keys(previous?.patch||{}),...Object.keys(t.patch||{})])){
   const initial="'"+data.base[i]+"'",was=previous?.patch[i]??initial,now=t.patch[i]??initial;
   if(was!==now)changes.unshift('grid['+Math.floor(+i/data.n)+']['+(+i%data.n)+']  '+was+' → '+now);
 }
 if(t.added.length&&!t.added.some(i=>Object.hasOwn(t.patch,i)))changes.unshift('Ziyaret edildi '+fmt(t.added[0]));
 if(t.qname){
  const pushed=t.q.find(i=>!q0.includes(i)),popped=q0.find(i=>!t.q.includes(i));
  if(pushed!==undefined)changes.unshift(t.qname+'  ←  '+fmt(pushed)+' eklendi');
  if(popped!==undefined)changes.unshift(t.qname+'  →  '+fmt(popped)+' çıkarıldı');
 }
 if(t.outLen>(previous?.outLen||0))changes.unshift('Çıktı · '+checks[traceCase].out.slice(previous?.outLen||0,t.outLen).trim().slice(0,46));
 let comment=changes.slice(0,2).join('   ·   ');
 if(!comment){
  if(t.src.split('#')[0].includes('...'))comment='Üç nokta burada işlem yapmadan geçiyor. Bu satıra kendi kodunu yaz.';
  else if(t.src.startsWith('if ')&&t.current>=0)comment='Koşul kontrol edildi. Bir sonraki adımda hangi bloğa girdiğini gör.';
  else if(t.src.startsWith('while '))comment=t.qname?(t.q.length?'Bekleyen '+t.q.length+' konum var.':'Bekleyen konum kalmadı.'):'Döngü koşulunu kontrol et.';
  else if(t.src.startsWith('return '))comment='Fonksiyon bu satırdaki değeri döndürdü.';
  else if(t.src.startsWith('for '))comment='Döngüde sıradaki değer aranıyor.';
  else comment=lineNote(t.src,mapSize(labCase().grid))||'Bu satır çalıştı.';
 }
 return {comment,vars};
}
const spot=t=>'('+t.r+', '+t.c+')';
// Satır grid[a][b] değerini koşulsuz okuyorsa eksi indeks hata vermez, listenin sonundan okur.
const wrapsAround=({peek,src})=>peek&&peek.cell<0&&Math.min(peek.r,peek.c)<0&&!/\b(and|or|else)\b/.test(src)&&new RegExp('\\[\\s*'+peek.names[0]+'\\s*\\]\\s*\\[\\s*'+peek.names[1]+'\\s*\\]').test(src);
function robotSays(t,previous,finished,problem){
 const say=cellSays(t,previous,finished,problem),cell=t.peek?t.peek.cell:t.current;
 if(!say||finished||problem||t.thrown||say.kind==='out')return say;
 if(t.call?.[0]==='isaretle')return {...say,text:'İşaretlenecek'};
 if(t.asks&&t.entered!==null)return {...say,text:say.text.replace(/ · [01]$| \(.*\)$/,'')+(t.entered?' · koşul doğru':' · koşul yanlış')};
 if(cell>=0&&t.qname&&previous?.qname===t.qname&&t.q.includes(cell)&&!previous.q.includes(cell))return {kind:'good',text:'Beklemeye alındı'};
 return say;
}
function cellSays(t,previous,finished,problem){
 const result=checks[traceCase],terms=goal().terms;
 if(finished&&result.error)return {kind:'bad',text:result.error.name+(result.error.line?' · Satır '+result.error.line:'')};
 if(finished)return result.ok?{kind:'good',text:'Doğru · '+result.result}:{kind:'bad',text:'Dönen '+result.result.slice(0,12)+' · Hedef '+labCase().expected};
 if(problem)return {kind:'bad',text:'Tekrar sayıldı'};
 if(t.count>(previous?.count||0))return {kind:'good',text:goal().unit+' '+t.count};
 if(t.added.length)return {kind:'good',text:'İşaretlendi'+(t.patch[t.added[0]]==="'0'"?' · 1 → 0':'')};
 if(t.peek&&t.peek.cell<0)return wrapsAround(t)?{kind:'out',text:'Eksi indeks '+spot(t.peek)}:{kind:'edge',text:'Sınır '+spot(t.peek)};
 const cell=t.peek?t.peek.cell:t.current;
 if(cell<0)return null;
 if(t.seen.includes(cell))return {kind:'good',text:t.peek||/^(el)?if /.test(t.src)?'Zaten gezildi':'İşaretli'};
 return data.base[cell]==='1'?{kind:'land',text:terms[1]+' · 1'}:{kind:'water',text:terms[0]+' · 0'};
}
function slide(idx){
 if(!traceMode||!record.length)return;
 traceIndex=Math.max(0,Math.min(idx,record.length-1));
 const t=record[traceIndex],previous=record[traceIndex-1],result=checks[traceCase];
 const finished=traceIndex===record.length-1,errHere=traceIndex===traceError;
 const problem=traceIndex===repeatedAt;
 t.say=robotSays(t,previous,finished,problem);
 labEvent=t;traceLine=t.line;
 file(t.file,true);toLine(traceLine);displaySnapshot();
 const home=homeOf(t,previous),{comment,vars}=snapshotDetail(t,previous,home),reason=data.n?narrate(t,previous,{home,n:data.n,base:data.base,terms:goal().terms,unit:goal().unit,groups:countsGroups(),wraps:wrapsAround(t)}):null;
 t.reason=reason?.kind;
 const verdict=finished?(result.ok?'right':'wrong'):problem?'wrong':'';
 $('deck').dataset.verdict=verdict;$('studio').classList.toggle('failedLine',errHere||problem);
 $('topic').textContent=labCase().name+' · '+(t.file?'hazir.py':'cozum.py')+' · Satır '+traceLine;
 $('heading').textContent=finished?endSummary(traceCase):t.src.slice(0,74);
 const full=diagnosis(traceCase),otherFail=checks.findIndex((c,i)=>c&&!c.ok&&i!==traceCase),goNext=allPassed()&&hasNext();
 if(finished){
  $('desc').innerHTML=(result.error?.name==='TimeoutError'?'Kayıt ilk '+record.length+' satırda durdu. ':result.cut?'Kayıt 2.400 satırla sınırlı. ':'')+(result.ok?otherFail>=0?'Bu harita doğru. Ama “'+esc(caseList[otherFail].name)+'” testi geçmedi.':onPath()&&allPassed()?goal().done:'Bu test geçti. Tüm testleri inceleyebilir veya diğer göreve geçebilirsin.':full);
  if(errHere&&result.error.name!=='IndexError'&&t.current>=0)$('desc').innerHTML+=' Piko '+fmt(t.current)+' karesindeydi.';
  if(!result.error&&/^-?\d{1,5}$/.test(result.result))$('islands').textContent=result.result;
 }else if(problem){
  $('heading').textContent='Aynı grup tekrar sayıldı · '+previous.count+' → '+t.count;
  $('desc').textContent=fmt(t.current)+' ile '+fmt(repeatedFrom)+' bağlı. İlk kareyi sayınca o gruptaki diğer kareleri de işaretle.';
 }else $('desc').textContent=reason?.text||comment;
 $('nextMine').hidden=!goal().helper||nextUserStep()<0;
 $('stepMode').textContent=byEvent?'Satır satır göster':'Olay olay göster';
 if(finished&&repeatedAt>=0)$('desc').textContent='Bir grubu birden fazla kez saydın. “Çift sayımı bul” ile sayacın tekrar arttığı adımı gör.';
 const seat=stopAt();
 $('traceRange').value=seat;$('traceRange').style.setProperty('--pc',100*seat/Math.max(1,stops.length-1)+'%');
 $('traceIndex').textContent=(seat+1)+' / '+stops.length;
 $('tracePrev').disabled=traceIndex===0;$('traceNext').disabled=finished;
 $('tracePlay').disabled=record.length===1;
 const firstMark=record.findIndex(t=>t.added.length>0);
 const jumpLabel=!finished?'Değişime git':repeatedAt>=0?'Çift sayımı bul':result.ok&&otherFail>=0?'Hatalı testi izle':goNext?nextLabel():firstMark>=0?'İlk işarete git':'Testleri gör';
 $('jumpChange').textContent=jumpLabel;
 $('jumpChange').classList.toggle('warn',finished&&repeatedAt>=0);
 $('jumpChange').onclick=()=>{
  haltTrace();
  if(!finished)slide(nextMeaningful());
  else if(repeatedAt>=0)slide(repeatedAt);
  else if(result.ok&&otherFail>=0)openTrace(otherFail);
  else if(goNext)goForward();
  else if(firstMark>=0)slide(firstMark);
  else suite();
 };
 $('jumpEnd').textContent=finished?'İlk satır':result.error?'Hataya git':'Sonucu gör';
 $('checkCount').textContent=(seat+1)+' / '+stops.length;
 $('stdout').textContent=result.out.slice(0,t.outLen)||'Bu adıma kadar çıktı yok.';
 const queue=t.qname?'<div class="dbgQueue"><b>'+esc(t.qname)+'</b> '+(t.q.length?t.q.map(fmt).join('  ·  '):'boş')+'</div>':'';
 const summary=finished?'<strong class="'+(result.ok?'good':'bad')+'">'+esc(endSummary(traceCase))+'</strong>':'<strong>'+esc(labCase().name)+' · Hedef '+labCase().expected+'</strong>';
 $('results').innerHTML=summary+(finished?'<p>'+esc(t.src.slice(0,70))+'</p>'+(result.error?rawError(result.error):''):'')+(finished&&allPassed()?freshOffer():'')+'<div class="watchVals">'+vars.join('')+'</div>'+queue;bindFresh();
 $('console').scrollTop=0;
 if(finished){haltTrace();if(partyAtEnd){partyAtEnd=false;celebrate(true)}}
 else if(!traceTimer)$('tracePlay').innerHTML=icon('play')+'İzle';
}
function nextMeaningful(){
 if(byEvent)return stops.find(i=>i>traceIndex&&(record[i].added.length||record[i].thrown||record[i].count!==record[i-1].count))??record.length-1;
 let i=traceIndex+1;
 while(i<record.length-1&&!record[i].changes&&!record[i].thrown)i++;
 return Math.min(i,record.length-1);
}
// Robot hareket ettiğinde veya harita değiştiğinde daha uzun bekle.
// Yeni bir açıklama türü ilk kez göründüğünde okunacak kadar bekler, sonrakilerde akıp gider.
const told=new Set(),lessonsOfPlay=['mark','skip','look','pop','push','back','walk'];
function pace(){
 const t=record[traceIndex],p=record[traceIndex-1]||t;
 if(lessonsOfPlay.includes(t.reason)&&!told.has(t.reason)){told.add(t.reason);return 2600/traceSpeed}
 return (t.count!==p.count||t.added.length||t.say?.kind==='out'?480:place(t)!==place(p)?360:t.say?.text!==p.say?.text?260:byEvent?300:130)/traceSpeed*(t.count>1&&!t.file?.5:1);
}
function nextPlayed(){
 return stops.find(i=>i>traceIndex&&!record[i].brief)??record.length-1;
}
function autoTrace(){
 if(traceTimer){haltTrace();return}
 if(traceIndex===record.length-1)slide(0);
 function tick(){
  slide(nextPlayed());if(traceIndex<record.length-1)traceTimer=setTimeout(tick,pace());
 }
 $('tracePlay').innerHTML=icon('pause')+'Duraklat';traceTimer=setTimeout(tick,390/traceSpeed);
}
function showJourney(){
 haltTrace();
 const day=at=>new Date(at).toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'}),tag=(text,kind)=>'<span class="tag '+kind+'">'+text+'</span>';
 const helped=log=>log.before?tag('Kayıttan önce','old'):tag(helpName(log),log.won.help>2?'code':log.won.help?'hint':'solo');
 const story=(log,name)=>{
  if(!log.runs)return log.before?'<p>Bu göreve günlük tutulmadan önce başladın. Bundan sonraki denemelerin burada görünecek.</p>'+(log.last?'<div class="block">'+log.last.trimEnd().split('\n').map(formatLine).join('\n')+'</div>':''):'';
  const changed=log.last&&log.first.trimEnd()!==log.last.trimEnd(),fixed=log.errors.filter(e=>e.fixed),open=log.errors.filter(e=>!e.fixed);
  const errs=(rows,title)=>rows.length?'<h4>'+title+'</h4><ul class="slips">'+rows.map(e=>'<li><b>'+esc(e.title)+'</b>'+(e.times>1?' · '+e.times+' kez':'')+(e.line?' <code>'+esc(e.line)+'</code>':'')+'<br>'+esc(e.body)+'</li>').join('')+'</ul>':'';
  return '<h3>'+name+'</h3><p>'+log.runs+' deneme'+(log.won?' · '+day(log.won.at)+' tarihinde geçti':' · henüz geçmedi')+'</p>'
   +(changed?'<h4>İlk denemen → son hâli</h4><div class="block diff">'+diffLines(log.first,log.last).map(([k,s])=>'<div class="'+(k==='+'?'add':k==='-'?'cut':'')+'"><i>'+(k==='-'?'−':k)+'</i>'+formatLine(s)+'</div>').join('')+'</div>':log.last?'<h4>'+(log.runs===1?'İlk denemede geçen kodun':'Kodun')+'</h4><div class="block">'+log.last.trimEnd().split('\n').map(formatLine).join('\n')+'</div>':'')
   +errs(fixed,'Düzelttiğin hatalar')+errs(open,'Üzerinde çalıştığın hatalar');
 };
 const every=allSteps.map((s,i)=>({s,i,a:getLog(pathKey(i)),b:getLog(pathKey(i,true)),done:!!pathDone[i]})),warm=every.slice(0,TALK),talk=every.slice(TALK),talkLevel=()=>Math.max(0,[0,1,2].findIndex(k=>talkDone(k)<stages(k)));
 const others=allLessons.flatMap((rows,k)=>rows.map((t,j)=>({t,k,j,log:getLog('gunluk-'+keyFor('gorev'+j,k)),done:allWins[k][j]}))).filter(x=>x.log.runs||x.done&&(x.k||x.j));
 const all=[...every.flatMap(x=>[x.a,x.b]),...others.map(x=>x.log)],sum=f=>all.reduce((n,log)=>n+f(log),0);
 const next=(talk.some(x=>x.done||x.a.runs)?null:warm.find(x=>!x.done))||(talk.some(x=>!x.done)?every[nextTalk(talkLevel())]:null),again=next?null:talk.findLast(x=>trackOf(x.i).level===2&&x.a.won?.help);
 const where=x=>trackOf(x.i).name+(x.i<TALK?' '+(x.i+1):' · '+ranks[trackOf(x.i).level]);
 const stat=(n,text)=>'<div><b>'+n+'</b><span>'+text+'</span></div>';
 modal('Yolculuğum','<div class="stats4">'+stat(warm.filter(x=>x.done).length+' / '+TALK,'ısınma')+stat(talk.filter(x=>x.done).length+' / '+talk.length,'aşama')+stat(sum(l=>l.runs),'deneme')+stat(sum(l=>l.errors.filter(e=>e.fixed).length),'düzelen hata')+'</div>'
  +(again||next?'<div class="callout nextUp"><span><b>Sıradaki önerim:</b> '+(again?'Zor seviyede '+again.s.label+' aşamasını ↺ ile boşalt ve yardımsız yaz.':where(next)+', '+next.s.title)+'</span><button id="doNext">Başla</button></div>':'<p class="callout">Mülakat sorusunu üç seviyede de yazdın. Birkaç gün sonra Zor’daki son aşamayı ↺ ile boşaltıp yeniden yaz.</p>')
  +every.map(x=>(x.i>=TALK&&x.i===trackOf(x.i).from?'<h3>Mülakat · '+ranks[trackOf(x.i).level]+' · '+talkDone(trackOf(x.i).level)+' / '+stages(trackOf(x.i).level)+'</h3>':x.i?'':'<h3>Isınma · '+warmDone()+' / '+TALK+'</h3>')+'<details class="trip" id="trip'+x.i+'"><summary><b>'+(x.i-trackOf(x.i).from+1)+'</b><span>'+x.s.label+'</span>'+(x.done?helped(x.a.won||x.a.before?x.a:{...x.a,before:true}):tag(x.a.runs?'Sürüyor':'Başlamadı','old'))+(x.b.won?tag('Boş sayfa · '+helpName(x.b),x.b.won.help>2?'code':x.b.won.help?'hint':'solo'):'')+'</summary>'+(story(x.a,x.i<talkFrom(1)?'Boşluk doldurarak':'Denemelerin')+story(x.b,'Boş sayfadan')||'<p>Henüz çalıştırmadın.</p>')+'<div class="choices"><button id="goStep'+x.i+'">'+(x.i<TALK?'Isınmayı aç':'Aşamayı aç')+'</button>'+(x.done&&x.i<TALK?'<button id="goBlank'+x.i+'">Boş sayfadan yaz</button>':'')+'</div></details>').join('')
  +(others.length?'<h3>Diğer görevler</h3>'+others.map(x=>'<details class="trip"><summary><b>'+(x.j+1)+'</b><span>'+x.t.name+' · '+ranks[x.k]+'</span>'+(x.done?helped(x.log.won||x.log.before?x.log:{...x.log,before:true}):tag('Sürüyor','old'))+'</summary>'+(story(x.log,'Denemelerin')||'<p>Bu görevi günlük tutulmadan önce geçtin.</p>')+'</details>').join(''):'')
  +'<p class="small">Günlük yalnızca bu tarayıcıda durur.</p>');
 // Aşama başka bir seviyedeyse önce o seviyeye geçilir.
 const open=(f,k=0)=>()=>{dial.close();if(rank!==k)setRank(k);f()};
 every.forEach(x=>{bind('goStep'+x.i,open(()=>openPart(x.i),trackOf(x.i).level));if(x.done&&x.i<TALK)bind('goBlank'+x.i,open(()=>writeFresh(x.i)))});
 if($('doNext')){const x=again||next;bind('doNext',open(()=>openPart(x.i),trackOf(x.i).level))}
}
function visitFile(i){if(traceIndex>=0)closeTrace();file(i)}
bind('labToggle',()=>toggleLab(!lab));bind('myFile',()=>visitFile(0));bind('givenFile',()=>visitFile(1));bind('fillNext',nextBlank);
// Düğmeye basınca editör odağı ve seçili satır yerinde kalır.
for(const [id,by] of [['rowUp',-1],['rowDown',1]]){bind(id,()=>moveRow(by));$(id).onpointerdown=e=>e.preventDefault()}
bind('execute',()=>execute());bind('debug',()=>execute('manual'));
bind('backEdit',()=>closeTrace(true));
bind('nextMine',()=>{haltTrace();const k=nextUserStep();if(k>=0)slide(k)});
bind('jumpEnd',()=>{haltTrace();slide(traceIndex===record.length-1?0:record.length-1)});bind('clue',offerClue);bind('journey',showJourney);bind('sample',()=>offerHelp(true));bind('revert',starterReset);bind('labCopy',copyCode);
bind('checks',()=>terminal(false));bind('print',()=>terminal(true));bind('showSuite',suite);
bind('tracePrev',()=>move(-1));bind('traceNext',()=>move(1));bind('stepMode',stepMode);
bind('tracePlay',autoTrace);bind('traceSpeed',()=>{traceSpeed=({1:2,2:4,4:.5,.5:1})[traceSpeed];$('traceSpeed').textContent=String(traceSpeed).replace('.',',')+'×'});bind('traceClose',()=>closeTrace(true));$('traceRange').oninput=e=>{haltTrace();slide(stops[+e.target.value])};
$('myFile').prepend(document.querySelector('.py').cloneNode(true));
document.addEventListener('keydown',e=>{
 if(!lab||dial.open)return;
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();if(traceIndex>=0)move(1);else execute(e.shiftKey?'manual':'all')}
 else if(traceIndex>=0&&e.key==='Escape')closeTrace();
 else if(traceIndex>=0&&e.target!==$('traceRange')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
if(location.hash!=='#kesif')toggleLab(true);
