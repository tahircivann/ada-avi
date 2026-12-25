// Kolay seviyenin ilk görevi: tara fonksiyonunu altı küçük adımda kurar.
// Her adımın sürücüsü, yazılan fonksiyonu ada_say(grid) içinden dener ve bir sayı döndürür.
const middle=g=>[Math.floor(g.length/2),Math.floor(g[0].length/2)];
const isLand=(g,r,c)=>g[r]?.[c]==='1';
const around=(r,c)=>[[r,c+1],[r,c-1],[r+1,c],[r-1,c]];
const landTotal=g=>g.join('').split('1').length-1;
const landNear=g=>around(...middle(g)).filter(p=>isLand(g,...p)).length;
const reached=g=>{
 const start=middle(g),seen=new Set([start.join()]),todo=[start];
 while(todo.length)for(const p of around(...todo.pop()))if(isLand(g,...p)&&!seen.has(p.join())){seen.add(p.join());todo.push(p)}
 return seen.size-!isLand(g,...start);
};
const smallMaps=[['Tek kara',['1']],['Tek deniz',['0']],['Son satır dolu',['000','111']],['Son sütun dolu',['001','001']],['Çapraz',['10','01']],['Dolu harita',['111','111']],['Tek satır',['11011']],['Tek sütun',['1','0','1']]];
const middleMaps=[['Sağda kara',['000','011','000']],['Solda kara',['000','110','000']],['Altta kara',['000','010','010']],['Üstte kara',['010','010','000']],['Yalnız çaprazlar',['101','010','101']],['Dört yan dolu',['111','111','111']],['Tek kare',['1']],['Uzun satır',['11111']]];
const islandMap=['0110000','0111000','0011100','0000110','1000000'];

const tryLand=`# Bu bölüm fonksiyonunu her karede dener.
# Haritanın bir kare dışına da bakar.
def ada_say(grid):
    kara = 0
    for r in range(-1, len(grid) + 1):
        for c in range(-1, len(grid[0]) + 1):
            if kara_mi(grid, r, c):
                kara += 1
    return kara`;
const tryMark=`# Bu bölüm fonksiyonunu her karada dener.
def ada_say(grid):
    isaretli = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if kara_mi(grid, r, c):
                isaretle(grid, r, c)
                if not kara_mi(grid, r, c):
                    isaretli += 1
    return isaretli`;
const tryNear=`# Bu bölüm ortadaki karenin kara komşularını sayar.
def ada_say(grid):
    r, c = len(grid) // 2, len(grid[0]) // 2
    komsu = 0
    for kr, kc in komsular(r, c):
        if kara_mi(grid, kr, kc):
            komsu += 1
    return komsu`;
const tryScan=`# Bu bölüm tara fonksiyonunu ortadaki kareden başlatır.
def kara_say(grid):
    kara = 0
    for satir in grid:
        kara += satir.count('1')
    return kara

def ada_say(grid):
    r, c = len(grid) // 2, len(grid[0]) // 2
    once = kara_say(grid)
    tara(grid, r, c)
    isaretli = once - kara_say(grid)
    return isaretli`;

export const pathSteps=[
 {label:'kara_mi',type:'Sınır ve değer',title:'Bu kare kara mı?',unit:'Kara',mapName:'Küçük koy',map:['0110','1100','0001'],cases:smallMaps,expect:landTotal,uses:[],driver:tryLand,
  starter:`def kara_mi(grid, r, c):
    satir_ok = ...  # r haritanın içinde mi?
    sutun_ok = ...  # c haritanın içinde mi?
    return satir_ok and sutun_ok and grid[r][c] == '1'`,
  solution:`def kara_mi(grid, r, c):
    satir_ok = 0 <= r < len(grid)
    sutun_ok = 0 <= c < len(grid[0])
    return satir_ok and sutun_ok and grid[r][c] == '1'`,
  detail:'Piko bir kareye bakmadan önce karenin haritada olduğundan emin olmalı. <code>r</code> ve <code>c</code> için sınırları yaz.',
  job:'<code>True</code> döndür: kare haritanın içindeyse ve değeri <code>\'1\'</code> ise. Değilse <code>False</code>.',
  hints:['Haritada 3 satır olsun. En küçük satır numarası kaçtır, en büyüğü kaçtır? 3 numaralı satır var mı?','Python iki sınırı tek satırda yazabilir: 0 <= x < 10. Alt sınır ilk satırın numarası, üst sınır satır sayısıdır. Sütun sayısını ilk satırın uzunluğu verir.'],
  hint:'Geçerli satırlar 0’dan başlar ve len(grid) değerinden küçüktür. satir_ok için 0 <= r < len(grid) yaz. Sütunda len(grid[0]) kullan.',
  why:'Önce sınır, sonra değer. and soldan sağa çalışır ve ilk yanlışta durur. Bu yüzden harita dışındaki bir kare için grid[r][c] hiç okunmaz.',
  more:'Harita dışındaki bir kareyi de kara saydın. Eksi indeks Python’da listenin sonundan okur. 0’dan küçük değerleri de ele.',less:'Bazı karaları kaçırdın. İlk satır ve sütun 0’dır, son satır len(grid) - 1’dir.',
  done:'Piko artık harita dışına güvenle bakabiliyor. Sırada kareyi işaretlemek var.'},
 {label:'isaretle',type:'Ziyaret',title:'Aynı kareyi iki kez sayma',unit:'İşaret',mapName:'Küçük koy',map:['0110','1100','0001'],cases:smallMaps,expect:landTotal,uses:[0],driver:tryMark,
  starter:`def isaretle(grid, r, c):
    ...  # Kareyi '0' yap`,
  solution:`def isaretle(grid, r, c):
    grid[r][c] = '0'`,
  detail:'Piko’nun hafızası yok, yalnızca haritaya bakar. Gezdiği kareye <code>\'0\'</code> yaz. Bu “deniz oldu” değil, “buraya baktım” demek.',
  job:'<code>(r, c)</code> karesini gezilmiş olarak işaretle. Değerini <code>\'0\'</code> yap.',
  hints:['Piko bu kareye dönünce onu kara sanmamalı. Bunun için karede hangi değer durmalı?','Bir kareyi grid[r][c] ile okursun. Aynı yazımın sağına = koyarsan kareye yeni değer yazarsın. Değer sayı değil karakterdir, tırnak ister.'],
  hint:"grid[r][c] = '0' yaz. Değer sayı değil karakterdir, tırnakları unutma.",
  demo:[['İşaretlemezsen',['Piko A karesinde. Komşusu B kara, oraya gider.','B karesinde. Komşusu A hâlâ kara, geri döner.','A karesinde. Komşusu B hâlâ kara…','Hiç bitmez.']],['İşaretlersen',['Piko A karesini \'0\' yapar. Komşusu B kara, oraya gider.','B karesini \'0\' yapar. Komşusu A artık \'0\', oraya dönmez.','Gidecek kara kalmaz. Ada bitti.']]],
  why:'İşaret olmazsa Piko iki komşu kare arasında sonsuza kadar gidip gelir. Ziyaret edileni hatırlamak her harita gezisinin temelidir.',
  more:'Bir çağrıda yalnızca (r, c) karesi değişmeli.',less:'İşaretten sonra kare \'0\' olmalıydı. İşaretlenen kare hâlâ kara görünüyor veya başka bir kare değişti. Önce satır r, sonra sütun c gelir.',
  done:'Gezilen kare artık kara sayılmıyor. Şimdi Piko’ya nereye gidebileceğini öğret.'},
 {label:'komsular',type:'Dört yön',title:'Piko nereye gidebilir?',unit:'Komşu',mapName:'Kavşak',map:['10010','01100','00110','01100','00011'],cases:middleMaps,expect:landNear,uses:[0,1],driver:tryNear,
  starter:`def komsular(r, c):
    sag = (r, c + 1)
    sol = ...  # Bir sütun geri
    asagi = ...  # Bir satır aşağı
    yukari = ...  # Bir satır yukarı
    return [sag, sol, asagi, yukari]`,
  solution:`def komsular(r, c):
    sag = (r, c + 1)
    sol = (r, c - 1)
    asagi = (r + 1, c)
    yukari = (r - 1, c)
    return [sag, sol, asagi, yukari]`,
  detail:'Bir karenin dört komşusu var. Sağ hazır. <code>sol</code>, <code>asagi</code> ve <code>yukari</code> konumlarını yaz.',
  job:'<code>(r, c)</code> karesinin sağ, sol, alt ve üst komşusunu bir liste olarak döndür.',
  hints:['Sağa giderken yalnızca c değişti. Aşağı giderken hangisi değişir, artar mı azalır mı?','Sol, sağın tersidir: r aynı kalır, c bir azalır. Aşağıda ve yukarıda c aynı kalır, r bir değişir.'],
  hint:'Satır aşağı indikçe büyür, sütun sağa gittikçe büyür. sol = (r, c - 1), asagi = (r + 1, c), yukari = (r - 1, c).',
  why:'komsular sınırı düşünmez, yalnızca dört konum üretir. Haritada olup olmadıklarını kara_mi kontrol eder. Her fonksiyonun tek bir işi olur.',
  more:'Fazladan komşu buldun. Aynı yönü iki kez yazmadığından ve çapraz gitmediğinden emin ol.',less:'Bir yön eksik veya yanlış. Her komşuda yalnızca r ya da c bir değişir.',
  done:'Piko dört yönü biliyor. Şimdi üç parçayı ilk kez birlikte kullan.'},
 {label:'ilk tur',type:'Tek adım',title:'Yanındaki karaları işaretle',unit:'Kare',mapName:'Uzun ada',map:islandMap,cases:middleMaps,expect:g=>landNear(g)+isLand(g,...middle(g)),uses:[0,1,2],driver:tryScan,
  starter:`def tara(grid, r, c):
    ...  # İlk kareyi işaretle
    for kr, kc in ...:  # Komşuları gez
        if kara_mi(grid, kr, kc):
            ...  # Komşuyu işaretle`,
  solution:`def tara(grid, r, c):
    isaretle(grid, r, c)
    for kr, kc in komsular(r, c):
        if kara_mi(grid, kr, kc):
            isaretle(grid, kr, kc)`,
  detail:'İlk kareyi ve kara komşularını işaretle. Yazdığın üç fonksiyonu çağır. Adanın tamamı bitecek mi?',
  job:'<code>(r, c)</code> karesini ve onun kara olan komşularını işaretle. Daha uzağa gitme.',
  hints:['Piko önce durduğu kareyi, sonra yanındaki karaları işaretleyecek. Hangi fonksiyonun kareyi işaretliyor, hangisi komşuları veriyor?','isaretle iki kez geçer: bir kez ilk kare için, bir kez döngünün içinde komşu için. for satırı, komsular fonksiyonunun verdiği listeyi gezer.'],
  hint:'İlk satır isaretle(grid, r, c). Döngüde komsular(r, c) üzerinde gez. Komşu karaysa isaretle(grid, kr, kc) çağır.',
  why:'Bu sürüm bilerek eksik. Piko ilk karenin yanına bakar ama komşuların komşularını hatırlamaz. Eksikliği haritada görünce kuyruğun neden gerektiğini anlarsın.',
  more:'Bu adımda yalnızca ilk kare ve yanındaki karalar işaretlenmeli. Adanın kalanı sonraki adımın işi.',less:'İlk kareyi veya bir komşuyu işaretlemedin. isaretle iki yerde çağrılmalı.',
  done:'Piko ilk karenin yanında durdu, adanın kalanı işaretsiz. Komşuların komşularını da hatırlaması gerekiyor. Sıradaki adım bu.'},
 {label:'kuyruk',type:'BFS',title:'Bekleyenleri sıraya koy',unit:'Kare',mapName:'Uzun ada',map:islandMap,cases:[...middleMaps,['Halka',['111','101','111']],['Kıvrımlı ada',['11100','00100','00111','00001','11111']],['Ayrı adalar',['11011','00000','01110','00000','11011']]],expect:reached,uses:[0,1,2],driver:tryScan,
  starter:`from collections import deque

def tara(grid, r, c):
    bekleyenler = deque([(r, c)])
    isaretle(grid, r, c)
    while ...:  # Bekleyen kare var mı?
        r, c = ...  # Sıradaki kareyi al
        for kr, kc in komsular(r, c):
            if kara_mi(grid, kr, kc):
                isaretle(grid, kr, kc)
                ...  # Komşuyu sıraya ekle`,
  solution:`from collections import deque

def tara(grid, r, c):
    bekleyenler = deque([(r, c)])
    isaretle(grid, r, c)
    while bekleyenler:
        r, c = bekleyenler.popleft()
        for kr, kc in komsular(r, c):
            if kara_mi(grid, kr, kc):
                isaretle(grid, kr, kc)
                bekleyenler.append((kr, kc))`,
  detail:'İşaretlediğin her komşu <code>bekleyenler</code> sırasına girsin. Sıra boşalana kadar baştaki kareyi al. Ada bitince Piko durur.',
  job:'<code>(r, c)</code> karesinden başla ve adanın tamamını işaretle. Bekleyen kareleri <code>deque</code> içinde tut.',
  hints:['Sırada bekleyen kare kalmayınca Piko ne yapmalı? Yeni gördüğü kareyi unutmamak için ne yapmalı?','Boş sıra while koşulunda yanlış sayılır, sıranın adını yazman yeter. popleft() baştaki kareyi çıkarır, append(...) sona ekler. Eklenen şey tek bir konumdur: (satır, sütun).'],
  hint:'while bekleyenler: sıra boşalınca durur. r, c = bekleyenler.popleft() baştaki kareyi alır. Yeni komşuyu bekleyenler.append((kr, kc)) ile ekle.',
  why:'Buna BFS denir. Kuyruk, görülen ama henüz çevresine bakılmamış kareleri tutar. Kareyi sıraya eklerken işaretlersen aynı kare iki kez beklemez.',
  more:'Başka bir adaya geçtin. Komşuyu eklemeden önce kara_mi ile kontrol et.',less:'Ada bitmeden durdun. İşaretlediğin her komşuyu bekleyenler sırasına da ekle.',
  done:'BFS’i sen yazdın! popleft() yerine pop() yazıp Piko’nun yolunu yeniden izle. O sürümün adı DFS.'},
 {label:'ada_say',type:'Birleştir',title:'Şimdi adaları say',unit:'Ada',uses:[0,1,2,4],driver:'',
  starter:`def ada_say(grid):
    ada = 0
    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if kara_mi(grid, r, c):
                ...  # Sayacı artır
                ...  # Adayı tara
    return ada`,
  solution:`def ada_say(grid):
    ada = 0
    for r in range(len(grid)):
        for c in range(len(grid[r])):
            if kara_mi(grid, r, c):
                ada += 1
                tara(grid, r, c)
    return ada`,
  detail:'Yeni bir kara bulunca <code>ada</code> sayacını bir artır, sonra <code>tara(grid, r, c)</code> ile o adanın tamamını işaretle.',
  job:'Haritadaki adaları say ve sayıyı döndür. Bir adayı işaretlemek için hazır <code>tara</code> fonksiyonunu kullan.',
  hints:['Yeni bir kara buldun. Kaç yeni ada eder? Aynı adanın diğer karelerini tekrar saymamak için ne yapmalısın?','x += 1 bir değişkeni bir artırır. Adanın tamamını işaretleyen fonksiyon hazir.py içinde, ona grid ve bulduğun kareyi ver.'],
  hint:'Önce ada += 1, sonra aynı girintide tara(grid, r, c) yaz. Tarama adayı işaretlediği için döngü aynı adayı yeniden saymaz.',
  why:'hazir.py içindeki bütün parçaları önceki adımlarda gördün. ada_say yalnızca yeni ada bulur, gezme işini tara yapar.',
  done:'Hepsini sen kurdun. Üstteki Klasik düğmesiyle aynı kodun kısa hâlini gör, sonra Piksel görevine geç.'}
];


// Isınma: kara_mi adımından önceki beş küçük fonksiyon. Bazı satırlar hazırdır, yorumlar ne yapılacağını söyler.
// Üstteki örnek aynı yazımı başka bir problemde gösterir, cevabı vermez.
const boxMaps=[['Tek kare',['1']],['Tek satır',['11011']],['Tek sütun',['1','0','1']],['Geniş harita',['100101','011000']],['Uzun harita',['10','11','00','01','10']],['Kare harita',['110','001','010']]];
const middleRow=g=>g[Math.floor(g.length/2)].split('1').length-1;
// Yorumlar kod alanına sığsın diye bölünür. Satır başındaki girinti korunur.
const wrapNotes=code=>code.split('\n').flatMap(line=>{
 const [,pad,text]=line.match(/^(\s*)# (.+)$/)||[];
 if(!text||line.length<=50)return line;
 const rows=[''],room=Math.max(20,48-pad.length);
 for(const word of text.split(' ')){if(rows.at(-1)&&(rows.at(-1)+' '+word).length>room)rows.push('');rows.push((rows.pop()+' '+word).trim())}
 return rows.map(row=>pad+'# '+row);
}).join('\n');
const withExample=(about,example,code)=>'# Örnek: '+about+'\n'+example.map(s=>'# '+s).join('\n')+'\n\n'+wrapNotes(code);
export const warmups=[
 {label:'kare_oku',type:'Konum',title:'Karede ne yazıyor?',unit:'Kara',mapName:'Küçük koy',map:['0110','1100','0001'],cases:boxMaps,expect:landTotal,uses:[],
  starter:withExample('bir kelimenin istenen harfini verir.',['def harf_oku(kelime, i):','    return kelime[i]'],`def kare_oku(grid, r, c):
    # Önce r numaralı satırı al, yanına c yazıp o satırdaki kareyi al.
    return ...`),
  solution:`def kare_oku(grid, r, c):
    return grid[r][c]`,
  driver:`# Bu bölüm fonksiyonunu her karede dener ve '1' cevaplarını sayar.
def ada_say(grid):
    kara = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if kare_oku(grid, r, c) == '1':
                kara += 1
    return kara`,
  detail:'Harita, satırlardan oluşan bir listedir. <code>r</code> numaralı satırın <code>c</code> numaralı karesindeki değeri geri ver. Numaralar 0’dan başlar.',
  job:'<code>(r, c)</code> karesinde yazan değeri döndür.',
  hints:['Bir apartmanda 2. kattaki 3. daireyi arıyorsun. Önce katı mı bulursun, daireyi mi? Haritada kat hangisi, r mi c mi?','Köşeli parantez listeden bir parça alır. Bir parantez satırı verir, yanına koyduğun ikinci parantez o satırdaki kareyi verir. Değeri geri vermek için satıra return ile başla.'],
  hint:'def kare_oku(grid, r, c): yaz. Alt satıra dört boşluk içeriden return grid[r][c] yaz.',
  why:'Bundan sonraki her fonksiyon haritaya bu yazımla bakar. Önce satır, sonra sütun gelir.',
  more:'Fonksiyon her zaman aynı kareyi okuyor olabilir. Cevap r ve c değerlerine bağlı olmalı.',less:'Değer geri gelmedi veya yanlış kare okundu. return yazdığından ve önce r, sonra c kullandığından emin ol. print yalnızca ekrana yazar.',
  done:'Artık istediğin kareyi okuyabiliyorsun. Sırada haritanın kaç satırı olduğunu bulmak var.'},
 {label:'satir_say',type:'Uzunluk',title:'Haritada kaç satır var?',unit:'Satır',mapName:'Geniş koy',map:['01101','11000','00011'],cases:boxMaps,expect:g=>g.length,uses:[],
  starter:withExample('bir listede kaç meyve olduğunu verir.',['def meyve_say(meyveler):','    return len(meyveler)'],`def satir_say(grid):
    # grid bir satır listesi. Listede kaç eleman olduğunu geri ver.
    return ...`),
  solution:`def satir_say(grid):
    return len(grid)`,
  driver:`# Bu bölüm fonksiyonunu çağırır ve cevabını teste verir.
def ada_say(grid):
    return satir_say(grid)`,
  detail:'<code>grid</code> bir liste ve içindeki her eleman bir satır. Listede kaç eleman olduğunu geri ver.',
  job:'Haritadaki satır sayısını döndür.',
  hints:['grid listesinin bir elemanı nedir, tek bir kare mi yoksa bütün bir satır mı?','Python’da len(...) bir listenin kaç elemanı olduğunu söyler. Parantezin içine saymak istediğin listeyi yaz ve sonucu return ile geri ver.'],
  hint:'def satir_say(grid): yaz. Alt satıra return len(grid) yaz.',
  why:'Satır sayısını bilmeden Piko haritanın nerede bittiğini bilemez. Son satırın numarası len(grid) - 1 olur, çünkü saymaya 0’dan başlanır.',
  more:'Fazla saydın. Kareleri veya sütunları değil, yalnızca satırları say.',less:'Eksik saydın. Bir satırın uzunluğunu değil, listedeki satırların sayısını ver.',
  done:'len(grid) satır sayısını verir. Peki sütunları nasıl sayarsın?'},
 {label:'sutun_say',type:'Uzunluk',title:'Bir satırda kaç kare var?',unit:'Sütun',mapName:'Geniş koy',map:['01101','11000','00011'],cases:boxMaps,expect:g=>g[0].length,uses:[],
  starter:withExample('listedeki son kelimenin kaç harfli olduğunu verir.',['def son_uzunluk(kelimeler):','    return len(kelimeler[-1])'],`def sutun_say(grid):
    # İlk satırı al, sonra o satırın uzunluğunu geri ver.
    return ...`),
  solution:`def sutun_say(grid):
    return len(grid[0])`,
  driver:`# Bu bölüm fonksiyonunu çağırır ve cevabını teste verir.
def ada_say(grid):
    return sutun_say(grid)`,
  detail:'<code>len(grid)</code> satırları sayıyordu. Sütun sayısı için önce ilk satırı al, sonra onun uzunluğunu geri ver.',
  job:'Haritadaki sütun sayısını döndür.',
  hints:['Bütün satırlar aynı uzunlukta. Sütunları saymak için kaç satıra bakman yeter?','İlk satırın numarası 0’dır ve köşeli parantezle alınır. Aldığın satır da sayılabilir, len(...) onun içindeki kareleri sayar.'],
  hint:'def sutun_say(grid): yaz. Alt satıra return len(grid[0]) yaz.',
  why:'len(grid) satır, len(grid[0]) sütun sayar. Harita kare değilse bu iki sayı farklıdır. Karıştırırsan kod haritanın dışına çıkar.',
  more:'Fazla saydın. Bütün haritayı değil, tek bir satırı ölç.',less:'Eksik saydın. len(grid) satırları sayar. Önce bir satırı al, sonra onu ölç.',
  done:'Satır ve sütun sayısını ayırdın. Şimdi bir satırın karelerini tek tek gez.'},
 {label:'satir_kara',type:'for döngüsü',title:'Bu satırda kaç kara var?',unit:'Kara',mapName:'Orta satır',map:['01000','11011','00010'],cases:[...boxMaps,['Orta satır deniz',['111','000','111']],['Orta satır dolu',['0000','1111','0000']]],expect:middleRow,uses:[],
  starter:withExample('bir kelimede kaç a harfi olduğunu sayar.',['def a_say(kelime):','    toplam = 0','    for i in range(len(kelime)):',"        if kelime[i] == 'a':",'            toplam += 1','    return toplam'],`def satir_kara(grid, r):
    # Sayaç sıfırdan başlar.
    kara = 0
    # c, bu satırın sütun numaralarını sırayla alsın.
    for c in range(...):
        # O anki kare kara mı?
        if grid[r][c] == '1':
            # Bir kara buldun, sayaç bir artsın.
            ...
    # Döngü bitti, sayacı geri ver.
    return kara`),
  solution:`def satir_kara(grid, r):
    kara = 0
    for c in range(len(grid[0])):
        if grid[r][c] == '1':
            kara += 1
    return kara`,
  driver:`# Bu bölüm fonksiyonunu ortadaki satırda dener.
def ada_say(grid):
    r = len(grid) // 2
    return satir_kara(grid, r)`,
  detail:'<code>r</code> satırı belli. O satırın karelerini baştan sona gez ve değeri <code>\'1\'</code> olanları say.',
  job:'<code>r</code> numaralı satırdaki kara sayısını döndür.',
  hints:['Bir satırda soldan sağa yürürken hangi numara değişir, r mi c mi?','Üç parça gerekir: sıfırdan başlayan bir sayaç, sütun numaralarını gezen bir for ve kara görünce sayacı artıran bir if. return, for ile aynı hizada durur.'],
  hint:"kara = 0 ile başla. for c in range(len(grid[0])): ile sütunları gez. İçinde if grid[r][c] == '1': ve onun altında kara += 1 yaz. En sonda, for ile aynı hizada return kara yaz.",
  why:'Sayaç, döngü ve koşul birlikte çok kullanılır. range(5) sana 0, 1, 2, 3, 4 verir. Bunlar beş sütunlu bir haritanın sütun numaralarıdır.',
  more:'Fazla saydın. Yalnızca r satırına bak ve yalnızca \'1\' olan karede sayacı artır.',less:'Eksik saydın. return satırı for içinde kalırsa döngü ilk karede biter. Bütün sütunları gezdiğini de kontrol et.',
  done:'İlk döngünü yazdın. Şimdi aynı işi bütün satırlar için yap.'},
 {label:'kara_say',type:'Bütün harita',title:'Haritada kaç kara var?',unit:'Kara',mapName:'Küçük koy',map:['0110','1100','0001'],cases:[...boxMaps,['Hepsi deniz',['000','000']],['Hepsi kara',['1111','1111','1111']]],expect:landTotal,uses:[9],
  starter:withExample('bütün kelimelerdeki a harflerini sayar.',['def hepsinde_a_say(kelimeler):','    toplam = 0','    for i in range(len(kelimeler)):','        toplam += a_say(kelimeler[i])','    return toplam'],`def kara_say(grid):
    # Toplam sıfırdan başlar.
    kara = 0
    # r, haritanın satır numaralarını sırayla alsın.
    for r in range(...):
        # Bu satırın karalarını satir_kara ile say ve toplama kat.
        ...
    # Bütün satırlar bitti, toplamı geri ver.
    return ...`),
  solution:`def kara_say(grid):
    kara = 0
    for r in range(len(grid)):
        kara += satir_kara(grid, r)
    return kara`,
  driver:`# Bu bölüm fonksiyonunu çağırır ve cevabını teste verir.
def ada_say(grid):
    return kara_say(grid)`,
  detail:'Bütün satırları gez. Her satırdaki karaları, az önce yazdığın <code>satir_kara(grid, r)</code> sayar. Sen toplamı tut.',
  job:'Haritadaki bütün karaları say ve toplamı döndür.',
  hints:['Bir satırı sayan fonksiyonun hazır. Onu kaç kez çağırman gerekir?','Toplam sıfırdan başlar. for bu kez satır numaralarını gezer. x += 3 yazarsan x üç artar, sağdaki 3 yerine bir fonksiyonun cevabı da gelebilir.'],
  hint:'kara = 0 ile başla. for r in range(len(grid)): içinde kara += satir_kara(grid, r) yaz. En sonda, for ile aynı hizada return kara yaz.',
  why:'Büyük işi küçük bir fonksiyona bölersen her parçayı ayrı yazıp deneyebilirsin. satir_kara yerine for içine ikinci bir for da yazabilirdin, sonuç aynı olurdu.',
  more:'Fazla saydın. Her satırı yalnızca bir kez topla.',less:'Eksik saydın. return satırı for içinde kalmış olabilir. Toplamı = ile değil += ile büyüt.',
  done:'Isınma bitti. Kareleri okudun, haritayı ölçtün ve baştan sona gezdin. Sırada Piko’ya adaları öğretmek var.'}
];

// Mülakat: aynı çözüm, küçük yardımcı fonksiyonlar olmadan. İki parça ayrı yazılır, birleşir, sonunda baştan sona yazılır.
// from: başlangıç kodu, oyuncunun önceki aşamalarda yazdığı koddan kurulur. asks: aşama geçilince mülakatçının sorduğu sorular.
const blankWith=(...rows)=>rows.map(s=>'# '+s).join('\n')+'\n\n';
const loopCode=`def ada_say(grid):
    kara = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                kara += 1
    return kara`;
const spreadCode=`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)):
            if 0 <= a < m and 0 <= b < n and grid[a][b] == '1':
                grid[a][b] = '0'
                q.append((a, b))`;
const joinedCode=spreadCode+`

def ada_say(grid):
    ada = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1':
                ada += 1
                tara(grid, r, c)
    return ada`;
const seenCode=`from collections import deque

def tara(grid, r, c, gorulen):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    gorulen.add((r, c))
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)):
            if 0 <= a < m and 0 <= b < n and grid[a][b] == '1' and (a, b) not in gorulen:
                gorulen.add((a, b))
                q.append((a, b))

def ada_say(grid):
    ada = 0
    gorulen = set()
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == '1' and (r, c) not in gorulen:
                ada += 1
                tara(grid, r, c, gorulen)
    return ada`;
const wholeCode=`from collections import deque

def ada_say(grid):
    if not grid or not grid[0]:
        return 0
    m, n = len(grid), len(grid[0])
    ada = 0
    for r in range(m):
        for c in range(n):
            if grid[r][c] == '1':
                ada += 1
                grid[r][c] = '0'
                q = deque([(r, c)])
                while q:
                    x, y = q.popleft()
                    for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)):
                        if 0 <= a < m and 0 <= b < n and grid[a][b] == '1':
                            grid[a][b] = '0'
                            q.append((a, b))
    return ada`;
const stages=[
 {label:'gez',type:'1. cümle',title:'Her kareye bak',unit:'Kara',mapName:'Uzun ada',map:islandMap,cases:[...boxMaps,['Boş matris',[]]],expect:landTotal,uses:[],driver:'',signature:'ada_say(grid)',
  prompt:'Boş sayfadan yaz',desc:'Şimdilik adaları değil karaları say. Sayacı ada saymaya 3. aşamada çevireceksin.',
  starter:blankWith("Plan: her kareye bak, '1' olanları say.",'Fonksiyon: ada_say(grid)'),solution:loopCode,
  detail:'Çözümün iskeleti: iç içe iki <code>for</code>. Yardımcı fonksiyon yok. Bütün karalara uğra ve kaç tane olduğunu geri ver.',
  job:'Bütün kareleri gez ve kara sayısını döndür.',
  hints:['Haritanın her karesine uğramak için kaç döngü gerekir? Dıştaki neyi, içteki neyi gezer?','Dıştaki for satır numaralarını, içteki for sütun numaralarını range(len(...)) ile alır. İçeride kareye bakan bir if ve sayaç durur.'],
  hint:"kara = 0. for r in range(len(grid)): içinde for c in range(len(grid[0])): içinde if grid[r][c] == '1': ve kara += 1. En sonda return kara.",
  why:'Matris sorularının çoğu bu iki döngüyle başlar. Bunu düşünmeden yazabilirsen mülakatta aklın BFS’e kalır.',
  more:'Fazla saydın. Yalnızca \'1\' olan karede sayacı artır.',less:'Eksik saydın. return satırı döngülerin dışında, ilk for ile aynı hizada olmalı.',
  done:'İskelet hazır. Ama bu kod ada değil kara sayıyor. Sırada bir adayı tek seferde bitirmek var.',
  asks:[{q:'Bu kod neden ada sayısını vermiyor?',right:'Üç kareli bir adayı üç kez sayıyor',wrong:['Bazı kareleri atlıyor','Çapraz kareleri birleştiriyor'],why:'Her kara sayacı artırıyor. Bir adayı bir kez saymak için, ilk karesini bulunca kalanını işaretlemen gerekir.'}]},
 {label:'yayıl',type:'2. cümle · BFS',title:'Bir adayı tek seferde bitir',unit:'Kare',mapName:'Uzun ada',map:islandMap,cases:pathSteps[4].cases,expect:reached,uses:[],driver:tryScan,signature:'tara(grid, r, c)',
  prompt:'Dört satırlık planı koda çevir',desc:'Bu kez kara_mi ve komsular yok. Sınır kontrolünü ve dört yönü kendin yaz.',
  starter:`from collections import deque

`+blankWith('Fonksiyon: tara(grid, r, c)','1. İlk kareyi sıraya koy ve işaretle.','2. Sıra boşalana kadar baştaki kareyi al.','3. Dört komşusuna bak.','4. Komşu haritada ve karaysa işaretle, sıraya ekle.'),solution:spreadCode,
  detail:'<code>(r, c)</code> karesinden başla ve ona bağlı bütün karaları <code>\'0\'</code> yap. Kod sayfasındaki dört cümleyi sırayla koda çevir.',
  job:'<code>(r, c)</code> karesine bağlı bütün karaları işaretle.',
  hints:['Bir kareyi ne zaman işaretlemelisin: sıraya eklerken mi, sıradan alırken mi? Biri aynı kareyi sıraya birden çok kez sokar, hangisi?','Sıra bir deque, elemanları (satır, sütun) çiftleri. while sıra dolu oldukça döner, for dört konumu gezer, if önce sınırı sonra değeri sorar.'],
  hint:"q = deque([(r, c)]) ve grid[r][c] = '0' ile başla. while q: içinde x, y = q.popleft(). for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)): içinde 0 <= a < m and 0 <= b < n and grid[a][b] == '1' ise grid[a][b] = '0' ve q.append((a, b)).",
  why:'Bu fonksiyon altı adımda yazdığın parçaların tek yerde toplanmış hâli. Komşu, sınır, değer, işaret ve sıra: BFS bu beş şeyden oluşur.',
  more:'Başka bir adaya geçtin. Çapraz gitme ve komşunun \'1\' olduğunu kontrol et.',less:'Ada bitmeden durdun. Dört yönün hepsini yazdığından ve komşuyu sıraya eklediğinden emin ol.',
  done:'BFS’i yardımcı fonksiyon olmadan yazdın. Şimdi iki parçanı birleştir.',
  asks:[
   {q:"Komşuyu işaretleyen grid[a][b] = '0' satırını silersek ne olur?",right:'Yan yana kareler birbirini yeniden sıraya sokar, döngü bitmeyebilir',wrong:['Hiçbir şey değişmez, sıra zaten hatırlar','Yalnızca çapraz kareler atlanır'],why:'Sıra, içinden çıkan kareyi unutur. İşaret olmayınca iki komşu kare birbirini durmadan ekler.'},
   {q:'Kareyi sıradan alırken değil, sıraya eklerken neden işaretliyoruz?',right:'Aynı kare sıraya iki kez girmesin diye',wrong:['popleft() işaretli kareyi alamadığı için','Harita dışına çıkmamak için'],why:'Bir kareyi iki komşusu da görebilir. İlk gören işaretlemezse ikincisi onu tekrar ekler. Sonuç doğru kalır ama sıra gereksiz büyür.'}]},
 {label:'birleştir',type:'3. cümle',title:'İki parçanı birleştir',unit:'Ada',from:[1,0],uses:[],driver:'',signature:'ada_say(grid)',
  prompt:'Kendi kodunu değiştir',desc:'Yukarıda önceki iki aşamada yazdığın kod var. ada_say hâlâ karaları sayıyor.',
  starter:spreadCode+'\n\n'+loopCode,solution:joinedCode,
  detail:'İki fonksiyonu da sen yazdın. <code>ada_say</code> yeni bir kara bulunca adayı saysın ve hemen <code>tara</code> ile tamamını işaretlesin.',
  job:'Haritadaki ada sayısını döndür.',
  hints:['Sayaç her adada bir kez artmalı. Kalan karelerin yeniden sayılmasını hangi fonksiyonun önler?','if bloğunun içinde iki iş var: sayacı artırmak ve bulduğun kareden taramayı başlatmak. Yalnızca bir satır eksik.'],
  hint:'Sayacı artıran satırın altına, aynı girintide tara(grid, r, c) yaz.',
  why:'Dış döngü yeni ada bulur, tara o adayı bitirir. Döngü adanın diğer karelerine geldiğinde onlar artık \'0\' olduğu için atlanır.',
  done:'Çözümün tamamı bu. Mülakatçı şimdi büyük olasılıkla şunu sorar: “Ya haritamı değiştirmeni istemezsem?”',
  asks:[
   {q:'Zaman karmaşıklığı nedir? m satır, n sütun.',right:'O(m · n)',wrong:['O(m + n)','O((m · n)²)'],why:'İç içe while seni yanıltmasın. Her kare en fazla bir kez sıraya girer ve orada yalnızca dört komşusuna bakılır.'},
   {q:'popleft() yerine pop() yazarsak ada sayısı değişir mi?',right:'Hayır, yalnızca gezme sırası değişir',wrong:['Evet, bazı adalar atlanır','Evet, çapraz adalar birleşir'],why:'pop() son ekleneni alır, bu DFS olur. İki yol da adanın bütün karelerini gezer.'}]},
 {label:'koru',type:'Takip sorusu',title:'Haritayı değiştirmeden say',unit:'Ada',from:[2],uses:[],driver:'',signature:'ada_say(grid)',protect:true,
  prompt:'Kendi kodunu değiştir',desc:'Fonksiyon bitince grid ilk hâliyle aynı kalmalı.',
  starter:joinedCode,solution:seenCode,
  detail:'Mülakatçı girdinin değişmesini istemiyor. Kareye <code>\'0\'</code> yazmak yerine uğradığın konumları bir kümede (<code>set</code>) tut.',
  job:'Ada sayısını döndür, <code>grid</code> hiç değişmesin.',
  hints:['İşaret haritada durmazsa nerede durmalı? Aynı işaret bilgisini hem tara hem ada_say görmeli mi?','set() boş bir küme açar, .add(...) konum ekler, not in ile içinde olmadığını sorarsın. Kümeyi ada_say açsın ve tara fonksiyonuna dördüncü bilgi olarak versin.'],
  hint:"ada_say içinde gorulen = set() aç ve tara(grid, r, c, gorulen) çağır. tara içinde grid[...] = '0' yerine gorulen.add((a, b)) yaz. '1' sorduğun iki yere and (a, b) not in gorulen ekle, ada_say içinde bu (r, c) olur.",
  why:'Haritayı değiştirmek ek işaret belleği istemez ama çağıranın verisini bozar. Küme veriyi korur, en kötü durumda m · n konum tutar. Mülakatta bu seçimi sorman artı puandır.',
  done:'İki sürümü de biliyorsun. Son aşamada sayfa bomboş: baştan sona sen yazacaksın.',
  asks:[{q:'Kümenin en fazla kaç elemanı olur, yani ek bellek nedir?',right:'O(m · n)',wrong:['O(1)','O(m + n)'],why:'Haritanın tamamı karaysa her konum kümeye girer.'}]},
 {label:'baştan sona',type:'Mülakat',title:'Ada sayısını bul',unit:'Ada',uses:[],driver:'',signature:'ada_say(grid)',
  prompt:'Mülakattaymış gibi yaz',desc:'Önce planını sesli söyle, sonra yaz. Çalıştır’a basmadan kodunu küçük bir haritada elle izle.',
  starter:blankWith("2D matriste '1' kara, '0' su. Yatay ve dikey komşular aynı adadır.",'Ada sayısını döndüren ada_say(grid) fonksiyonunu yaz.'),solution:wholeCode,
  detail:'Google’da göreceğin soru bu. Hazır kod ve plan yok. Boş matrisi unutma. Tek fonksiyon da yazabilirsin, iki fonksiyon da.',
  job:'Haritadaki ada sayısını döndür.',
  hints:['Dört cümleyi hatırlıyor musun? Her kareye bak, … Devamını getirmeden kod yazma.','Önce iki for ve sayaç. Yeni kara bulunca BFS: sıra, işaret, while, dört komşu, sınır ve değer kontrolü. import satırı en üstte.'],
  hint:"Boş harita için return 0. İki for ile gez. grid[r][c] == '1' ise ada += 1, kareyi '0' yap, deque([(r, c)]) ile başla. while q: popleft() ile al, dört komşudan haritada ve '1' olanı '0' yapıp ekle. En sonda return ada.",
  why:'Mülakatta kod kadar anlatman da değerlendirilir. Önce soru sor, sonra planı söyle, sonra yaz, en sonda karmaşıklığı ve sınır durumlarını anlat.',
  done:'Baştan sona sen yazdın. Birkaç gün sonra ↺ ile sayfayı boşalt ve yeniden yaz. Kalıcı olan, ikinci ve üçüncü yazıştır.',
  asks:[
   {q:'Koda başlamadan önce mülakatçıya hangi soruyu sormalısın?',right:'Girdi matrisini değiştirebilir miyim?',wrong:['Adaların adı var mı?','Hangi değişken adlarını kullanayım?'],why:'Cevap kodunu değiştirir: izin varsa \'0\' yazarsın, yoksa küme kullanırsın. Matrisin boş olup olamayacağını da sorabilirsin.'},
   {q:'Neden özyinelemeli DFS yerine kuyruk kullandın?',right:'Büyük bir adada Python’un özyineleme sınırı aşılabilir',wrong:['Özyineleme çapraz kareleri de gezer','Özyineleme aynı adayı iki kez sayar'],why:'Python varsayılan olarak yaklaşık 1000 iç içe çağrıya izin verir. 100 × 100 bir ada bunu aşabilir. Kuyruk veya yığın listesinde bu sınır yoktur.'},
   {q:'Hangi küçük girdileri denersin?',right:'Boş matris, tek kare, çapraz iki kara',wrong:['Yalnızca çok büyük bir matris','Yalnızca örnekteki matris'],why:'Boş matris grid[0] okurken hata verdirir, tek kare döngü sınırlarını, çapraz kareler komşu tanımını dener.'}]}
];

// Kolay'da 2. aşama beşe bölünür: sıra, tek komşu, dört komşu, ekleme, tekrar. Her biri tek yeni fikir ekler.
// § ile biten satırlar önceki aşamadan gelir ve editörde soluk görünür.
const grow=code=>{
 const rows=wrapNotes(code).split('\n');
 return {starter:rows.map(s=>s.replace(/ §$/,'')).join('\n'),old:rows.filter(s=>s.endsWith(' §')).map(s=>s.slice(0,-2))};
};
const tryFirst=`# Bu bölüm tara fonksiyonunu ortadaki kareden başlatır.
def ada_say(grid):
    r, c = len(grid) // 2, len(grid[0]) // 2
    x, y = tara(grid, r, c)
    if x == r and y == c:
        return 1
    return 0`;
const tryCount=`# Bu bölüm tara fonksiyonunu ortadaki kareden başlatır.
def ada_say(grid):
    r, c = len(grid) // 2, len(grid[0]) // 2
    return tara(grid, r, c)`;
const tryWaiting=`# Bu bölüm bekleyen ve işaretli kareleri karşılaştırır.
def kara_say(grid):
    kara = 0
    for satir in grid:
        kara += satir.count('1')
    return kara

def ada_say(grid):
    r, c = len(grid) // 2, len(grid[0]) // 2
    once = kara_say(grid)
    bekleyen = tara(grid, r, c)
    isaretli = once - kara_say(grid) - 1
    if isaretli != len(bekleyen):
        return -1
    return isaretli`;
const oldRows='Soluk satırlar önceki aşamadan geliyor, onlara dokunma. ';
const spread=[
 {base:1,id:26,label:'sıra',type:'Yapılacaklar listesi',title:'İlk kareyi sıradan al',unit:'Kare',cases:middleMaps,expect:()=>1,driver:tryFirst,
  prompt:'Tek satır yaz',desc:'Sırayı bir yapılacaklar listesi gibi düşün: sona yazarsın, baştan alırsın.',
  detail:'Bu aşamada yalnızca ilk kareyi sıraya koyup geri alıyoruz. Piko o kareye gidecek ve duracak.',
  job:'Sıranın başındaki kareyi al ve döndür.',
  ...grow(`from collections import deque

def tara(grid, r, c):
    # q yapılacaklar listesi. İçinde tek iş var: ilk kare.
    q = deque([(r, c)])
    # Bu kareyi gördük diye işaretle.
    grid[r][c] = '0'
    # Sıradaki işi al: popleft() listenin başındakini çıkarır.
    x, y = ...
    # Şimdilik aldığın kareyi geri ver.
    return x, y`),
  solution:`from collections import deque

def tara(grid, r, c):
    q = deque([(r, c)])
    grid[r][c] = '0'
    x, y = q.popleft()
    return x, y`,
  hints:['Listenin adı ne? Hangi listeden bir iş alacaksın?','Listenin adını yaz, nokta koy, sonra popleft() çağır. Gelen konumun iki sayısı x ve y içine yerleşir.'],
  hint:'x, y = q.popleft() yaz.',why:'Piko birazdan birçok kare görecek ama aynı anda tek yere gidebilir. Sıra, sonra gidilecek kareleri unutmamasını sağlar.',
  more:'Yalnızca ilk kare alınmalı.',less:'Alınan kare ilk kare değil. x satır, y sütun olmalı.',
  done:'Piko sıradan ilk kareyi aldı ve oraya gitti. Şimdi yanına bakmayı öğrensin.',asks:null},
 {base:1,id:27,label:'tek komşu',type:'Sınır ve değer',title:'Yalnızca sağa bak',unit:'Kara',cases:middleMaps,expect:g=>+isLand(g,middle(g)[0],middle(g)[1]+1),driver:tryCount,
  prompt:'İki boşluk var',desc:oldRows+'Sağdaki kare haritada mı, sonra kara mı?',
  detail:'Bu aşamada yalnızca sağdaki kareye bakıyoruz. Önce haritada olup olmadığını, sonra kara olup olmadığını sor.',
  job:'Sağdaki komşu karaysa 1, değilse 0 döndür.',
  ...grow(`from collections import deque §

def tara(grid, r, c): §
    # Haritanın boyutu: m satır, n sütun.
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)]) §
    grid[r][c] = '0' §
    x, y = q.popleft() §
    komsu = 0
    # Sağdaki kare: satır aynı, sütun bir fazla.
    a, b = x, y + 1
    # Satır haritada mı? Bu hazır.
    if 0 <= a < m:
        # Sütun haritada mı? Aynısını b ve n ile yaz.
        if ...:
            # Artık okumak güvenli. Kara hangi karakterdi?
            if grid[a][b] == ...:
                komsu += 1
    return komsu`),
  solution:`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    x, y = q.popleft()
    komsu = 0
    a, b = x, y + 1
    if 0 <= a < m:
        if 0 <= b < n:
            if grid[a][b] == '1':
                komsu += 1
    return komsu`,
  hints:['Haritada n sütun varsa en küçük ve en büyük sütun numarası kaçtır?','Üstteki 0 <= a < m satırını örnek al, harfleri değiştir. Haritadaki değerler sayı değil karakterdir, tırnak ister.'],
  hint:"İlk boşluğa 0 <= b < n, ikincisine '1' yaz.",why:'Harita dışındaki bir kareyi okumak hata verir. Bu yüzden önce sınır, sonra değer sorulur.',
  more:'Olmayan bir kara saydın. Sütun sınırını ve \'1\' karşılaştırmasını kontrol et.',less:'Sağdaki karayı kaçırdın. Sınır 0’dan başlar ve n’den küçük olmalı. Kara \'1\' karakteridir.',
  done:'Piko sağına güvenle bakabiliyor. Aynı kontrol dört yön için de geçerli.',
  asks:[{q:'Neden önce sınıra, sonra değere bakıyoruz?',right:'Harita dışındaki kareyi okumak hata verebilir',wrong:['Değere bakmak daha yavaş','Sıra fark etmez, alışkanlık'],why:'grid[a][b] ancak a ve b haritadaysa güvenle okunur. Eksi numaralar ise hata vermeden listenin sonundan okur, bu daha da sinsidir.'}]},
 {base:1,id:28,label:'dört komşu',type:'Dört yön',title:'Dört yana bak',unit:'Kara',cases:middleMaps,expect:landNear,driver:tryCount,
  prompt:'İki yön eksik',desc:oldRows+'İki if aynı kaldı, yalnızca döngünün içine girdi.',
  detail:'Bu aşamada aynı kontrolü dört yön için yapıyoruz. Sağ ve alt hazır, sol ve üst konumlarını yaz.',
  job:'Dört komşudan kaçının kara olduğunu döndür.',
  ...grow(`from collections import deque §

def tara(grid, r, c): §
    m, n = len(grid), len(grid[0]) §
    q = deque([(r, c)]) §
    grid[r][c] = '0' §
    x, y = q.popleft() §
    komsu = 0 §
    # a, b sırayla sağ, sol, alt ve üst konumu alır.
    for a, b in ((x, y+1),
                 ...,  # sol: sütun bir azalır
                 (x+1, y),
                 ...):  # üst: satır bir azalır
        if 0 <= a < m and 0 <= b < n: §
            if grid[a][b] == '1': §
                komsu += 1 §
    return komsu §`),
  solution:`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    x, y = q.popleft()
    komsu = 0
    for a, b in ((x, y+1), (x, y-1),
                 (x+1, y), (x-1, y)):
        if 0 <= a < m and 0 <= b < n:
            if grid[a][b] == '1':
                komsu += 1
    return komsu`,
  hints:['Sağa giderken y bir arttı. Sola giderken hangi sayı değişir?','Her konum parantez içinde iki sayıdır: önce satır, sonra sütun. Solda yalnızca sütun, üstte yalnızca satır bir azalır.'],
  hint:'Sol için (x, y-1), üst için (x-1, y) yaz.',why:'Döngü olmasa aynı iki if satırını dört kez yazman gerekirdi. Burada yalnızca konum değişiyor.',
  more:'Fazla saydın. Aynı yönü iki kez yazmış olabilirsin.',less:'Bir yön eksik veya yanlış. Solda y, üstte x bir azalır.',
  done:'Piko dört yanını görüyor ama gördüklerini aklında tutmuyor. Sırada bu var.',asks:null},
 {base:1,id:29,label:'ekle',type:'İşaret ve sıra',title:'Gördüğün karayı listeye yaz',unit:'Bekleyen',cases:middleMaps,expect:landNear,driver:tryWaiting,
  prompt:'İki satır yaz',desc:oldRows+'Saymak yerine artık işaretliyor ve listeye ekliyoruz.',
  detail:'Bu aşamada gördüğümüz her karayı işaretleyip sıraya ekliyoruz. Piko yine tek tur bakıp duracak. Adanın kalanına ne olduğuna dikkat et.',
  job:'Kara komşuları işaretle, sıraya ekle ve sırayı döndür.',
  ...grow(`from collections import deque §

def tara(grid, r, c): §
    m, n = len(grid), len(grid[0]) §
    q = deque([(r, c)]) §
    grid[r][c] = '0' §
    x, y = q.popleft() §
    for a, b in ((x, y+1), (x, y-1), §
                 (x+1, y), (x-1, y)): §
        if 0 <= a < m and 0 <= b < n: §
            if grid[a][b] == '1': §
                # Bu komşuyu işaretle. İlk kareyi nasıl işaretlemiştik?
                ...
                # Listeye yaz. append tek şey alır: konumu parantezle ver.
                q.append(...)
    # Şimdilik bekleyenleri geri ver.
    return q`),
  solution:`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    x, y = q.popleft()
    for a, b in ((x, y+1), (x, y-1),
                 (x+1, y), (x-1, y)):
        if 0 <= a < m and 0 <= b < n:
            if grid[a][b] == '1':
                grid[a][b] = '0'
                q.append((a, b))
    return q`,
  hints:['Bu komşunun satırı ve sütunu hangi iki harfte duruyor?',"İşaretlemek, kareye '0' yazmaktır. İlk karede r ve c kullanılmıştı, burada komşunun harflerini kullan. append içine de aynı iki harfi parantezle ver."],
  hint:"İlk boşluğa grid[a][b] = '0' yaz. İkinci satır q.append((a, b)) olmalı.",why:'İşaret “bunu gördüm”, sıra “buna sonra gideceğim” demek. İkisi birlikte yapılır, yoksa kare ya unutulur ya da iki kez yazılır.',
  more:'Kara olmayan bir kareyi ekledin.',less:'İşaretlenen ve bekleyen kareler aynı olmalı. Her kara komşuyu hem işaretle hem sıraya ekle.',
  done:'Piko durdu, ama sırada hâlâ bekleyen kareler var! Onlara da gitmesi için tek bir satır eksik.',
  asks:[{q:'Piko neden adanın tamamını gezmedi?',right:'Sıradan yalnızca bir kare aldık',wrong:['Komşuları işaretlemedik','Harita sınırına geldi'],why:'Kareler sıraya yazıldı ama popleft() yalnızca bir kez çalıştı. Bekleyen kareleri almak için bu bölümün tekrarlanması gerekir.'}]},
 {base:1,id:12,label:'tekrarla',type:'BFS',title:'Liste bitene kadar sürdür',
  prompt:'Tek boşluk var',desc:oldRows+'Aynı satırlar bir while içine girdi, bu yüzden biraz sağa kaydılar.',
  detail:'Bu aşamada önceki satırları liste boşalana kadar tekrarlıyoruz. Bu kez Piko adanın tamamını gezecek.',
  ...grow(`from collections import deque §

def tara(grid, r, c): §
    m, n = len(grid), len(grid[0]) §
    q = deque([(r, c)]) §
    grid[r][c] = '0' §
    # Listede iş oldukça sürdür. Boş liste False sayılır.
    while ...:
        x, y = q.popleft() §
        for a, b in ((x, y+1), (x, y-1), §
                     (x+1, y), (x-1, y)): §
            if 0 <= a < m and 0 <= b < n: §
                if grid[a][b] == '1': §
                    grid[a][b] = '0' §
                    q.append((a, b)) §`),
  solution:`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x, y-1),
                     (x+1, y), (x-1, y)):
            if 0 <= a < m and 0 <= b < n:
                if grid[a][b] == '1':
                    grid[a][b] = '0'
                    q.append((a, b))`,
  hints:['Piko ne zaman durmalı? Hangi liste boşalınca iş biter?','while, koşul doğru oldukça döner. Dolu bir liste doğru, boş bir liste yanlış sayılır. Listenin adını yazman yeter.'],
  hint:'while q: yaz.',why:'Al, bak, işaretle, ekle, tekrarla. BFS bu kadar. Son iki aşamadaki fark tek satırdı: while.',
  done:'BFS’i parça parça kurdun: al, bak, işaretle, ekle, tekrarla. Şimdi bununla adaları say.'}
];

// Aynı çözüm üç zorlukta: Kolay'da yorumlu iskelet, Orta'da yalnızca plan, Zor'da yalnızca soru.
const easy=[
 {prompt:'Sarı satırları doldur',desc:'Her satırın üstündeki yorum ne yaptığını anlatır. Şimdilik adaları değil karaları say.',
  detail:'Çözümün iskeleti: iç içe iki <code>for</code>. Hazır satırları oku, üç noktaların yerine kodunu yaz.',
  starter:`# Görev: haritadaki bütün karaları say.
def ada_say(grid):
    # Sayaç sıfırdan başlar. Her kara bulunca artacak.
    kara = 0
    # len(grid) satır sayısıdır. r her turda bir sonraki satır numarasını alır.
    for r in range(len(grid)):
        # Aynısını sütunlar için yap: ilk satırda kaç kare var?
        for c in range(...):
            # grid[r][c] o anki karedir. '1' kara demek.
            if grid[r][c] == '1':
                # Bir kara buldun, sayaç bir artsın.
                ...
    # Bütün kareler bitti. Sonucu geri ver.
    return kara`},
 ...spread,
 {from:[5],prompt:'Sarı satırları doldur',desc:'Yukarıda önceki aşamada yazdığın tara duruyor. Aşağıdaki ada_say onu kullanacak.',
  detail:'Yeni bir kara bulunca adayı say ve hemen <code>tara</code> ile tamamını işaretle. Döngüler hazır.',
  tail:`# Görev: karaları değil, adaları say.
def ada_say(grid):
    # Artık her kara için değil, her ada için bir artacak.
    ada = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            # Hâlâ '1' ise bu kareye hiçbir ada taraması uğramadı: yeni ada.
            if grid[r][c] == '1':
                # Yeni adayı say.
                ...
                # Adanın kalanını işaretlet. Yukarıdaki tara fonksiyonunu çağır.
                ...
    return ada`},
 {from:null,prompt:'Sarı satırları doldur',desc:'Fonksiyon bitince grid ilk hâliyle aynı kalmalı. İşaretler gorulen kümesinde durur.',
  starter:`from collections import deque

# Görev: grid içine hiçbir şey yazmadan adaları say.
def tara(grid, r, c, gorulen):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    # Haritaya '0' yazmak yerine konumu kümeye ekle: gorulen.add((satır, sütun))
    ...
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x, y-1),
                     (x+1, y), (x-1, y)):
            # Kare artık hep '1' kalır. Bu yüzden kümede var mı diye de sorulur.
            if 0 <= a < m and 0 <= b < n:
                if grid[a][b] == '1' and (a, b) not in gorulen:
                    # Komşunun konumunu da kümeye koy.
                    ...
                    q.append((a, b))

def ada_say(grid):
    ada = 0
    # Boş bir küme aç: set(). İki fonksiyon da aynı kümeyi kullanacak.
    gorulen = ...
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            # Kara, ama daha önce uğranmamış olmalı.
            if grid[r][c] == '1' and (r, c) not in gorulen:
                ada += 1
                # tara dört bilgi ister. Sonuncusu küme.
                ...
    return ada`},
 {prompt:'Hepsi tek fonksiyonda',desc:'Bu kez boşluklar daha çok. Bitince seviyeyi Orta yap ve aynı kodu yalnızca plandan yaz.',
  detail:'Mülakatta göreceğin soru bu. Önceki aşamaların hepsi burada, tek fonksiyonun içinde.',
  done:'Bütün çözümü tamamladın. Şimdi Orta seviyede hazır satırlar olmadan, yalnızca plana bakarak yaz.',
  starter:`from collections import deque

# Görev: '1' kara, '0' su. Haritadaki ada sayısını döndür.
def ada_say(grid):
    # Harita boşsa bakılacak kare yok.
    if not grid or not grid[0]:
        return 0
    m, n = len(grid), len(grid[0])
    ada = 0
    # 1. cümle: her kareye bak.
    for r in range(m):
        for c in range(...):  # Sütun sayısı kaçtı?
            # 4. cümle: işaretli kareler '0' olduğu için burada atlanır.
            if grid[r][c] == '1':
                # 2. cümle: yeni bir ada buldun, say.
                ...
                # 3. cümle: adanın tamamını işaretle. Önce bu kareden başla.
                ...
                q = deque([(r, c)])
                while q:
                    # Sıranın başındaki kareyi çıkar.
                    x, y = ...
                    for a, b in ((x, y+1), (x, y-1),
                                 (x+1, y), (x-1, y)):
                        if 0 <= a < m and 0 <= b < n:
                            if grid[a][b] == '1':
                                # Komşuyu hemen işaretle.
                                ...
                                # Komşuyu sıraya ekle.
                                ...
    # Sonucu geri ver. Döngülerin dışında, ilk for ile aynı hizada.
    return ...`}
];
const medium=[{},{},{},{},{
 prompt:'Planı koda çevir',desc:'Dört cümle sayfada duruyor. Bitince Zor seviyede plan da olmadan yaz.',
 detail:'Hazır satır yok, yalnızca plan var. Boş matrisi unutma. Tek fonksiyon da yazabilirsin, iki fonksiyon da.',
 done:'Plandan bütün çözümü yazdın. Son basamak Zor seviye: sayfada yalnızca soru olacak.',
 starter:blankWith('Ada sayısını döndüren ada_say(grid) fonksiyonunu yaz.','1. Her kareye bak.','2. Kara bulursan sayacı bir artır.','3. O adanın tamamını BFS ile işaretle.','4. Devam et, işaretli kareleri atla.')}];
const hard=[
 {starter:blankWith('ada_say(grid): kara sayısını döndür.'),desc:'Plan yok. Şimdilik adaları değil karaları say.'},
 {starter:blankWith("tara(grid, r, c): (r, c) karesine bağlı bütün karaları '0' yap."),prompt:'Boş sayfadan yaz',desc:'Plan ve import satırı yok. Dört cümleyi önce sesli söyle, sonra yaz.',
  detail:'<code>(r, c)</code> karesinden başla ve ona bağlı bütün karaları <code>\'0\'</code> yap. Kuyruk veya yığın kullanabilirsin.'},
 {},
 {from:null,starter:blankWith('ada_say(grid): ada sayısını döndür. grid değişmesin.'),prompt:'Boş sayfadan yaz'},
 {}
];
/** interview[seviye][aşama]. from sıraları aynı seviyenin aşamalarını gösterir. base: Orta ve Zor'daki karşılığı. id: kayıt numarası. */
export const interview=[easy,medium,hard].map((rows,k)=>rows.map((own,i)=>{
 const base=own.base??(k||i<1?i:i-spread.length+1);
 return {...stages[base],id:11+k*5+base,...own,base,...(own.starter&&!own.old&&{starter:wrapNotes(own.starter)}),...(own.tail&&{tail:wrapNotes(own.tail)})};
}));
