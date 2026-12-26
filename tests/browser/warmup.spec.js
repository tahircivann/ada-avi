// Mülakattan önceki beş ısınma görevi.
import {test, expect, py} from './lab.js';

const row = py('def satir_kara(grid, r):', '    # benim satırım', '    kac = 0', '    for i in range(len(grid[r])):', '        if grid[r][i] == "1":', '            kac += 1', '    return kac');
const answers = ['return grid[r][c]', 'return len(grid)', 'return len(grid[0])', 'for c in range(len(grid[0])):', 'kara += satir_kara(grid, r)'];

test('yeni oyuncu ısınmayla başlar, beş görev sırayla biter ve mülakata geçer', async ({lab, page}) => {
  await page.reload();
  await expect(lab.topic).toContainText('Isınma 1 / 5');
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('#part' + i)).toHaveAttribute('aria-pressed', 'true');
    // Örnek ve yorumlu iskelet var, cevap görünmüyor.
    const start = await lab.editor.inputValue();
    expect(start).toMatch(/^# Örnek:[^]*^def /m);
    expect(start).not.toContain(answers[i]);
    await lab.run();
    await expect(lab.heading).toContainText('hâlâ boş');
    if (i === 3) await lab.write(row);
    else await lab.writeSample();
    await lab.run();
    await lab.scrub(-1);
    await expect(lab.heading).toContainText('Doğru');
    await expect(lab.jump).toHaveText(i < 4 ? 'Sonraki ısınma' : 'Mülakata geç');
    await lab.jump.click();
    if (i === 3) {
      await lab.click('#givenFile');
      await expect(lab.editor).toHaveValue(/Isınma 4 · senin kodun[^]*benim satırım/);
      await lab.click('#myFile');
    }
  }
  await expect(lab.topic).toContainText('Mülakat 1 / 13');
  await expect(page.locator('#toWarm')).toHaveClass(/done/);
  await expect(page.locator('#lesson0')).not.toHaveClass(/won/);
  await page.reload();
  await expect(lab.topic).toContainText('Mülakat 1 / 13');
  await lab.click('#toWarm');
  await lab.click('#part3');
  await expect(lab.editor).toHaveValue(/benim satırım/);
  // Geçilen ısınma boş sayfadan da yazılabilir.
  await lab.click('#fromBlank');
  await expect(lab.heading).toHaveText('Şimdi sen yaz: satir_kara');
});

test('altı adımdan gelen oyuncu mülakatla açar, ısınma kaydı yerinde kalır', async ({lab, page}) => {
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('ada-atolye-yol-gecen0', 'def kara_mi(grid, r, c):\n    # eski kodum\n    return True');
    localStorage.setItem('ada-atolye-yol-kod1', 'def isaretle(grid, r, c):\n    # yarım kalan');
    localStorage.setItem('ada-atolye-yol-kod6', 'def kare_oku(grid, r, c):\n    # eski ısınmam');
  });
  await page.reload();
  await expect(lab.topic).toContainText('Mülakat 1 / 13');
  await expect(page.locator('#path .done')).toHaveCount(0);
  await lab.click('#toWarm');
  await expect(lab.topic).toContainText('Isınma 1 / 5');
  await expect(lab.editor).toHaveValue(/eski ısınmam/);
  await lab.click('#toTalk');
  await expect(lab.topic).toContainText('Mülakat 1 / 13');
  // Eski kod silinmez.
  expect(await page.evaluate(() => localStorage.getItem('ada-atolye-yol-gecen0'))).toContain('eski kodum');
});

for (const [name, id, code, text] of [
  ['print ile yazmak', 0, 'def kare_oku(grid, r, c):\n    print(grid[r][c])', 'print yalnızca ekrana yazar'],
  ['satır ve sütunu karıştırmak', 0, 'def kare_oku(grid, r, c):\n    return grid[c][r]', 'IndexError'],
  ['hep aynı kare', 0, 'def kare_oku(grid, r, c):\n    return "1"', 'her zaman aynı kareyi'],
  ['eksik return', 1, 'def satir_say(grid):\n    len(grid)', 'return satırını kontrol et'],
  ['sabit sayı', 1, 'def satir_say(grid):\n    return 3', 'Beklenen 1, dönen 3'],
  ['sütun yerine satır', 2, 'def sutun_say(grid):\n    return len(grid)', 'len(grid) satırları sayar'],
  ['döngü içinde return', 3, 'def satir_kara(grid, r):\n    kara = 0\n    for c in range(len(grid[0])):\n        if grid[r][c] == "1":\n            kara += 1\n        return kara', 'return satırı for içinde'],
  ['toplam yerine atama', 4, 'def kara_say(grid):\n    kara = 0\n    for r in range(len(grid)):\n        kara = satir_kara(grid, r)\n    return kara', 'Toplamı = ile değil += ile'],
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
  await lab.click('#part4');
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
    await lab.click('#part' + i);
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
  await expect(page.locator('#modal .trip')).toHaveCount(30);
  await lab.click('#doNext');
  await expect(lab.topic).toContainText('Isınma 1 / 5');
});

test('ısınma ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.click('#toWarm');
  await lab.click('#part3');
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#editorActions', '#studio', 'body']);
});
