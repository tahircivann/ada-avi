import {test, expect, py, counter} from './lab.js';

test.beforeEach(({lab}) => lab.lastStep());

test.describe('hareketli sahne', () => {
  test.use({contextOptions: {reducedMotion: 'no-preference'}});

  test('Çalıştır kaydı kendiliğinden oynatır ve robot yer değiştirir', async ({lab, page}) => {
    await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
    await lab.click('#execute');
    await expect(lab.bubble).toBeVisible({timeout: 40_000});
    const place = () => lab.bubble.evaluate(el => el.style.transform);
    const first = await place(), step = +await page.locator('#traceRange').inputValue();
    await expect.poll(place).not.toBe(first);
    await expect.poll(async () => +await page.locator('#traceRange').inputValue()).toBeGreaterThan(step + 5);
  });
});

test('balonlar denizi, sınırı, işareti ve sayacı gösterir', async ({lab}) => {
  await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
  await lab.run();
  const seen = await lab.bubbles();
  expect(seen).toEqual(expect.arrayContaining(['water:Deniz · 0', 'land:Kara · 1', 'good:İşaretlendi · 1 → 0', 'good:Zaten gezildi', 'good:Ada 3', 'good:Doğru · 3']));
  expect(seen.some(s => s.startsWith('edge:Sınır'))).toBe(true);
  expect(seen.filter(s => /^(out|bad):/.test(s)), 'doğru kodda uyarı çıkmamalı').toEqual([]);
  await expect(lab.jump).toHaveText('Sonraki görev');
});

test('farklı değişken adları izlenir', async ({lab}) => {
  await lab.write(counter('ada += 1', 'tara(grid, r, c)')
    .replace(/\br\b/g, 'sat').replace(/\bc\b/g, 'sut').replace(/\bada\b/g, 'toplam'));
  await lab.run();
  expect(await lab.bubbles()).toEqual(expect.arrayContaining(['good:Ada 1', 'good:Ada 3', 'water:Deniz · 0']));
});

test('IndexError robotun baktığı yerde gösterilir', async ({lab}) => {
  await lab.write(counter('ada += 1').replace('range(len(grid[r]))', 'range(9)'));
  await lab.run();
  expect(await lab.bubbles()).toContain('bad:IndexError · Satır 5');
  await expect(lab.heading).toHaveText('Satır 5 · IndexError');
  await expect(lab.desc).toContainText('Kod (0, 7) karesini okumak istedi. Haritada 7 sütun var, c en fazla 6 olabilir.');
});

test('eksi indeksle okuma uyarılır', async ({lab}) => {
  await lab.write(py('def ada_say(grid):', '    n = 0', '    for r in range(len(grid)):', '        for c in range(len(grid[0])):',
    '            for a, b in ((r-1, c), (r, c-1)):', '                if grid[a][b] == "1":', '                    n += 1', '    return n'));
  await lab.run();
  expect(await lab.bubbles()).toContain('out:Eksi indeks (-1, 0)');
});

test('yazım hatası robotun üstünde görünür', async ({lab}) => {
  await lab.write('def ada_say(grid)\n    return 0');
  await lab.run();
  await expect(lab.results).toContainText('SyntaxError');
  await expect(lab.bubble).toHaveText('SyntaxError · Satır 1');
});

test('sonsuz döngü durdurulur ve kısa kaydı gösterilir', async ({lab}) => {
  await lab.write('def ada_say(grid):\n    while True:\n        pass');
  await lab.run();
  await lab.scrub(-1);
  await expect(lab.heading).toContainText('TimeoutError');
  await expect(lab.step).toHaveText('200 / 200');
});

test('özyinelemeli DFS izlenir', async ({lab}) => {
  await lab.write(py('def dfs(grid, r, c):',
    '    if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]) or grid[r][c] != "1":', '        return',
    '    grid[r][c] = "0"', '    dfs(grid, r+1, c)', '    dfs(grid, r-1, c)', '    dfs(grid, r, c+1)', '    dfs(grid, r, c-1)', '',
    counter('ada += 1', 'dfs(grid, r, c)')));
  await lab.run();
  const seen = await lab.bubbles();
  expect(seen).toContain('good:Doğru · 3');
  expect(seen.some(s => s.startsWith('edge:Sınır'))).toBe(true);
});

test('ekrandaki harita geçip başka test kalırsa o test izlenebilir', async ({lab}) => {
  await lab.write('def ada_say(grid):\n    return 3');
  await lab.run();
  await expect(lab.jump).toHaveText('Hatalı testi izle');
  await lab.jump.click();
  await expect(lab.heading).toHaveText('Yanlış · Beklenen 0 · Dönen 3');
});

test('çift sayım bulunur', async ({lab}) => {
  await lab.write(counter('ada += 1'));
  await lab.run();
  await lab.click('#jumpEnd');
  await expect(lab.jump).toHaveText('Çift sayımı bul');
  await lab.jump.click();
  await expect(lab.heading).toContainText('tekrar sayıldı');
});

test('Adım adım kendiliğinden ilerlemez, ok tuşlarıyla gezilir', async ({lab, page}) => {
  await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
  await lab.run('#debug');
  await expect(lab.step).toHaveText(/^1 \//);
  await page.waitForTimeout(1000);
  await expect(lab.step).toHaveText(/^1 \//);
  await lab.click('#traceNext');
  await expect(lab.step).toHaveText(/^2 \//);
  await page.keyboard.press('ArrowLeft');
  await expect(lab.step).toHaveText(/^1 \//);
});
