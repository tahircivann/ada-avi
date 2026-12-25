import {test, expect, py, counter} from './lab.js';

/** Kaydın her adımındaki açıklamayı toplar. */
const story = page => page.evaluate(() => {
  const range = document.querySelector('#traceRange'), out = [];
  for (let i = 0; i <= +range.max; i++) {
    range.value = i;
    range.dispatchEvent(new Event('input'));
    out.push(document.querySelector('#heading').textContent + ' ⇒ ' + document.querySelector('#desc').textContent);
  }
  return out;
});

test('editör üzerinde durulan satırın amacını anlatır', async ({lab, page}) => {
  const note = page.locator('#lineNote');
  await expect(note).toContainText('Satır 2 Amaç: r geçerli bir satır mı?');
  await lab.click('#part1');
  await expect(note).toContainText('Amaç: Piko buraya uğradığını hatırlasın.');
  await lab.write('def isaretle(grid, r, c):\n    grid[r][c] = "0"');
  await expect(note).toContainText('“deniz oldu” değil, “buraya baktım” demek');
  await page.keyboard.press('ArrowUp');
  await expect(note).toContainText('Satır 1');
  await lab.click('#whyStep');
  await expect(page.locator('#modal .demo')).toContainText('Hiç bitmez.');
});

test('oynatma işaretin ve hareketin nedenini anlatır', async ({lab, page}) => {
  await lab.lastStep();
  await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
  await lab.run();
  const text = (await story(page)).join('\n');
  for (const part of [
    'Döngü c = 0 yaptı, Piko (0, 0) karesine geçti.',
    'işaretsiz bir kara buldu, bu yeni bir ada. Sayaç 0 → 1 oldu.',
    "(0, 0) işaretlendi, '1' → '0'.",
    'sırasının başındaki (0, 0) alındı. Piko bu yüzden oraya gitti.',
    'Piko (0, 0) karesinde duruyor ve sağındaki (0, 1) karesine bakıyor.',
    'tara işini bitirdi. Piko, ada_say içinde kaldığı (0, 0) karesine döndü.',
    'Piko bu yüzden atlıyor. İşaret tam bunun için var.',
  ]) expect(text.includes(part), part).toBe(true);
});

test('harita kenarı Piko’yu taşıyan değişkenleri gösterir', async ({lab, page}) => {
  await lab.lastStep();
  await lab.write(counter('ada += 1', 'tara(grid, r, c)').replace(/\br\b/g, 'sat').replace(/\bc\b/g, 'sut'));
  await lab.run();
  await lab.scrub(3);
  await expect(page.locator('#labels .axis.named')).toHaveText([/^sut = \d$/, /^sat = 0$/]);
});

const mistakes = [
  ['yazım yanlışı', counter('Ada += 1'), /Python Ada adını|Ada değişkenini/],
  ['eksik deque', py('def ada_say(grid):', '    q = deque()', '    return 0'), 'from collections import deque'],
  ['listede popleft', py('def ada_say(grid):', '    q = [(0, 0)]', '    q.popleft()', '    return 0'), 'popleft() listede yok'],
  ['tek parantezli append', py('def ada_say(grid):', '    q = []', '    q.append(1, 2)', '    return 0'), 'append((r, c))'],
  ['eksik iki nokta', 'def ada_say(grid)\n    return 0', 'Satırın sonunda iki nokta eksik.'],
  ['kapanmamış parantez', 'def ada_say(grid):\n    return len(grid', 'Açtığın ( parantezini kapatmadın.'],
  ['tek eşittir', 'def ada_say(grid):\n    if len(grid) = 1:\n        return 0', 'Karşılaştırma'],
  ['eksik girinti', 'def ada_say(grid):\nreturn 0', 'dört boşluk ekle'],
  ['boş listeden pop', 'def ada_say(grid):\n    [].pop()\n    return 0', 'Boş bir listeden'],
  ['sayı ile metin', 'def ada_say(grid):\n    return grid[0][0] + 1', "1 değil '1'"],
  ['sonsuz özyineleme', 'def git(r):\n    git(r)\n\ndef ada_say(grid):\n    git(0)', 'kendini durmadan çağırdı'],
];
for (const [name, code, text] of mistakes) {
  test(`hata açıklanır: ${name}`, async ({lab}) => {
    // Son görevde hazir.py yok, bu yüzden deque yalnızca oyuncunun import satırıyla gelir.
    if (name === 'eksik deque') await lab.click('#lesson3');
    else await lab.lastStep();
    await lab.write(code);
    await lab.check();
    await expect(lab.results).toContainText(text);
    await expect(lab.results).toContainText('Python’un mesajı:');
  });
}

test('boş bırakılan satır numarası ve amacıyla söylenir', async ({lab}) => {
  await lab.lastStep();
  await lab.check();
  await expect(lab.desc).toContainText('Satır 6, 7 hâlâ boş. Amaç: yeni bir ada bulduğunu saymak.');
});

test('fonksiyondan dönünce değişkenler yanlışlıkla değişmiş görünmez', async ({lab, page}) => {
  await lab.click('#part4');
  await lab.writeSample();
  await lab.run();
  const back = (await story(page)).filter(s => s.startsWith('isaretle(grid, kr, kc) ⇒'));
  expect(back.length).toBeGreaterThan(5);
  expect(back.filter(s => /→|eklendi/.test(s))).toEqual([]);
});
