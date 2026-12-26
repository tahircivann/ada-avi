import {test, expect, py, counter} from './lab.js';
import {lineNote, lineAbove} from '../../src/explain.js';
import {warmups, interview} from '../../src/path.js';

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
  await expect(note).toContainText('Aynısını sütunlar için yap');
  await lab.click('#part9');
  await expect(note).toContainText('Amaç: Piko buraya uğradığını hatırlasın.');
  await lab.write('def tara(grid, r, c):\n    grid[r][c] = "0"');
  await expect(note).toContainText('“deniz oldu” değil, “buraya baktım” demek');
  await page.keyboard.press('ArrowUp');
  await expect(note).toContainText('Satır 1');
  await lab.click('#whyStep');
  await expect(page.locator('#modal .demo')).toContainText('Hiç bitmez.');
});

test('oynatma işaretin ve hareketin nedenini anlatır', async ({lab, page}) => {
  await lab.openTask();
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
  await lab.openTask();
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
    else await lab.openTask();
    await lab.write(code);
    await lab.check();
    await expect(lab.results).toContainText(text);
    await expect(lab.results).toContainText('Python’un mesajı:');
  });
}

test('boş bırakılan satır numarası ve amacıyla söylenir', async ({lab}) => {
  await lab.openTask();
  await lab.run();
  await expect(lab.heading).toHaveText('Satır 6, 7 hâlâ boş');
  await expect(lab.desc).toContainText('Amaç: yeni bir ada bulduğunu saymak.');
  await lab.run('#runAnyway');
  await lab.click('#traceClose');
  await expect(lab.desc).toContainText('Satır 6, 7 hâlâ boş. Amaç: yeni bir ada bulduğunu saymak.');
});

test('fonksiyondan dönünce değişkenler yanlışlıkla değişmiş görünmez', async ({lab, page}) => {
  // Oyuncu kendi yardımcı fonksiyonunu yazabilir.
  await lab.openTask();
  await lab.write(py('from collections import deque', '', 'def isaretle(grid, r, c):', '    grid[r][c] = "0"', '',
    'def tara(grid, r, c):', '    q = deque([(r, c)])', '    isaretle(grid, r, c)', '    while q:', '        r, c = q.popleft()',
    '        for kr, kc in ((r, c+1), (r, c-1), (r+1, c), (r-1, c)):', '            if 0 <= kr < len(grid) and 0 <= kc < len(grid[0]) and grid[kr][kc] == "1":',
    '                isaretle(grid, kr, kc)', '                q.append((kr, kc))', '', counter('ada += 1', 'tara(grid, r, c)')));
  await lab.run();
  const back = (await story(page)).filter(s => s.startsWith('isaretle(grid, kr, kc) ⇒'));
  expect(back.length).toBeGreaterThan(5);
  expect(back.filter(s => /→|eklendi/.test(s))).toEqual([]);
});

test('öğrenme adımlarında açıklamasız satır yok', () => {
  for (const step of [...warmups, ...interview.flat()]) {
    for (const code of [step.starter, step.solution, step.driver]) {
      const lines = code.split('\n');
      lines.forEach((line, i) => {
        if (line.trim()) expect(lineNote(line, {rows: 3, cols: 4}, lineAbove(lines, i)), line).toMatch(/^(?!Bu satır boş).+/);
      });
    }
  }
});

test('Kolay mülakat yorumları kod alanına sığar', () => {
  for (const step of interview[0]) for (const code of [step.starter, step.tail]) for (const line of (code || '').split('\n')) {
    if (/^\s*#/.test(line)) expect(line.length, line).toBeLessThanOrEqual(54);
  }
});

test('açıklamalar haritanın gerçek boyutunu ve satırın anlamını söyler', () => {
  const note = (line, above) => lineNote(line, {rows: 3, cols: 4}, above);
  expect(note('for r in range(len(grid)):')).toContain('len(grid) = 3 satır. range(3) → 0, 1, 2.');
  expect(note('for sut in range(len(harita[0])):')).toContain('len(harita[0]) = 4 sütun');
  expect(note('r, c = len(grid) // 2, len(grid[0]) // 2')).toContain('Ortadaki kareyi bulur.');
  expect(note('if not kara_mi(grid, r, c):')).toContain('not cevabı ters çevirir.');
  expect(note('...  # İşaretle')).toContain('uğradığını hatırlasın');
  expect(note('    ...', '    # Dört komşuyu kontrol et.')).toContain('adayı yaymak');
  expect(note('    ...', 'def ada_say(grid):')).toContain('Bütün çözüm buraya.');
});

test('satır ve sütun sayısı ilgili satırdayken haritada görünür', async ({lab, page}) => {
  await lab.click('#sizes');
  await expect(page.locator('#modal .sizes')).toContainText('range(5) 0’dan başlar, 5 sayısına gelmeden durur: 0, 1, 2, 3, 4.');
  await lab.click('#close');
  const rulers = page.locator('#labels .ruler:visible');
  await expect(rulers).toHaveText(['5 satırlen(grid)', '7 sütunlen(grid[0])']);
  await lab.write('def kara_mi(grid, r, c):\n    a = 0 <= r < len(grid)\n    b = 0 <= c < len(grid[0])\n    return a and b');
  await expect(rulers).toHaveCount(0);
  await page.keyboard.press('ArrowUp');
  await expect(rulers).toHaveText(['7 sütunlen(grid[0])']);
  await page.keyboard.press('ArrowUp');
  await expect(rulers).toHaveText(['5 satırlen(grid)']);
  await lab.write(py('def kara_mi(grid, r, c):', '    a = 0 <= r < len(grid)', '    b = 0 <= c < len(grid[0])', '    return a and b and grid[r][c] == "1"', '',
    'def ada_say(grid):', '    kara = 0', '    for r in range(len(grid)):', '        for c in range(len(grid[0])):', '            if kara_mi(grid, r, c):', '                kara += 1', '    return kara'));
  await lab.run();
  await expect(rulers).toHaveCount(0);
  const text = (await story(page)).join('\n');
  expect(text).toContain('kara_mi cevabını verdi: False. Koşullardan en az biri yanlış.');
  expect(text).toContain('kara_mi cevabını verdi: True. Bütün koşullar doğru.');
});
