# Ada Avı

[**Oyunu tarayıcıda aç**](https://tahircivann.github.io/ada-avi/)

Piko ile 3B haritada birbirine bağlı kara gruplarını say. Bir hücreden yalnızca yukarı, aşağı, sağa ve sola ilerleyebilirsin. Köşeden temas eden iki kare ayrı kalır.

## Oyun modları

- **Kod atölyesi** — Python çözümünü yaz, testleri çalıştır ve kodunun haritada yaptığı değişiklikleri adım adım izle.
- **Keşif** — Aynı haritada BFS kuyruğunu ve DFS yığınını karşılaştır. Python satırlarına tıklayarak açıklamalarını oku.
- **Pilot** — Bir sonraki hücreyi kendin seç ve Piko'yu yönlendir.

## tara fonksiyonunu parça parça öğren

Python'a yeni başlıyorsan önce **Isınma**: beş küçük fonksiyonu tamamlarsın. Üstteki örnek aynı yazımı başka bir problemde gösterir, yorumlar her satırın işini söyler. Geçince **Şimdi sen yaz** ile boş sayfadan yazabilirsin.

1. `kare_oku` — `grid[r][c]` ile bir kareyi oku.
2. `satir_say` — `len(grid)` ile satırları say.
3. `sutun_say` — `len(grid[0])` ile sütunları say.
4. `satir_kara` — bir satırı `for` ile gez ve karaları say.
5. `kara_say` — yazdığın fonksiyonu kullanıp bütün haritayı say.

**6 adım** düğmesi ısınmayı atlar, **Isınma** düğmesi geri getirir.

Kolay seviyenin ilk görevi altı kısa adımdan oluşur. Her adımda tek bir fikri yazarsın:

1. `kara_mi` — önce sınırı, sonra değeri kontrol et.
2. `isaretle` — aynı kareyi iki kez sayma.
3. `komsular` — dört yönü üret.
4. **İlk tur** — yalnızca ilk karenin yanındaki karaları işaretle. Piko adanın ortasında durur.
5. **Kuyruk** — bekleyen kareleri sıraya koy ve adayı bitir. Bu, BFS algoritmasıdır.
6. `ada_say` — parçaları birleştir ve adaları say.

Kod yazarken editörün altında, üzerinde durduğun satırın ne işe yaradığı o haritanın sayılarıyla yazar. `len(...)` geçen satırlarda haritanın kenarında satır ve sütun sayısı görünür. Oynatırken harita kenarındaki `r = 1` gibi etiketler Piko'nun hangi değişkenlere göre durduğunu, alttaki cümle neden hareket ettiğini anlatır.

Geçtiğin adımın kodu sonraki adımda `hazir.py` dosyasına girer. Altıncı adımdan sonra **Klasik** düğmesi, kodunu kaynaklarda göreceğin kısa sürümle yan yana gösterir.

Geçtiğin her adımı **Şimdi sen yaz** ile boş sayfadan yeniden yazabilirsin. İlk kodun değişmez. **İpucu** üç basamaktır: önce bir soru, sonra gereken parça, en son kod. **Yolculuğum** denemelerini, ilk kodunla son kodunun farkını, düzelttiğin hataları ve ne kadar yardım aldığını gösterir. Günlük yalnızca tarayıcında durur.

## Mülakat sorusunu baştan sona yaz

**Mülakat** düğmesi aynı problemi (Number of Islands) yardımcı fonksiyonlar olmadan aşama aşama kurdurur:

1. **Gez** — iç içe iki döngüyle karaları say.
2. **Yayıl** — bir adayı BFS ile bitir.
3. **Birleştir** — önceki kodunu ada sayan çözüme çevir.
4. **Koru** — girdi matrisini değiştirmeden, `set` ile çöz.
5. **Baştan sona** — bütün çözümü yaz.

Aynı çözüm üç zorlukta durur. Kolay'da **Yayıl** beş küçük aşamaya bölünür (sıra, tek komşu, dört komşu, ekle, tekrarla). Her biri tek yeni fikir ekler, önceki satırlar soluk görünür. Kolay'da satırların çoğu hazırdır ve yorumlar her birini açıklar, sen boşlukları doldurursun. Orta'da yalnızca plan, Zor'da yalnızca soru vardır. Her seviyenin kodu ayrı saklanır.

Geçtiğin her aşamada **Mülakatçı soruyor** karmaşıklık, işaretleme zamanı, özyineleme sınırı ve sınır durumları gibi konularda sorular sorar.

## Kendi kodunu adım adım dene

1. **Kolay** seviyesinin altıncı adımında ilk sarı `...` işaretini seç ve sayacı bir artıran satırı yaz. İkinci boşluğu şimdilik olduğu gibi bırak.
2. **Çalıştır** kalan boşluğu hatırlatır. **Böyle çalıştır** ile Piko'yu izle veya **Sonucu gör** ile kaydın sonuna git. Sayaç neden ada sayısından büyük çıktı?
3. Aynı grup ikinci kez sayıldıysa **Çift sayımı bul** düğmesi seni sayacın yeniden arttığı adıma götürür. Bu özellik `return` ile döndürdüğün sayacı ve izlenebilen hücre konumlarını kullanır.
4. **Düzenle** ile koduna dön. Bu kez bağlı karaları işaretle ve **Çalıştır** ile tüm testleri yeniden dene.

**Çalıştır** kodunu test eder ve ekrandaki haritada oynatır. Piko kodunun gezdiği karelere gider. Bir komşuya bakarken Piko'dan o kareye ışık uzanır. Balon, olayın geçtiği karenin yanında denizi, karayı, işareti, harita sınırını ve hatayı gösterir. Hazır fonksiyon ilk adada ayrıntılı, sonrakilerde hızlı oynar. **1×** düğmesi hızı değiştirir.

**Adım adım** Python kodunu çalıştırır ve kaydı kendi kodundaki ilk çalışan satırda durdurur. ← ve → ile olayları gez: bak, karar ver, işaretle, sıraya ekle, git. **Satır satır göster** aradaki satırları da açar. **Değişime git** ile bir sonraki harita, sayaç veya kuyruk değişimini bul. **Kendi satırıma git** ile hazır fonksiyonun kalan adımlarını atla. **Çıktı** sekmesi bulunduğun adıma kadar yazdırdığın değerleri gösterir.

Her testin ilk 2.400 adımı kayda girer. Python, tek bir test 26.000 satır çalıştırdığında döngü kontrolü için durur. Değişkenlerine istediğin adı verebilirsin. Harita sayacı, konumu, kuyruğu ve ziyaret kümesini koddaki kullanımlarından tanır. Tanıyamazsa kodun yine test edilir.

## Zorluk seviyeleri

| Seviye | Kod görevi | Test sayısı | Pilot ipuçları |
| --- | --- | ---: | --- |
| Kolay | Sarı satırları tamamla | 7–12 | Sınırsız |
| Orta | Döngüleri ve komşu kontrollerini yaz | 16 | Uçuş başına 2 |
| Zor | Çözümü sıfırdan yaz ve girdiyi koru | 20 | Yok |

İlk denemede yalnızca ada sayacını artır. Sonra bağlı hücreleri işaretleyen fonksiyonu çağır ve sonucu karşılaştır. Aynı yöntemi bir görüntüde kusur kümelerini, depoda birbirinden kopuk koridorları ve haritada orman parçalarını saymak için dene.

## Çevrimdışı kullanım

`index.html` dosyasını indirip güncel bir tarayıcıda açabilirsin. 3B görünüm WebGL 2, kod atölyesi tarayıcıya gömülü Python 3.12 kullanır. Kod taslakları ve ilerleme, açtığın adrese göre tarayıcıda yerel olarak saklanır.

Oyun Three.js, Pyodide, CPython, Manrope ve IBM Plex Mono kullanır. Lisans metinleri `index.html` içinde yer alır.

## Geliştirme

`index.html` derlenmiş çıktıdır, doğrudan düzenleme. Kaynaklar `src/` altında durur. Node.js 18 veya üstüyle:

```bash
npm install
npm run build
```

Testler kurulu Chrome ve Python 3.12 ile çalışır:

```bash
npm test
```

`npm run check`, commit edilen `index.html` dosyasının `src/` ile aynı olduğunu denetler. GitHub Actions her pull request'te ikisini de çalıştırır.
