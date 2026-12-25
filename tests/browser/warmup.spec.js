// Altı adımdan önceki beş ısınma görevi.
import {test, expect, py} from './lab.js';

const row = py('def satir_kara(grid, r):', '    # benim satırım', '    kac = 0', '    for i in range(len(grid[r])):', '        if grid[r][i] == "1":', '            kac += 1', '    return kac');
const names = ['kare_oku', 'satir_say', 'sutun_say', 'satir_kara', 'kara_say'];
const answers = ['return grid[r][c]', 'return len(grid)', 'return len(grid[0])', 'for c in range(len(grid[0])):', 'kara += satir_kara(grid, r)'];

test('yeni oyuncu ısınmayla başlar, beş görev sırayla biter ve adımlara geçer', async ({lab, page}) => {
  await page.reload();
  await expect(lab.topic).toContainText('Isınma 1 / 5');
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('#part' + (6 + i))).toHaveAttribute('aria-pressed', 'true');
    // Sayfada örnek var ama fonksiyonun kendisi yok, cevap da görünmüyor.
    const start = await lab.editor.inputValue();
    expect(start).not.toMatch(/^\s*def /m);
    expect(start).not.toContain(answers[i]);
    await lab.run();
    await expect(lab.heading).toHaveText(names[i] + ' henüz yok');
    if (i === 3) await lab.write(row);
    else await lab.writeSample();
    await lab.run();
    await lab.scrub(-1);
    await expect(lab.heading).toContainText('Doğru');
    await expect(lab.jump).toHaveText(i < 4 ? 'Sonraki ısınma' : 'Adımlara geç');
    await lab.jump.click();
    if (i === 3) {
      await lab.click('#givenFile');
      await expect(lab.editor).toHaveValue(/Isınma 4 · senin kodun[^]*benim satırım/);
      await lab.click('#myFile');
    }
  }
  await expect(lab.topic).toContainText('Adım 1 / 6');
  await expect(page.locator('#toWarm')).toHaveClass(/done/);
  await expect(page.locator('#lesson0')).not.toHaveClass(/won/);
  await page.reload();
  await expect(lab.topic).toContainText('Adım 1 / 6');
  await lab.click('#toWarm');
  await lab.click('#part9');
  await expect(lab.editor).toHaveValue(/benim satırım/);
  await expect(page.locator('#fromBlank')).toHaveCount(0);
});

test('eski ilerleme yerinde kalır ve ısınma kaldığı adımı bozmaz', async ({lab, page}) => {
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('ada-atolye-yol-gecen0', 'def kara_mi(grid, r, c):\n    # eski kodum\n    return True');
    localStorage.setItem('ada-atolye-yol-kod1', 'def isaretle(grid, r, c):\n    # yarım kalan');
  });
  await page.reload();
  await expect(lab.topic).toContainText('Adım 2 / 6');
  await expect(lab.editor).toHaveValue(/yarım kalan/);
  await expect(page.locator('#part0')).toHaveClass(/done/);
  await lab.click('#toWarm');
  await expect(lab.topic).toContainText('Isınma 1 / 5');
  await lab.click('#toSteps');
  await expect(lab.topic).toContainText('Adım 2 / 6');
});

for (const [name, id, code, text] of [
  ['print ile yazmak', 6, 'def kare_oku(grid, r, c):\n    print(grid[r][c])', 'print yalnızca ekrana yazar'],
  ['satır ve sütunu karıştırmak', 6, 'def kare_oku(grid, r, c):\n    return grid[c][r]', 'IndexError'],
  ['hep aynı kare', 6, 'def kare_oku(grid, r, c):\n    return "1"', 'her zaman aynı kareyi'],
  ['eksik return', 7, 'def satir_say(grid):\n    len(grid)', 'return satırını kontrol et'],
  ['sabit sayı', 7, 'def satir_say(grid):\n    return 3', 'Beklenen 1, dönen 3'],
  ['sütun yerine satır', 8, 'def sutun_say(grid):\n    return len(grid)', 'len(grid) satırları sayar'],
  ['döngü içinde return', 9, 'def satir_kara(grid, r):\n    kara = 0\n    for c in range(len(grid[0])):\n        if grid[r][c] == "1":\n            kara += 1\n        return kara', 'return satırı for içinde'],
  ['toplam yerine atama', 10, 'def kara_say(grid):\n    kara = 0\n    for r in range(len(grid)):\n        kara = satir_kara(grid, r)\n    return kara', 'Toplamı = ile değil += ile'],
]) {
  test(`ısınmada hata açıklanır: ${name}`, async ({lab}) => {
    await lab.click('#toWarm');
    await lab.click('#part' + id);
    await lab.write(code);
    await lab.check();
    await expect(lab.results).toContainText(text);
    await expect(lab.results.locator('strong').first()).toHaveClass('bad');
  });
}

test('iç içe iki döngüyle yazılan toplam da geçer ve sayaç izlenir', async ({lab, page}) => {
  await lab.click('#toWarm');
  await lab.click('#part10');
  await lab.write(py('def kara_say(grid):', '    n = 0', '    for r in range(len(grid)):', '        for c in range(len(grid[0])):', '            if grid[r][c] == "1":', '                n += 1', '    return n'));
  await lab.run();
  const seen = await lab.bubbles();
  expect(seen.some(s => s.endsWith('Kara 5'))).toBe(true);
  await lab.scrub(-1);
  await expect(lab.heading).toContainText('Doğru');
});

test('ipucu önce sorar, kodu en son gösterir; yolculukta ısınma ayrı durur', async ({lab, page}) => {
  await lab.click('#toWarm');
  for (let i = 0; i < 5; i++) {
    await lab.click('#part' + (6 + i));
    await lab.click('#clue');
    await expect(page.locator('.clues li')).toContainText('?');
    await lab.click('#clueMore');
    await expect(page.locator('.clues')).not.toContainText(answers[i]);
    await lab.click('#clueMore');
    await expect(page.locator('.clues')).toContainText(answers[i]);
    await lab.click('#close');
  }
  await lab.click('#journey');
  await expect(page.locator('#modal')).toContainText('Isınma · 0 / 5');
  await expect(page.locator('#modal .trip')).toHaveCount(11);
  await lab.click('#doNext');
  await expect(lab.topic).toContainText('Isınma 1 / 5');
});

test('ısınma ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.click('#toWarm');
  await lab.click('#part9');
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#editorActions', '#studio', 'body']);
});
