// Kodun ne yaptığını düz cümlelerle anlatır: editördeki satır, oynatılan adım ve hatalar.
const bare=src=>src.replace(/#.*$/,'').trim();
const markWhy="'0' burada “deniz oldu” değil, “buraya baktım” demek.";

// Boş satırın yanındaki yoruma göre amacı, dolu satırın yazılışına göre işi anlatılır.
const wholeTask='Bütün çözüm buraya. Sıra: sayacı başlat, her kareyi gez, yeni karada sayacı artırıp o grubu işaretle, sonunda sayacı döndür.';
const blankNotes=[
 [/tüm satır ve sütunları/,g=>'Amaç: her kareye bir kez uğramak. İç içe iki döngü kur: dışta '+g.rows+' satır, içte '+g.cols+' sütun. İşaretsiz kara bulunca sayacı artır ve tara çağır.'],
 [/dört komşuyu kontrol/,'Amaç: adayı yaymak. Her komşu haritada ve işaretsiz karaysa işaretle ve sıraya ekle.'],
 [/yığını oluştur/,'Amaç: aramayı başlatmak. İlk kareyi listeye koy ve hemen işaretle, yoksa komşusundan geri dönülür.'],
 [/son konumu al/,'Amaç: listeden son kareyi alıp dört yanına bakmak. Uygun komşuyu işaretle ve listeye ekle.'],
 [/bfs veya dfs/,'Amaç: (r, c) ile bağlı bütün kareleri işaretlemek. Bekleyen kareleri bir sırada veya listede tut, boşalana kadar sürdür.'],
 [/her yeni orman|bağlı ormanları say/,'Amaç: grupları saymak. Bütün kareleri gez, işaretsiz bir orman bulunca sayacı artır ve o ormanı tara.'],
 [/^ilk kareyi işaretle|başlangıcı işaretle/i,'Amaç: başladığın kareyi unutmamak. İşaretlemezsen komşusu onu yeniden kara görür ve Piko geri döner.'],
 [/işaretle|'0' yap/i,"Amaç: Piko buraya uğradığını hatırlasın. "+markWhy+' İşaret olmazsa aynı kare tekrar tekrar gezilir.'],
 [/r haritanın içinde/i,g=>'Amaç: r geçerli bir satır mı? len(grid) = '+g.rows+' satır, geçerli numaralar '+numbers(0,g.rows)+'.'],
 [/c haritanın içinde/i,g=>'Amaç: c geçerli bir sütun mu? grid[0] ilk satır, len(grid[0]) = '+g.cols+' sütun. Geçerli numaralar '+numbers(0,g.cols)+'.'],
 [/sütun geri/i,'Amaç: soldaki karenin konumu. Satır aynı kalır, sütun bir azalır.'],
 [/satır aşağı/i,'Amaç: alttaki karenin konumu. Aşağı indikçe satır numarası büyür.'],
 [/satır yukarı/i,'Amaç: üstteki karenin konumu. Yukarı çıktıkça satır numarası küçülür.'],
 [/komşuları gez/i,'Amaç: Piko dört yöne sırayla baksın. Dört konumu komsular(r, c) verir.'],
 [/bekleyen kare var mı/i,'Amaç: sırada kare oldukça devam etmek. Sıra boşalınca ada bitmiştir.'],
 [/sıradaki kareyi al|ilk gireni al/i,'Amaç: Piko’nun gideceği sıradaki kare. popleft() en uzun bekleyeni verir.'],
 [/son gireni al|sonuncuyu al/i,'Amaç: Piko’nun gideceği sıradaki kare. pop() en son ekleneni verir.'],
 [/ekle/i,'Amaç: bu komşunun çevresine de sonra bakmak. Eklemezsen Piko oraya hiç gitmez ve ada yarım kalır.'],
 [/ilk konumu koy/i,'Amaç: gezilecek ilk kareyi listeye koymak. Liste boş başlarsa döngü hiç çalışmaz.'],
 [/sayacı artır/i,'Amaç: yeni bir ada bulduğunu saymak. Adanın yalnızca ilk karesinde çalışır.'],
 [/adayı tara/i,'Amaç: adanın bütün karelerini işaretlemek. Yoksa döngü sonraki karede aynı adayı yeniden sayar.']
];
const lineNotes=[
 [/^from collections import/,'deque, iki ucundan da hızlı eleman alınabilen bir sıradır.'],
 [/^if not \w+( or not \w+\[0\])?:/,'Harita boşsa bakılacak kare yok. Bu kontrol, grid[0] okunurken çıkacak hatayı önler.'],
 [/^\w+\s*=\s*set\(\)$/,'Boş bir küme açar. Uğranan konumlar burada tutulur, harita değişmez.'],
 [/^\w+\s*,\s*\w+\s*=\s*\w+\s*,\s*\w+\s*\+\s*1$/,'Sağdaki karenin konumu. Satır aynı kalır, sütun bir artar.'],
 [/^return \w+\s*,\s*\w+$/,'Bir konumu geri verir: önce satır, sonra sütun.'],
 [/^(\w+)\s*,\s*(\w+)\s*=\s*tara\(/,'tara fonksiyonunu çağırır ve verdiği konumu iki değişkene ayırır.'],
 [/^(\w+)\s*=\s*tara\(/,'tara fonksiyonunu çağırır ve bekleyen kareleri saklar.'],
 [/^\(\w+.*\),$/,'Üstteki satırın devamı. Sıradaki komşunun konumu.'],
 [/^return$/,'Fonksiyon burada biter. Piko, bu kareyi soran satıra geri döner.'],
 [/^(if|elif) not .*0\s*<=/,'Kare haritanın dışındaysa alttaki return çalışır ve fonksiyon hemen biter.'],
 [/^(if|elif) .*\]\s*!=\s*['"]1/,"Kare '1' değilse, yani deniz veya işaretliyse, fonksiyon hemen biter."],
 [/^tara\(.*[+-]\s*1\s*[,)]/,'Aynı işi komşu kare için yapar. O taraf tamamen bitince Piko bu kareye döner.'],
 [/^def kare_oku/,'(r, c) karesinde yazan değeri verir: \'1\' ya da \'0\'.'],
 [/^def satir_say/,'Haritanın kaç satırı olduğunu verir.'],
 [/^def sutun_say/,'Haritanın kaç sütunu olduğunu verir.'],
 [/^def satir_kara/,'Tek bir satırdaki karaları sayar. Hangi satır olduğunu r söyler.'],
 [/^def kara_say/,'Haritadaki bütün karaları sayar.'],
 [/^return (\w+)\[(\w+)\]\[(\w+)\]$/,m=>'Önce '+m[2]+' satırını, sonra o satırdaki '+m[3]+' karesini alır ve değerini geri verir.'],
 [/^return len\((\w+)\)$/,(m,g)=>'len('+m[1]+') listedeki satırları sayar. Bu haritada '+g.rows+'.'],
 [/^return len\((\w+)\[0\]\)$/,(m,g)=>m[1]+'[0] ilk satırdır, len(...) onun karelerini sayar. Bu haritada '+g.cols+'.'],
 [/^(\w+)\s*\+=\s*(\w+)\(/,m=>m[2]+' fonksiyonunu çağırır ve cevabını '+m[1]+' toplamına ekler.'],
 [/^(if|elif) .*kare_oku\(/,"Senin fonksiyonun '1' cevabını verdiyse alttaki satır çalışır."],
 [/^(\w+)\s*=\s*len\(\w+\)\s*\/\/\s*2$/,(m,g)=>'Ortadaki satırın numarası: '+g.rows+' // 2 = '+Math.floor(g.rows/2)+'. // böler ve küsuratı atar.'],
 [/^def kara_mi/,'Bir soru sorar: (r, c) haritanın içinde ve kara mı? Cevabı True ya da False.'],
 [/^def isaretle/,'Bir kareyi gezildi diye işaretler.'],
 [/^def komsular/,'Bir karenin sağ, sol, alt ve üst konumlarını verir.'],
 [/^def tara/,'(r, c) karesinden başlar ve bağlı karaları işaretler.'],
 [/^def ada_say/,'Haritayı baştan sona gezer ve bir sayı döndürür. Testler bu fonksiyonu çağırır.'],
 [/^def /,'Yeni bir fonksiyon tanımlar. İçindeki satırlar, fonksiyon çağrılınca çalışır.'],
 [/^\w+\[\w+\]\[\w+\]\s*=\s*['"]?0/,'Kareyi işaretler. '+markWhy+' Böylece aynı kare ikinci kez gezilmez.'],
 [/^isaretle\(/,'Kareyi işaretler. Artık kara_mi bu kare için False döndürür, Piko oraya yeniden gitmez.'],
 [/\.add\(/,'Konumu ziyaret edilenler kümesine ekler. Aynı kareye ikinci kez girmemek için kullanılır.'],
 [/\.popleft\(\)/,'Sıranın başındaki kareyi alır. Piko o kareye gider.'],
 [/\.pop\(\)/,'Listeye en son eklenen kareyi alır. Piko o kareye gider.'],
 [/\.append\(/,'Kareyi bekleyenlere ekler. Piko oraya hemen gitmez, sırası gelince gider.'],
 [/^while\b.*:/,'Koşul doğru oldukça alttaki satırları tekrarlar.'],
 [/^for (\w+) in range\(-1, len\((\w+)(\[)?.*\+ 1\)/,(m,g)=>{const n=m[3]?g.cols:g.rows;return 'range(-1, '+(n+1)+') → '+numbers(-1,n+1)+'. Haritanın '+(m[3]?'soluna ve sağına':'üstüne ve altına')+' da bir kare taşar, böylece sınır kontrolün denenir.'}],
 [/^for (\w+) in range\(len\((\w+)\)\)/,(m,g)=>'len('+m[2]+') = '+g.rows+' satır. range('+g.rows+') → '+numbers(0,g.rows)+'. '+m[1]+' sırayla bu satır numaralarını alır.'],
 [/^for (\w+) in range\(len\((\w+)\[(\w+)\]\)\)/,(m,g)=>'len('+m[2]+'['+m[3]+']) = '+g.cols+' sütun, yani '+(m[3]==='0'?'ilk':'o anki')+' satırdaki kare sayısı. range('+g.cols+') → '+numbers(0,g.cols)+'. '+m[1]+' bu sütun numaralarını alır.'],
 [/^for \w+ in grid\b/,'Haritanın satırlarını sırayla alır. Her turda elinde satırın numarası değil, kendisi olur.'],
 [/^for \w+\s*,\s*\w+ in/,'Dört komşuya sırayla bakar. Piko yerinde durur, yalnızca o yöne eğilir.'],
 [/^for /,'Sıradaki değeri alır ve alttaki satırları onunla çalıştırır.'],
 [/^(if|elif) not .*kara_mi\(/,'not cevabı ters çevirir. Kare artık kara sayılmıyorsa (deniz, işaretli veya harita dışı) alttaki satırlar çalışır.'],
 [/^(if|elif) .*kara_mi\(/,'Kare haritada ve işaretsiz karaysa alttaki satırlar çalışır.'],
 [/^(if|elif) .*0\s*<=/,'Konum haritanın içinde mi? Değere bakmadan önce sorulur.'],
 [/^(if|elif) .*\]\s*==\s*['"]1/,"Kare hâlâ '1' mi? Deniz ve işaretli kareler '0' olduğu için atlanır."],
 [/^(if|elif) /,'Koşul doğruysa alttaki satırlar çalışır, yanlışsa atlanır.'],
 [/=\s*(collections\.)?deque\(/,'Gezilecek karelerin sırası. İlk kare şimdiden sırada bekler.'],
 [/^\w+\s*\+=\s*1$/,'Sayacı bir artırır.'],
 [/^tara\(/,'Bu adanın kalanını işaretler. Bitince Piko döngüde kaldığı yere döner.'],
 [/^\w+\s*=\s*\(\w+\s*,\s*\w+\s*\+\s*1\)/,'Sağdaki karenin konumu. Satır aynı, sütun bir fazla.'],
 [/^\w+\s*=\s*\(\w+\s*,\s*\w+\s*-\s*1\)/,'Soldaki karenin konumu. Satır aynı, sütun bir eksik.'],
 [/^\w+\s*=\s*\(\w+\s*\+\s*1\s*,\s*\w+\)/,'Alttaki karenin konumu. Satır bir fazla, sütun aynı.'],
 [/^\w+\s*=\s*\(\w+\s*-\s*1\s*,\s*\w+\)/,'Üstteki karenin konumu. Satır bir eksik, sütun aynı.'],
 [/^return\b(?!.*\bor\b).*\band\b/,'and ile bağlı koşulların hepsi doğruysa True, biri bile yanlışsa False döner. Soldan sağa bakar ve ilk yanlışta durur.'],
 [/^return (\w+)$/,m=>'Fonksiyonu bitirir ve '+m[1]+' değerini, fonksiyonu çağıran satıra verir.'],
 [/^return\b/,'Fonksiyonu bitirir ve bu değeri, fonksiyonu çağıran satıra verir.'],
 [/0\s*<=\s*(\w+)\s*<\s*len\((\w+)(\[\w+\])?\)/,(m,g)=>{const n=m[3]?g.cols:g.rows;return 'len('+m[2]+(m[3]||'')+') = '+n+(m[3]?' sütun':' satır')+', geçerli numaralar '+numbers(0,n)+'. '+m[1]+' bunlardan biriyse True olur.'}],
 [/^\w+\s*,\s*\w+\s*=\s*len\(.*\/\/\s*2/,(m,g)=>'Ortadaki kareyi bulur. // böler ve küsuratı atar: '+g.rows+' // 2 = '+Math.floor(g.rows/2)+', '+g.cols+' // 2 = '+Math.floor(g.cols/2)+'.'],
 [/^(\w+)\s*,\s*(\w+)\s*=\s*len\((\w+)\)/,(m,g)=>'Haritanın boyutunu saklar: '+m[1]+' = '+g.rows+' satır, '+m[2]+' = '+g.cols+' sütun.'],
 [/^\w+\s*=\s*\[\w+\[:\] for/,'Her satırın ayrı bir kopyasını alır. İşaretler kopyaya yazılır, sana verilen harita değişmez.'],
 [/^\w+\s*=\s*\[\(\w+,\s*\w+\)\]/,'Gezilecek karelerin listesi, yani yığın. İlk kare şimdiden içinde.'],
 [/^\w+\s*\+=\s*\w+\.count\(/,"O satırdaki '1' sayısını toplama ekler."],
 [/^\w+\s*=\s*\w+\s*-\s*\w+\(/,'Önceki kara sayısından kalanı çıkarır. Fark, işaretlenen kare sayısıdır.'],
 [/^(\w+)\s*=\s*(\w+)\(\w+\)$/,m=>m[2]+' fonksiyonunu çağırır ve cevabını '+m[1]+' içinde saklar.'],
 [/^\(\w+.*\)\s*:$/,'Üstteki satırın devamı. Kalan iki komşuyu, sol ve üst kareyi verir.'],
 [/^\w+\s*=\s*0$/,'Sayaç sıfırdan başlar.']
];
const plainMap={rows:0,cols:0};
// range(a, b) değerleri. Uzunsa ortası kısaltılır.
function numbers(a,b){
 const all=Array.from({length:Math.max(0,b-a)},(_,i)=>a+i);
 return !all.length?'hiç değer yok':all.length>7?all.slice(0,3).join(', ')+', …, '+all.at(-1):all.join(', ');
}
/** i numaralı satırın üstündeki satır. Bölünmüş bir yorum tek yorum olarak birleşir. */
export function lineAbove(lines,i){
 let k=i;while(k>0&&/^\s*#/.test(lines[k-1]))k--;
 return k<i?'# '+lines.slice(k,i).map(s=>s.trim().replace(/^#\s*/,'')).join(' '):lines[i-1]||'';
}
/** Satırın ne işe yaradığı. map={rows,cols} o anki haritanın boyutu, above üstteki satırdır. */
export function lineNote(line,map=plainMap,above=''){
 const src=bare(line),remark=s=>(s.split('#')[1]||'').trim().replaceAll('İ','i').toLowerCase();
 if(src.includes('...')){
  const from=line.includes('#')?line:/^\s*#/.test(above)?above:'',own=remark(from);
  const note=blankNotes.find(([re])=>re.test(own))?.[1]||(/^\s*def ada_say/.test(above)?wholeTask:own?'Amaç: '+from.split('#')[1].trim():'Bu satır boş. Üç noktanın yerine kodunu yaz.');
  return typeof note==='function'?note(map):note;
 }
 if(!src)return line.trim()?'Bu bir not. Python # ile başlayan satırı çalıştırmaz.':'';
 for(const [re,note] of lineNotes){const m=src.match(re);if(m)return typeof note==='function'?note(m,map):note}
 return '';
}
/** Satır haritanın hangi boyutunu ölçüyor? 'r' satır, 'c' sütun, 'rc' ikisi, '' hiçbiri. */
export function measures(line){
 const src=line.split('#')[0],blank=src.includes('...')?(line.split('#')[1]||''):'';
 return (/len\(\w+\)/.test(src)||/r haritanın/.test(blank)?'r':'')+(/len\(\w+\[/.test(src)||/c haritanın/.test(blank)?'c':'');
}

const side=(a,b)=>({'0,1':'sağındaki','0,-1':'solundaki','1,0':'altındaki','-1,0':'üstündeki'})[(b.r-a.r)+','+(b.c-a.c)];
/** Oynatılan adımın nedenini {kind,text} olarak verir. Anlatacak bir şey yoksa null döner. */
export function narrate(t,p,{home=p,n,base,terms,unit,groups,wraps}){
 const src=bare(t.src),at=i=>'('+Math.floor(i/n)+', '+i%n+')',xy=o=>'('+o.r+', '+o.c+')';
 const say=(kind,text)=>({kind,text});
 if(src.includes('...')||t.thrown)return null;
 if(t.call){
  const [fn,args]=t.call,cell=args.length===2?'('+args.join(', ')+')':'';
  return say('call',fn==='isaretle'&&cell?cell+' karesi işaretlenecek. Kod isaretle fonksiyonuna giriyor.':fn==='tara'&&cell?'tara başlıyor. '+cell+' karesinden bağlı bütün karelere yayılacak.':fn==='kare_oku'&&cell?cell+' karesinde ne yazıyor? Cevabı kare_oku verecek.':fn==='kara_mi'&&cell?cell+' kara mı? Cevabı kara_mi verecek.':fn==='komsular'&&cell?cell+' karesinin dört komşusu isteniyor.':fn+(cell||args.length?'('+args.join(', ')+')':'')+' çağrılıyor.');
 }
 const q0=home?.q||[],same=home&&home.qname===t.qname;
 const land=i=>base[i]==='1',seen=i=>t.seen.includes(i);
 const now=t.entered===true?' Koşul doğru, kod içeri giriyor.':t.entered===false?' Koşul yanlış, kod burayı atlıyor.':'';
 if(/^return\b/.test(src)&&t.ret&&t.ret!=='?'){
  const all=!/\b(or|not|if)\b/.test(src)&&/\band\b/.test(src),bool=t.ret==='True'||t.ret==='False';
  if(t.ret==='None')return say('return',t.fn+' bu kare için bitti. Piko, onu çağıran satıra dönüyor.');
  return say('return',t.fn+' cevabını verdi: '+t.ret+'.'+(all&&bool?t.ret==='True'?' Bütün koşullar doğru.':' Koşullardan en az biri yanlış.':''));
 }
 if(p&&t.count>p.count){
  const fresh=groups&&t.current>=0&&land(t.current)&&!seen(t.current);
  return say('count',(fresh?'Piko '+at(t.current)+' karesinde işaretsiz bir kara buldu, bu yeni bir '+unit.toLocaleLowerCase('tr')+'. ':'')+'Sayaç '+p.count+' → '+t.count+' oldu.');
 }
 if(t.added.length){
  const i=t.added[0],value=Object.hasOwn(t.patch,i);
  return say('mark',at(i)+' işaretlendi'+(value?", '1' → "+t.patch[i]+'. '+(t.patch[i]==="'0'"?markWhy:'Bu artık “buraya baktım” demek.'):'.')+' Piko aynı kareyi ikinci kez gezmez.');
 }
 if(same&&t.qname){
  const popped=q0.find(i=>!t.q.includes(i)),pushed=t.q.find(i=>!q0.includes(i));
  if(popped!==undefined&&/\.pop(left)?\(/.test(src))return say('pop',(src.includes('popleft')?t.qname+' sırasının başındaki ':t.qname+' listesine en son eklenen ')+at(popped)+' alındı. Piko bu yüzden oraya gitti. Şimdi onun komşularına bakacak.');
  if(pushed!==undefined&&src.includes('append'))return say('push',at(pushed)+' '+t.qname+' içine eklendi. Piko oraya hemen gitmez, sırası gelince gider.');
 }
 if(p&&p.fn!==t.fn&&p.fn==='tara'&&/\btara\(/.test(src))return say('back','tara işini bitirdi. Piko, '+t.fn+' içinde kaldığı '+(t.current>=0?at(t.current)+' karesine':'yere')+' döndü.');
 const loop=src.match(/^for (\w+)(?:\s*,\s*(\w+))? in\b/);
 if(loop){
  if(t.entered===false){
   const last=t.locals[loop[1]];
   return say('end',loop[2]?'Bakılacak komşu kalmadı.':/ in range\(/.test(src)&&Number.isInteger(last)?loop[1]+' son değeri '+last+' oldu, range '+(last+1)+' sayısına gelmeden durur. Döngü bitti.':'Bu döngüde sıradaki değer kalmadı.');
  }
  if(loop[2]&&t.peek&&t.robot>=0){
   const from={r:Math.floor(t.robot/n),c:t.robot%n},where=side(from,t.peek);
   return say('look','Piko '+at(t.robot)+' karesinde duruyor'+(where?' ve '+where+' ':' ve ')+xy(t.peek)+(t.peek.cell<0?' konumuna bakıyor. Orası haritanın dışında.':' karesine bakıyor.'));
  }
  const value=t.locals[loop[1]];
  if(!loop[2]&&value!==undefined){
   if(t.peek&&t.peek.cell<0&&t.peek.names[1]===loop[1])return say('beyond','Döngü '+loop[1]+' = '+value+' yaptı. '+xy(t.peek)+' haritanın dışında, Piko kenarda bekliyor.');
   if(t.who?.[1]===loop[1])return say('walk','Döngü '+loop[1]+' = '+value+' yaptı, Piko '+at(t.current)+' karesine geçti. Harita soldan sağa, satır satır geziliyor.');
   return say('row','Döngü '+loop[1]+' = '+value+' yaptı.'+(t.who?.[0]===loop[1]||/^range\(len\(\w+\)\)/.test(src.slice(src.indexOf(' in ')+4))?' Sırada bu satırın sütunları var.':''));
  }
 }
 if(/^while\b/.test(src)&&t.qname)return say('wait',t.q.length?t.qname+' içinde '+t.q.length+' kare bekliyor, döngü sürüyor.':t.qname+' boşaldı. Gezilecek kare kalmadı.');
 if(/^(if|elif)\b/.test(src)){
  const cell=t.peek?t.peek.cell:t.current,reads=/\]\s*\[|kara_mi\(|kare_oku\(|\bin\b/.test(src);
  if(t.peek&&t.peek.cell<0)return wraps?say('wrap','Python '+xy(t.peek)+' için listenin sonundan okur. Önce sınırı kontrol et.'):say('edge',xy(t.peek)+' haritanın dışında.'+now);
  if(cell<0)return now?say('if',now.trim()):null;
  if(!reads)return say('inside',at(cell)+' haritanın içinde.'+now);
  if(land(cell)&&seen(cell))return say('skip',at(cell)+' daha önce işaretlendi'+(t.patch[cell]==="'0'"?", değeri artık '0'":'')+'.'+(t.entered===false?' Piko bu yüzden atlıyor. İşaret tam bunun için var.':now));
  return say(land(cell)?'land':'water',at(cell)+(land(cell)?' '+terms[1].toLocaleLowerCase('tr')+' ve henüz işaretsiz.':' '+terms[0].toLocaleLowerCase('tr')+", değeri '0'.")+now);
 }
 return null;
}

function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];
  for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));
  row=next;
 }
 return row[b.length];
}
function closest(name,code){
 const words=[...new Set([...(code.replace(/#.*$/gm,'').match(/[A-Za-z_]\w*/g)||[]),'len','range','print','True','False','None','tara','grid'])].filter(w=>w!==name);
 return words.find(w=>w.toLowerCase()===name.toLowerCase())||(name.length>2?words.filter(w=>w.length>2&&distance(w,name)<=(name.length>5?2:1)).sort((a,b)=>distance(a,name)-distance(b,name))[0]:undefined);
}
/** Hatanın ne olduğunu ve ne yapılacağını düz metin olarak anlatır. */
export function explain(err,{src='',locals={},rows=0,cols=0,code=''}={}){
 const msg=String(err.msg),has=re=>re.test(msg),line=bare(src);let m;
 if(/ellipsis/i.test(msg))return 'Bu satırda henüz doldurmadığın bir ... var veya boş bıraktığın bir değer kullanıldı. Sarı yere kodunu yaz.';
 switch(err.name){
 case 'IndexError':{
  if(has(/pop from (an )?empty|empty (list|deque)/))return 'Boş bir listeden kare almaya çalıştın. Almadan önce listede kare kaldığını while ile kontrol et.';
  for(const [,a,b] of line.matchAll(/\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*\]/g)){
   const r=locals[a],c=locals[b];
   if(Number.isInteger(r)&&(r>=rows||r<-rows))return 'Kod ('+r+', '+(c??'?')+') karesini okumak istedi. Haritada '+rows+' satır var, '+a+' en fazla '+(rows-1)+' olabilir. Okumadan önce 0 <= '+a+' < len(grid) kontrolünü yap.';
   if(Number.isInteger(c)&&(c>=cols||c<-cols))return 'Kod ('+(r??'?')+', '+c+') karesini okumak istedi. Haritada '+cols+' sütun var, '+b+' en fazla '+(cols-1)+' olabilir. Okumadan önce 0 <= '+b+' < len(grid[0]) kontrolünü yap.';
  }
  return 'Listede olmayan bir sıraya erişmek istedin. Okumadan önce satır ve sütun sınırlarını kontrol et. Harita boş da olabilir.';
 }
 case 'UnboundLocalError':m=msg.match(/'(\w+)'/);return (m?m[1]+' değişkenini':'Bir değişkeni')+' değer vermeden önce kullandın. Fonksiyonun başında ona bir ilk değer ver.';
 case 'NameError':{
  m=msg.match(/name '(\w+)'/);if(!m)return msg.includes('ada_say')?'Testler ada_say(grid) fonksiyonunu çağırıyor ama kodunda bulamadı. Fonksiyonun adını kontrol et.':'Tanımlanmamış bir isim kullandın.';
  if(m[1]==='deque')return 'deque henüz tanımlı değil. En üste from collections import deque yaz.';
  const near=closest(m[1],code);
  return 'Python '+m[1]+' adını tanımıyor. '+(near?near+' mi yazmak istedin? Büyük küçük harfler de aynı olmalı.':'Yazımını kontrol et veya kullanmadan önce ona bir değer ver.');
 }
 case 'TypeError':
  if(has(/NoneType/))return 'Değer yerine None geldi. Çağırdığın fonksiyonda return satırı eksik olabilir.';
  if((m=msg.match(/(\w+)\(\) missing (\d+)/)))return m[1]+' eksik bilgiyle çağrıldı, '+m[2]+' değer daha bekliyor. Parantezin içini fonksiyonun def satırıyla karşılaştır.';
  if((m=msg.match(/(\w+)\(\) takes (?:from )?(\d+).* but (\d+)/)))return m[1]+' '+m[2]+' değer bekliyor ama '+m[3]+' değer verdin. '+(/append/.test(line)?'Konumu tek parça vermek için çift parantez kullan: append((r, c)).':'Parantezin içini def satırıyla karşılaştır.');
  if(has(/takes exactly one argument/))return 'Tek bir değer vermen gerekiyor. Konumu tek parça vermek için çift parantez kullan: append((r, c)).';
  if(has(/indices must be integers/))return 'Liste sırası tam sayı olmalı. grid[r, c] yerine grid[r][c] yaz ve r ile c değerlerinin sayı olduğunu kontrol et.';
  if((m=msg.match(/'(\w+)' object is not subscriptable/)))return 'Köşeli parantezi '+m[1]+' türünde bir değerde kullandın. Köşeli parantez grid gibi listelerde çalışır.';
  if((m=msg.match(/'(\w+)' object is not iterable/)))return m[1]+' türündeki değer üzerinde gezilemez. '+(m[1]==='int'?'Sayılarla gezmek için range(...) kullan.':'for için bir liste veya range(...) ver.');
  if((m=msg.match(/'(\w+)' object is not callable/)))return m[1]+' türünde bir değeri fonksiyon gibi çağırdın. Fazladan parantez olabilir ya da bir değişkene fonksiyon adı vermiş olabilirsin.';
  if(has(/object does not support item assignment/))return 'Bu değerin içi değiştirilemez. Metin yerine liste kullanmalısın.';
  if(has(/not supported between|unsupported operand|can only concatenate/))return "İki farklı türü birlikte kullandın. Haritadaki değerler sayı değil metindir: 1 değil '1'.";
  return 'Bir değerin türü bu işleme uymuyor. Satırdaki değerlerin sayı mı, metin mi, liste mi olduğuna bak.';
 case 'AttributeError':
  m=msg.match(/'(\w+)' object has no attribute '(\w+)'/);
  if(m?.[1]==='list'&&m[2]==='popleft')return 'popleft() listede yok, deque üzerinde var. Sırayı deque([(r, c)]) ile oluştur.';
  if(m?.[1]==='list'&&m[2]==='add'||m?.[1]==='deque'&&m[2]==='add')return 'Listeye eklemek için add değil append kullan.';
  if(m?.[1]==='set'&&m[2]==='append')return 'Kümeye eklemek için append değil add kullan.';
  return m?m[1]+' türünde '+m[2]+' diye bir işlem yok. Adını ve noktadan önceki değişkeni kontrol et.':'Bu değerde böyle bir işlem yok. Yazımını kontrol et.';
 case 'ValueError':
  if(has(/unpack/))return 'Soldaki değişken sayısı ile gelen değer sayısı farklı. Bir konum iki değerdir: r, c = (satır, sütun).';
  return 'Değerin türü doğru ama kendisi bu işleme uygun değil.';
 case 'IndentationError':case 'TabError':
  if(has(/expected an indented block/))return 'Üstteki satır iki nokta ile bitiyor, altında içeri alınmış en az bir satır olmalı. Tab ile dört boşluk ekle.';
  if(has(/unexpected indent/))return 'Bu satır gereğinden fazla içeride. Üstündeki satırla aynı hizaya getir.';
  if(has(/unindent does not match/))return 'Bu satırın girintisi üstteki hiçbir blokla aynı hizada değil. Boşlukları dördün katı yap.';
  return 'Girintiler tutmuyor. Her blokta dört boşluk kullan, tab ile boşluğu karıştırma.';
 case 'SyntaxError':
  if(has(/expected ':'/))return 'Satırın sonunda iki nokta eksik. def, if, for ve while satırları : ile biter.';
  if((m=msg.match(/'([([{])' was never closed/)))return 'Açtığın '+m[1]+' parantezini kapatmadın.';
  if(has(/unmatched|does not match opening/))return 'Kapanan parantez açılanla eşleşmiyor. Satırdaki parantezleri say.';
  if(has(/unterminated string/))return "Açtığın tırnağı kapatmadın. Metinler iki yanından tırnaklı olmalı: '0'.";
  if(has(/Maybe you meant '=='/))return 'Karşılaştırma için == kullan. Tek = değer atar.';
  if(has(/cannot assign/))return 'Eşittirin solunda bir değişken olmalı. Karşılaştırmak istiyorsan == kullan.';
  if(has(/outside function/))return 'return bir fonksiyonun içinde olmalı. Satırın girintisini kontrol et.';
  return 'Python bu satırı okuyamadı. İki noktayı, tırnakları ve parantezleri kontrol et. Sorun bir üst satırda da olabilir.';
 case 'RecursionError':return 'Fonksiyon kendini durmadan çağırdı. Komşuya geçmeden önce kareyi işaretle, yoksa iki kare birbirini sonsuza kadar çağırır.';
 case 'TimeoutError':return 'Döngü bitmedi, bu yüzden kodu durdurdum. Bir kareyi sıraya eklerken işaretlemezsen aynı kareler sıraya yeniden girer. Sıradan her turda bir kare aldığını da kontrol et.';
 case 'MemoryError':return 'Liste durmadan büyüdü ve bellek doldu. Eklediğin kareleri işaretle.';
 case 'RuntimeError':if(has(/mutated|changed size/))return 'Üzerinde gezdiğin listeyi döngünün içinde değiştirdin. Bunun yerine while ile sıradan kare al.';
 }
 return '';
}
