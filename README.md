# Ada Avı

[**Oyunu tarayıcıda aç**](https://tahircivann.github.io/ada-avi/)

Piko ile 3B haritada birbirine bağlı kara gruplarını say. Bir hücreden yalnızca yukarı, aşağı, sağa ve sola ilerleyebilirsin. Köşeden temas eden iki kare ayrı kalır.

## Oyun modları

- **Kod atölyesi** — Python çözümünü yaz, testleri çalıştır ve kodunun haritada yaptığı değişiklikleri adım adım izle.
- **Keşif** — Aynı haritada BFS kuyruğunu ve DFS yığınını karşılaştır. Python satırlarına tıklayarak açıklamalarını oku.
- **Pilot** — Bir sonraki hücreyi kendin seç ve Piko'yu yönlendir.

## Zorluk seviyeleri

| Seviye | Kod görevi | Test sayısı | Pilot ipuçları |
| --- | --- | ---: | --- |
| Kolay | Sarı satırları tamamla | 12 | Sınırsız |
| Orta | Döngüleri ve komşu kontrollerini yaz | 16 | Uçuş başına 2 |
| Zor | Çözümü sıfırdan yaz ve girdiyi koru | 20 | Yok |

İlk denemede yalnızca ada sayacını artır. Sonra bağlı hücreleri işaretleyen fonksiyonu çağır ve sonucu karşılaştır. Aynı yöntemi bir görüntüde kusur kümelerini, depoda birbirinden kopuk koridorları ve haritada orman parçalarını saymak için dene.

## Çevrimdışı kullanım

`index.html` dosyasını indirip güncel bir tarayıcıda açabilirsin. 3B görünüm WebGL 2, kod atölyesi tarayıcıya gömülü Python 3.12 kullanır. Kod taslakları ve ilerleme, açtığın adrese göre tarayıcıda yerel olarak saklanır.

Oyun Three.js, Pyodide, CPython, Manrope ve IBM Plex Mono kullanır. Lisans metinleri `index.html` içinde yer alır.
