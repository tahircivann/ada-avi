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
