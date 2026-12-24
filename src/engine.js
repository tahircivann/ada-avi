export const levels=[
 {name:'Mercan Koyu',grid:['1110011','1100111','0100001','0001100','0011100'],
 quiz:['Çaprazdaki kara aynı adada mı?','Yalnızca köşeleri birbirine değen iki kare düşün.',['Evet','Hayır'],1,'Yukarı, aşağı, sağ ve sol komşular bağlanır. Köşeden geçiş yok.']},
 {name:'İkiz Resifler',grid:['11000101','01101010','10001100','01100011','01100110'],
 quiz:['Bir hücreyi ne zaman işaretlersin?','İki farklı komşu aynı kareye ulaşabilir.',['Eklerken','Çıkarırken'],0,'Eklerken işaretlemek, aynı hücrenin iki kez sıraya girmesini önler.']},
 {name:'Yılan Geçidi',grid:['1111111','0000001','1111101','1000101','1010001','1011111'],
 quiz:['Çok uzun bir adada hangisi riskli?','Python’da her özyinelemeli çağrı, çağrı derinliğini artırır.',['Döngü','Özyineleme'],1,'Özyinelemeli DFS derinlik sınırını aşabilir. Burada açık bir yığın veya kuyruk kullanıyoruz.']},
 {name:'Kayıp Lagün',grid:['11111111','10000001','10111001','10101001','10000101','11111111'],
 quiz:['Bu kodun zaman karmaşıklığı ne?','m satır, n sütun var. Her hücre en fazla dört komşuya bakar.',['O(m+n)','O(m×n)'],1,'Satır taraması m×n hücreye bakar. Her kara bir kez işlenir. Toplam süre O(m×n).']},
 {name:'Fırtına Burnu',grid:['11001110','01101010','00111001','01000111','11010100','00111011'],
 quiz:['grid = grid[:] yeterli mi?','Ziyaret sırasında grid[r][c] değişiyor. Girdiyi korumak istiyoruz.',['Evet','Hayır'],1,'Dış listenin kopyası aynı satırları paylaşır. Her satırı ayrı ayrı kopyala.']}
];
export const fmt=i=>'('+i.join(', ')+')';
export const coord=(i,n)=>i<0?'—':fmt([Math.floor(i/n),i%n]);
export const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
export function source(dfs,protect){
 const q=dfs?'yigin':'kuyruk';
 const rows=[];
 const add=(id,s,tip)=>rows.push({id,s,tip});
 if(!dfs)add('lib','from collections import deque','deque iki uçtan da sabit zamanda ekleme ve çıkarma yapar. BFS için soldan çıkaracağız.');
 add('dirs','YON = [(0,1), (1,0), (0,-1), (-1,0)]','Sağ, aşağı, sol ve yukarı. İlk sayı satırın, ikinci sayı sütunun değişimidir. Çapraz yok.');
 add('fn','def ada_say(grid):','Girdi, her satırı değiştirilebilir bir liste olan dikdörtgen bir matristir. Hücreler karakterdir.');
 add('guard','    if not grid or not grid[0]:','Önce boş matrisi kontrol et. Python ilk koşul doğruysa ikinciye bakmaz. Böylece boş listeye indeksle erişilmez.');
 add('empty','        return 0','Hiç hücre yoksa hiç ada yoktur.');
 add('size','    m, n = len(grid), len(grid[0])','m satır sayısı, n sütun sayısı. İndeksler sıfırdan başlar.');
 if(protect)add('copy','    grid = [row[:] for row in grid]','Her satırı ayrı kopyala. Ziyaretler yalnızca bu kopyayı değiştirir. Ek alan O(m×n).');
 add('init','    ada = 0','Bağlı kara gruplarını sayan değişkenimiz sıfırdan başlar.');
 add('helper','    def kara(r, c):','Bu yardımcı fonksiyon hem ana taramada hem de komşu ararken kullanılır.');
 add('bounds','        return (0 <= r < m and 0 <= c < n','Önce sınırlar kontrol edilir. Örneğin r = −1 Python’da son satıra giderdi. Bu koşul onu engeller.');
 add('land',"                and grid[r][c] == '1')","Yalnızca haritadaki '1' karakteri yeni bir karadır. Ziyaret edilmiş karalar da su gibi '0' olur.");
 add('rows','    for r in range(m):','Dış döngü satırları 0’dan m−1’e kadar gezer.');
 add('cols','        for c in range(n):','İç döngü o satırdaki sütunları soldan sağa tarar.');
 add('test','            if not kara(r, c): continue','Su veya işaretlenmiş karada yeni arama başlatma. continue ile sıradaki hücreye geç.');
 add('count','            ada += 1','Tarama işaretlenmemiş bir karaya ulaştı. Önceki adaların tüm hücreleri zaten işaretlendiği için bu yeni bir ada.');
 add('mark',"            grid[r][c] = '0'","Bu başlangıç hücresini hemen '0' yap. Böylece komşular onu geri eklemez.");
 add('seed',dfs?'            yigin = [(r, c)]':'            kuyruk = deque([(r, c)])',dfs?'İlk konumu bir Python listesine koy. Listeyi yığın gibi kullanacağız.':'Yeni adanın ilk konumuyla bir çift uçlu kuyruk başlat.');
 add('while','            while '+q+':','Bekleyen hücreler bitene kadar aynı adada kal. Yapı boşalınca satır taramasına dön.');
 add('pop',dfs?'                x, y = yigin.pop()':'                x, y = kuyruk.popleft()',dfs?'DFS son ekleneni sağ uçtan çıkarır. Bir dalı derinlemesine takip eder.':'BFS ilk ekleneni sol uçtan çıkarır. Başlangıca yakın hücreleri önce işler.');
 add('loop','                for dr, dc in YON:','Bu hücrenin dört kenarını sırayla kontrol et. Her komşuda bir kez döner.');
 add('neighbor','                    a, b = x+dr, y+dc','İşlenen (x,y) noktasına yönü ekleyerek aday komşunun konumunu bul.');
 add('check','                    if kara(a, b):','Komşu içeride mi ve hâlâ kara mı? Bu iki koşul sağlanırsa sıraya ekle.');
 add('visit',"                        grid[a][b] = '0'","Komşuyu hemen işaretle. Aynı komşuya başka bir yönden ulaşılırsa tekrar sıraya giremez.");
 add('push','                        '+q+'.append((a, b))','append hücreyi sağ uca ekler. BFS soldan, DFS sağdan çıkarır.');
 add('return','    return ada','Tüm harita tarandı. Her bağlı grup için bir kez artırılan ada sayısını döndür.');
 return rows;
}
export function generate(grid,dfs=false,protect=true){
 const m=grid.length,n=grid[0]?.length||0, base=grid.join(''), work=base.split(''), total=work.filter(c=>c==='1').length;
 const events=[], q=[], order=[], roots=[],seen=[];
 let count=0,current=-1,focus=-1,scan=-1,neighbor=null;
 const name=dfs?'Yığın':'Kuyruk', to=dfs?'yığına':'kuyruğa',from=dfs?'yığından':'kuyruktan';
 const p=i=>coord(i,n);
 function save(id,title,text,kind='İz sür',type='setup',delay=1){
  events.push({id,title,text,kind,type,delay,current,focus,count,scan,neighbor,q:q.slice(),order:order.slice(),roots:roots.slice(),seen:seen.slice()});
 }
 function mark(i){work[i]='0';seen.push(i)}
 save('fn','Haritayı keşfet','Kara hücrelerini kenarlarından birbirine bağla.','Başlangıç');
 save('guard',m&&n?'Harita dolu':'Hücre yok',m&&n?'En az bir satır ve bir sütun var. Taramaya geçebiliriz.':'Boş bir matriste hiçbir ada olamaz.','Girdi kontrolü');
 if(!m||!n){save('empty','Ada sayısı 0','Henüz ilk satıra erişmeden boş girdiyi yakaladık.','Sonuç','done');return {events,order,count,total,m,n,base};}
 save('size',m+' satır, '+n+' sütun','Konumları <b>(satır, sütun)</b> diye oku. Sol üst köşe (0, 0).','Girdi kontrolü');
 if(protect)save('copy','Matrisin bir kopyasını aldık','Her satır ayrı kopyalandı. İlk haritan değişmeden kalacak.','Girdiyi koru');
 save('init','Sayaç sıfırdan başlıyor','Her yeni kara grubunda <b>ada</b> sayısını bir artıracağız.','Hazırlık');
 let quiz2=-1,quiz3=-1;
 for(let r=0;r<m;r++)for(let c=0;c<n;c++){
   const i=r*n+c;
   current=-1;focus=i;scan=i;neighbor=null;
   const land=work[i]==='1';
   save('test',p(i)+(land?' yeni kara':base[i]==='1'?' zaten işaretli':' su'),land?'Bu hücre hâlâ <b>\'1\'</b>. Yeni bir ada bulduk.':base[i]==='1'?'Buraya adayı gezerken geldik. Sayacı tekrar artırma.':'Değer <b>\'0\'</b>. Bir sonraki hücreye geç.','Satır taraması','scan',land?1:.4);
   if(!land)continue;
   count++;roots.push(i);
   save('count',count+'. adayı bulduk!', 'Sayaç <b>'+ (count-1)+' → '+count+'</b>. Şimdi bu karaya bağlı tüm hücreleri bulacağız.','Yeni ada','island',1.45);
   mark(i);
   save('mark',p(i)+" işaretlendi","<b>'1' → '0'</b> · Bir komşu geri dönerse bu hücreyi tekrar eklemez.",'Ziyaret','mark');
   q.push(i);
   save('seed',name+' hazır','Başlangıç hücresi <b>'+p(i)+'</b> '+to+' eklendi.',name,'seed');
   while(q.length){
    if(q.length>1&&quiz2<0){
     focus=current;
     save('while', name+' boş değil', 'Sırada '+q.length+' hücre var. Hangisini çıkaracağımızı veri yapısı belirler.', name, 'choose');
     quiz2=events.length-1;
    }
    neighbor=null;current=dfs?q.pop():q.shift();focus=current;order.push(current);
    const x=Math.floor(current/n),y=current%n;
    save('pop',p(current)+' '+from+' çıktı', (dfs?'Son ekleneni sağdan':'İlk ekleneni soldan')+' aldık. Şimdi dört komşusuna bakacağız.',dfs?'DFS · Son giren, ilk çıkar':'BFS · İlk giren, ilk çıkar','pop',1.2);
    dirs.forEach(([dr,dc],k)=>{
     const a=x+dr,b=y+dc,j=a*n+b,valid=a>=0&&b>=0&&a<m&&b<n;
     focus=valid?j:-1;neighbor=[a,b];
     const direction=['Sağ','Alt','Sol','Üst'][k];
     const land=valid&&work[j]==='1';
     const why=!valid?'Haritanın dışında. Matrise erişmeden geç.':land?'İşaretlenmemiş kara. Aynı adaya bağlı.':base[j]==='1'?'Zaten ziyaret edildi. Yeniden ekleme.':'Burası su. Bu yönde ilerleyemeyiz.';
     save('check',direction+' komşu '+fmt([a,b]),why,'Komşu kontrolü · '+(k+1)+'/4','check',land?.75:.34);
     if(!land)return;
     mark(j);
     save('visit',p(j)+" işaretlendi","<b>'1' → '0'</b> · Komşu aynı adada olduğu için sayaç "+count+" kalır.",'Ziyaret','visit',.95);
     q.push(j);
     save('push',p(j)+' '+to+' eklendi','Sağ uca ekledik. '+name+' içinde <b>'+q.length+'</b> hücre bekliyor.',name,'push',.85);
    });
   }
   focus=current=-1;neighbor=null;
   save('while',count+'. ada tamamlandı',name+' boş. Bu adanın tamamı işaretlendi. Satır taramasına dön.','Keşif tamam','clear',1.35);
   if(quiz3<0&&quiz2>=0)quiz3=events.length-1;
 }
 current=focus=-1;
 save('return','Toplam '+count+' ada bulduk!',total+' kara hücresinin her biri yalnızca bir kez işlendi.','Sonuç','done');
 return {events,order,count,total,m,n,base,quiz2,quiz3};
}
