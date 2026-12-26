// Öğrenme yolu: beş ısınma, sonra her zorlukta mülakat aşamaları.
// Her aşamanın sürücüsü, yazılan fonksiyonu ada_say(grid) içinden dener ve bir sayı döndürür.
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
const middleMaps=[['Sağda kara',['000','011','000']],['Solda kara',['000','110','000']],['Altta kara',['000','010','010']],['Üstte kara',['010','010','000']],['Yalnız çaprazlar',['101','010','101']],['Dört yan dolu',['111','111','111']],['Tek kare',['1']],['Uzun satır',['11111']]];
const islandMap=['0110000','0111000','0011100','0000110','1000000'];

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

const islandCases=[...middleMaps,['Üst kenar ve alt kenar',['010','010','010','000','010']],['Halka',['11100','10100','11100']],['Kıvrımlı ada',['11100','00100','00111','00001','11111']],['Ayrı adalar',['11011','00000','01110','00000','11011']]];


// id: kayıt numarası. 0–5 eskiden altı adımındı, yeniden kullanılmaz.
// Isınma: mülakat aşamalarından önceki beş küçük fonksiyon. Bazı satırlar hazırdır, yorumlar ne yapılacağını söyler.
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
 {label:'kara_say',type:'Bütün harita',title:'Haritada kaç kara var?',unit:'Kara',mapName:'Küçük koy',map:['0110','1100','0001'],cases:[...boxMaps,['Hepsi deniz',['000','000']],['Hepsi kara',['1111','1111','1111']]],expect:landTotal,uses:[3],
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
].map((s,i)=>({...s,id:6+i}));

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
const dfsSelfCode=`def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    if not (0 <= r < m and 0 <= c < n):
        return
    if grid[r][c] != '1':
        return
    grid[r][c] = '0'
    tara(grid, r, c + 1)
    tara(grid, r, c - 1)
    tara(grid, r + 1, c)
    tara(grid, r - 1, c)`;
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
 {label:'yayıl',type:'2. cümle · BFS',title:'Bir adayı tek seferde bitir',unit:'Kare',mapName:'Uzun ada',map:islandMap,cases:islandCases,expect:reached,uses:[],driver:tryScan,signature:'tara(grid, r, c)',
  prompt:'Dört satırlık planı koda çevir',desc:'Hazır fonksiyon yok. Sınır kontrolünü ve dört yönü kendin yaz.',
  starter:`from collections import deque

`+blankWith('Fonksiyon: tara(grid, r, c)','1. İlk kareyi sıraya koy ve işaretle.','2. Sıra boşalana kadar baştaki kareyi al.','3. Dört komşusuna bak.','4. Komşu haritada ve karaysa işaretle, sıraya ekle.'),solution:spreadCode,
  detail:'<code>(r, c)</code> karesinden başla ve ona bağlı bütün karaları <code>\'0\'</code> yap. Kod sayfasındaki dört cümleyi sırayla koda çevir.',
  job:'<code>(r, c)</code> karesine bağlı bütün karaları işaretle.',
  hints:['Bir kareyi ne zaman işaretlemelisin: sıraya eklerken mi, sıradan alırken mi? Biri aynı kareyi sıraya birden çok kez sokar, hangisi?','Sıra bir deque, elemanları (satır, sütun) çiftleri. while sıra dolu oldukça döner, for dört konumu gezer, if önce sınırı sonra değeri sorar.'],
  hint:"q = deque([(r, c)]) ve grid[r][c] = '0' ile başla. while q: içinde x, y = q.popleft(). for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)): içinde 0 <= a < m and 0 <= b < n and grid[a][b] == '1' ise grid[a][b] = '0' ve q.append((a, b)).",
  why:'Komşu, sınır, değer, işaret ve sıra: BFS bu beş şeyden oluşur. Bu fonksiyon çoğu matris sorusunda neredeyse aynı kalır.',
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
   {q:'İşaretler haritada duruyor. Yine de ek bellek kullanıyor muyuz?',right:'Evet, sıra bekleyen kareleri tutar',wrong:['Hayır, ek bellek sıfırdır','Evet, haritanın bir kopyası tutulur'],why:'Güvenli üst sınır O(m · n). Tamamı kara olan bir haritada sıra çok daha kısadır, köşeden başlayınca yaklaşık O(min(m, n)) olur.'},
   {q:'popleft() yerine pop() yazarsak ada sayısı değişir mi?',right:'Hayır, yalnızca gezme sırası değişir',wrong:['Evet, bazı adalar atlanır','Evet, çapraz adalar birleşir'],why:'pop() son ekleneni alır, bu DFS olur. İki yol da adanın bütün karelerini gezer.'}]},
 {label:'koru',type:'Takip sorusu',title:'Haritayı değiştirmeden say',unit:'Ada',from:[2],uses:[],driver:'',signature:'ada_say(grid)',protect:true,
  prompt:'Kendi kodunu değiştir',desc:'Fonksiyon bitince grid ilk hâliyle aynı kalmalı.',
  starter:joinedCode,solution:seenCode,
  detail:'Mülakatçı girdinin değişmesini istemiyor. Kareye <code>\'0\'</code> yazmak yerine uğradığın konumları bir kümede (<code>set</code>) tut.',
  job:'Ada sayısını döndür, <code>grid</code> hiç değişmesin.',
  hints:['İşaret haritada durmazsa nerede durmalı? Aynı işaret bilgisini hem tara hem ada_say görmeli mi?','set() boş bir küme açar, .add(...) konum ekler, not in ile içinde olmadığını sorarsın. Kümeyi ada_say açsın ve tara fonksiyonuna dördüncü bilgi olarak versin.'],
  hint:"ada_say içinde gorulen = set() aç ve tara(grid, r, c, gorulen) çağır. tara içinde grid[...] = '0' yerine gorulen.add((a, b)) yaz. '1' sorduğun iki yere and (a, b) not in gorulen ekle, ada_say içinde bu (r, c) olur.",
  why:'Haritayı değiştirmek ek işaret belleği istemez ama çağıranın verisini bozar. Küme veriyi korur, en kötü durumda m · n konum tutar. Mülakatta bu seçimi sorman artı puandır.',
  done:'İki sürümü de biliyorsun. Sırada aynı işi sıra olmadan, özyinelemeyle yapmak var.',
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
   {q:'Hangi küçük girdileri denersin?',right:'Boş matris, tek kare, çapraz iki kara',wrong:['Yalnızca çok büyük bir matris','Yalnızca örnekteki matris'],why:'Boş matris grid[0] okurken hata verdirir, tek kare döngü sınırlarını, çapraz kareler komşu tanımını dener.'}]},
 {label:'dfs',type:'Özyineleme',title:'Aynı adayı sıra olmadan bitir',unit:'Kare',mapName:'Uzun ada',map:islandMap,cases:islandCases,expect:reached,uses:[],driver:tryScan,signature:'tara(grid, r, c)',recursive:true,
  prompt:'Üç cümleyi koda çevir',desc:'Bu kez deque yok. Bekleyen kareleri Python’un çağrıları hatırlar.',
  starter:blankWith('Fonksiyon: tara(grid, r, c), kendini çağırır.','1. Harita dışındaysan veya kare kara değilse dur.','2. Kareyi işaretle.','3. Dört komşu için yine tara çağır.'),solution:dfsSelfCode,
  detail:'<code>(r, c)</code> karesine bağlı bütün karaları yine <code>\'0\'</code> yap. Sıra kullanma, <code>tara</code> kendini çağırsın.',
  job:'<code>(r, c)</code> karesine bağlı bütün karaları özyinelemeyle işaretle.',
  hints:['Piko bir kareye geldi. Hangi iki durumda hiçbir şey yapmadan geri dönmeli?','Önce iki durma koşulu, sonra işaret, en sonda dört çağrı gelir. İşareti çağrılardan sonraya bırakırsan iki kare birbirini sonsuza kadar çağırır.'],
  hint:"if not (0 <= r < m and 0 <= c < n): return ve if grid[r][c] != '1': return ile başla. Sonra grid[r][c] = '0'. En altta tara(grid, r, c + 1), tara(grid, r, c - 1), tara(grid, r + 1, c), tara(grid, r - 1, c).",
  why:'Buna özyinelemeli DFS denir. Piko bir yönde gidebildiği kadar gider, sıkışınca geldiği kareye döner. Kod kısa olduğu için mülakatta çok yazılır, ama derinlik sınırını da söylemen beklenir.',
  more:'Başka bir adaya geçtin. Çapraz gitme ve kare \'1\' değilse dur.',less:'Ada bitmeden durdun. Dört yönün hepsi için tara çağırdığından ve önce işaretleyip sonra çağırdığından emin ol.',
  done:'BFS’i de DFS’i de yazabiliyorsun. Son aşamada bütün çözümü baştan sona sen yazacaksın.',
  asks:[
   {q:'Bu kodda bekleyen kareler nerede duruyor?',right:'Python’un çağrı yığınında',wrong:['Hiçbir yerde, bu yüzden ek bellek sıfır','Haritadaki \'0\' karelerinde'],why:'Her çağrı, bitince nereye döneceğini hatırlar. Uzun bir adada iç içe çağrı sayısı O(m · n) olabilir.'},
   {q:'En kısa yolun adım sayısı sorulsaydı hangisini seçerdin?',right:'BFS, kareleri uzaklık sırasıyla gezer',wrong:['DFS, daha az satır yazılır','Fark etmez, ikisi de en kısa yolu bulur'],why:'BFS önce bir adım, sonra iki adım uzaktaki kareleri gezer. DFS bir kareye uzun yoldan ulaşabilir. Adaları saymak için ikisi de olur.'}]}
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
  done:'Piko sıradan ilk kareyi aldı ve oraya gitti. Şimdi yanına bakmayı öğrensin.',
  asks:[{q:'Neden düz liste ve pop(0) yerine deque kullanıyoruz?',right:'pop(0) kalan bütün elemanları kaydırır',wrong:['pop(0) listenin sonundan alır','Listeye konum çifti konamaz'],why:'Liste baştan eleman çıkarınca kalanları birer yer kaydırır, bu O(n) sürer. deque iki ucundan da sabit sürede alır.'}]},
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
  done:'Piko dört yanını görüyor ama gördüklerini aklında tutmuyor. Sırada bu var.',
  asks:[{q:'Mülakatçı “çaprazlar da komşu” derse kodda ne değişir?',right:'Döngüye dört konum daha eklenir',wrong:['Sınır kontrolü kalkar','Sıra yerine küme gerekir'],why:'Yalnızca komşu listesi büyür, kalan her şey aynı kalır. Başlamadan önce çaprazların sayılıp sayılmadığını sormak iyi bir sorudur.'}]},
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
  hint:"İlk boşluğa grid[a][b] = '0' yaz. İkinci satır q.append((a, b)) olmalı.",
  demo:[['İşaretlemezsen',['Piko A karesinde. Komşusu B kara, oraya gider.','B karesinde. Komşusu A hâlâ kara, geri döner.','A karesinde. Komşusu B hâlâ kara…','Hiç bitmez.']],['İşaretlersen',['Piko A karesini \'0\' yapar. Komşusu B kara, oraya gider.','B karesini \'0\' yapar. Komşusu A artık \'0\', oraya dönmez.','Gidecek kara kalmaz. Ada bitti.']]],
  why:'İşaret “bunu gördüm”, sıra “buna sonra gideceğim” demek. İkisi birlikte yapılır, yoksa kare ya unutulur ya da iki kez yazılır.',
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

// Köprü: Kolay ile Orta arasında hazır kod azalır. Önce sırala, sonra düzelt, sonra yalnızca yorumlardan yaz.
// shuffle: satırlar düğmelerle taşınır. syntax: Python yazım hatası verince gösterilecek ipucu.
const nestedCode=`from collections import deque

def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    q = deque([(r, c)])
    grid[r][c] = '0'
    while q:
        x, y = q.popleft()
        for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)):
            if 0 <= a < m and 0 <= b < n:
                if grid[a][b] == '1':
                    grid[a][b] = '0'
                    q.append((a, b))`;
const mixed=(code,head,order)=>{const rows=code.split('\n');return [...rows.slice(0,head),...order.map(i=>rows[head+i])].join('\n')};
const bridge=[
 {base:1,id:30,label:'sırala',type:'Köprü',title:'Karışan satırları sıraya koy',shuffle:true,solution:nestedCode,
  starter:mixed(nestedCode,3,[3,1,5,0,2,7,4,6,9,8]),old:nestedCode.split('\n').slice(0,3).filter(Boolean),
  prompt:'Satırları taşı',desc:'Bir satıra tıkla, sonra Yukarı ve Aşağı düğmeleriyle taşı. Klavyede Alt ile ↑ ve ↓ aynı işi yapar.',
  detail:'BFS’in bütün satırları burada, ama sıraları karışık. Girintiler doğru, yeni kod yazman gerekmiyor. Satırları taşı ve Piko’ya adayı bitirt.',
  hints:['Döngü başlamadan önce hangi üç şey hazır olmalı?','Girintiye bak. İki nokta ile biten satırın altına bir adım içerideki satır gelir. Önce hazırlık, sonra kareyi al, komşuları gez, sınırı sor, değeri sor.'],
  hint:'Sıra şöyle: m, n → q → ilk işaret → while → popleft → for → sınır → değer → işaret → append.',
  syntax:'Satırların yeri tutmuyor. İki nokta ile biten satırın hemen altında bir adım içerideki satır olmalı. Girinti sana sırayı söyler.',
  why:'Mülakatta satırları ezberden değil, mantık sırasıyla yazarsın: hazırla, al, bak, sor, işaretle, ekle. Sıra aklındaysa kod kendiliğinden gelir.',
  done:'Sırayı biliyorsun. Şimdi hata avına çık.',
  asks:[{q:'Hangi iki satırın yeri değişse de sonuç aynı kalır?',right:'Komşuyu işaretleyen ve sıraya ekleyen satırlar',wrong:['while ve popleft() satırları','Sınır ve değer kontrolleri'],why:'İkisi aynı if içinde art arda çalışır, arada başka kare işlenmez. Sınır ise hep değerden önce sorulur.'}]},
 {base:1,id:31,label:'hata bul',type:'Köprü',title:'Üç hatayı bul ve düzelt',solution:nestedCode,
  starter:wrapNotes(nestedCode.replace('def tara','# Bu kodda üç hata var. Çalıştır, mesajı oku, birini düzelt ve yeniden dene.\ndef tara')
   .replace('(x, y-1)','(x, y+1)').replace('0 <= b < n','0 <= b <= n').replace("                    grid[a][b] = '0'\n",'')),
  prompt:'Önce çalıştır',desc:'Hataları teker teker düzelt. Her düzeltmeden sonra yeniden çalıştır.',
  detail:'Bu BFS neredeyse doğru, ama içinde mülakatta sık yapılan üç hata var. Kodu çalıştır, Piko’nun nerede şaşırdığına bak ve düzelt.',
  hints:['Üç şeyi sırayla sor: Komşu haritada mı? Dört yön de var mı? Görülen kare işaretleniyor mu?','Bir hata sınır karşılaştırmasında, biri komşu listesinde. Üçüncüsü yanlış bir satır değil, eksik bir satır.'],
  hint:"0 <= b <= n yerine 0 <= b < n yaz. İkinci (x, y+1) aslında (x, y-1) olmalı. q.append((a, b)) satırının üstüne grid[a][b] = '0' ekle.",
  why:'Mülakatta kodun ilk seferde çalışmayabilir. Hatayı kendin bulup sakince düzeltmen, hatasız yazmak kadar değerlidir.',
  done:'Üç hatayı da buldun. Sınır, yön ve işaret: kendi kodunda da ilk bunlara bak.',
  asks:[{q:'Mülakatta kodun yanlış sonuç verdi. İlk ne yaparsın?',right:'Küçük bir haritada satır satır, sesli izlerim',wrong:['Kodu silip baştan yazarım','Satırları değiştirip şansımı denerim'],why:'Küçük bir örnek hatanın yerini gösterir. Sesli izlersen mülakatçı da nasıl düşündüğünü görür ve yardım edebilir.'}]},
 {base:1,id:32,label:'yorumdan',type:'Köprü',title:'Yalnızca yorumlardan yaz',solution:nestedCode,
  prompt:'Her yorumun altına bir satır',desc:'Hazır kod yok. Yorumların girintisi, yazacağın satırın girintisidir.',
  detail:'Aynı BFS’i bu kez sen yazacaksın. Her yorumun altına, aynı hizada bir satır kod yaz.',
  starter:`# deque’yi içeri al.

# tara(grid, r, c) fonksiyonunu başlat.
    # m satır, n sütun sayısı.
    # İlk kareyle bir sıra kur.
    # İlk kareyi işaretle.
    # Sırada kare oldukça sürdür.
        # Baştaki kareyi x, y olarak al.
        # Dört komşuyu a, b ile gez.
            # Komşu haritada mı?
                # Komşu kara mı?
                    # Komşuyu işaretle.
                    # Komşuyu sıraya ekle.
`,
  hints:['Hangi satırlar iki nokta ile biter? Onların altı hep bir adım içeridedir.','İki nokta ile biten beş satır var: def, while, for ve iki if. Kalanlar tek satırlık işler: boyut, sıra, işaret, popleft, işaret, append.'],
  why:'Orta seviyede yalnızca dört cümlelik bir plan olacak. Burada her satırın amacı yazılı, sen yalnızca Python’a çeviriyorsun.',
  done:'Hazır satır olmadan bütün BFS’i yazdın. Son köprüde aynı işi sıra olmadan yap.',
  asks:[{q:'Koddan önce yorum satırlarını yazmak mülakatta ne kazandırır?',right:'Planım görünür, yanlışsa erken düzeltilir',wrong:['Kod daha hızlı çalışır','Karmaşıklığı söylemem gerekmez'],why:'Mülakatçı planı kod yazılmadan görür. Takılırsan da hangi parçanın eksik olduğunu bilirsin.'}]},
 {base:5,id:33,type:'Köprü · Özyineleme',prompt:'Beş boşluk var',
  detail:'<code>tara</code> bu kez kendini çağırıyor. Piko bir kareyi işaretler, sonra aynı işi dört komşusu için ister. Durması gereken yeri sen söyle.',
  done:'Köprüyü geçtin: BFS’i ve DFS’i hazır satır olmadan kurabiliyorsun. Orta seviyede yalnızca plan olacak.',
  starter:wrapNotes(`# Görev: adayı sıra kullanmadan işaretle. tara kendini çağırır.
def tara(grid, r, c):
    m, n = len(grid), len(grid[0])
    # Harita dışına çıktıysan dur, geri dön.
    if not (0 <= r < m and 0 <= c < n):
        return
    # Deniz veya işaretli kareyse de dur. Kara hangi karakterdi?
    if grid[r][c] != ...:
        return
    # Önce bu kareyi işaretle.
    ...
    # Sonra aynı işi dört komşu için yap. Sağ hazır.
    tara(grid, r, c + 1)
    ...  # Sol komşu için tara çağır
    ...  # Alt komşu için tara çağır
    ...  # Üst komşu için tara çağır`)}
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
  done:'İki sürümü de biliyorsun. Şimdi hepsini tek fonksiyonda topla.',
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
 {prompt:'Hepsi tek fonksiyonda',desc:'Bu kez boşluklar daha çok. Önceki aşamalarda hepsini bir kez yazdın.',
  detail:'Mülakatta göreceğin soru bu. Önceki aşamaların hepsi burada, tek fonksiyonun içinde.',
  done:'Bütün çözümü tamamladın. Sırada dört köprü aşaması var. Hazır satırlar azalacak, Orta seviyeye böyle geçeceksin.',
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
    return ...`},
 ...bridge
];
const medium=[{},{},{},{},{base:5,id:34},{
 base:4,prompt:'Planı koda çevir',desc:'Dört cümle sayfada duruyor. Bitince Zor seviyede plan da olmadan yaz.',
 detail:'Hazır satır yok, yalnızca plan var. Boş matrisi unutma. Tek fonksiyon da yazabilirsin, iki fonksiyon da.',
 done:'Plandan bütün çözümü yazdın. Son basamak Zor seviye: sayfada yalnızca soru olacak.',
 starter:blankWith('Ada sayısını döndüren ada_say(grid) fonksiyonunu yaz.','1. Her kareye bak.','2. Kara bulursan sayacı bir artır.','3. O adanın tamamını BFS ile işaretle.','4. Devam et, işaretli kareleri atla.')}];
const hard=[
 {starter:blankWith('ada_say(grid): kara sayısını döndür.'),desc:'Plan yok. Şimdilik adaları değil karaları say.'},
 {starter:blankWith("tara(grid, r, c): (r, c) karesine bağlı bütün karaları '0' yap."),prompt:'Boş sayfadan yaz',desc:'Plan ve import satırı yok. Dört cümleyi önce sesli söyle, sonra yaz.',
  detail:'<code>(r, c)</code> karesinden başla ve ona bağlı bütün karaları <code>\'0\'</code> yap. Kuyruk veya yığın kullanabilirsin.'},
 {},
 {from:null,starter:blankWith('ada_say(grid): ada sayısını döndür. grid değişmesin.'),prompt:'Boş sayfadan yaz'},
 {base:5,id:35,starter:blankWith("tara(grid, r, c): bağlı karaları özyinelemeyle '0' yap."),prompt:'Boş sayfadan yaz',desc:'Plan yok. Önce ne zaman duracağını söyle, sonra yaz.'},
 {base:4}
];
/** interview[seviye][aşama]. from sıraları aynı seviyenin aşamalarını gösterir. base: Orta ve Zor'daki karşılığı. id: kayıt numarası. */
export const interview=[easy,medium,hard].map((rows,k)=>rows.map((own,i)=>{
 const base=own.base??(k||i<1?i:i-spread.length+1);
 return {...stages[base],id:11+k*5+base,...own,base,...(own.starter&&!own.old&&{starter:wrapNotes(own.starter)}),...(own.tail&&{tail:wrapNotes(own.tail)})};
}));
