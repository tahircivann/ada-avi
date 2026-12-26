// Mülakat: aynı çözüm yardımcı fonksiyonlar olmadan, sonunda baştan sona.
import {test, expect, py} from './lab.js';
import {interview} from '../../src/path.js';

// Orta seviyenin ilk aşaması. Kolay 11'den, Zor 25'ten başlar.
const FIRST = 20;
const open = async (lab, rank = 1) => {
  if (rank) { await lab.click('#difficulty'); await lab.click('#rank' + rank); }
  await lab.click('#toTalk');
};
const loops = py('def ada_say(grid):', '    # benim döngüm', '    say = 0', '    for r in range(len(grid)):', '        for c in range(len(grid[0])):', '            if grid[r][c] == "1":', '                say += 1', '    return say');

test('beş aşama oyuncunun kendi koduyla büyür ve boş sayfada biter', async ({lab, page}) => {
  await open(lab);
  for (let i = 0; i < 5; i++) {
    await expect(lab.topic).toContainText(`Mülakat ${i + 1} / 5`);
    await expect(page.locator('#askMe')).toHaveCount(0);
    await expect(page.locator('#givenFile')).toBeVisible({visible: i === 1});
    if (i === 2) await expect(lab.editor).toHaveValue(/def tara[^]*benim döngüm/);
    if (i === 3) await expect(lab.editor).toHaveValue(/benim döngüm[^]*tara\(grid, r, c\)/);
    if (i === 4) expect(await lab.editor.inputValue()).not.toMatch(/^\s*(def|from) /m);
    if (i === 0) await lab.write(loops);
    else if (i === 2) await lab.write((await lab.editor.inputValue()).replace('say += 1', 'say += 1\n                tara(grid, r, c)'));
    else await lab.writeSample();
    await lab.check();
    await expect(lab.results).toContainText('Tüm testler geçti!');
    await expect(page.locator('#askMe')).toBeVisible();
    await expect(page.locator('#nextLesson')).toContainText(i < 4 ? 'Sonraki aşama' : 'Zor seviyeye geç');
    if (i < 4) await lab.click('#nextLesson');
  }
  await page.reload();
  await expect(lab.topic).toContainText('Mülakat 5 / 5');
  await expect(page.locator('#lesson0')).not.toHaveClass(/won/);
});

test('yarım kalan aşama yeniden açılınca kod korunur', async ({lab, page}) => {
  await open(lab);
  await lab.write('def ada_say(grid):\n    # yarım');
  await page.reload();
  await expect(lab.topic).toContainText('Mülakat 1 / 5');
  await expect(lab.editor).toHaveValue(/yarım/);
  await lab.click('#part' + (FIRST + 2));
  await lab.write('def ada_say(grid):\n    # birleşen');
  await lab.click('#part' + FIRST);
  await lab.click('#part' + (FIRST + 2));
  await expect(lab.editor).toHaveValue(/birleşen/);
});

test('birleştirmeden ve haritayı koruyamadan geçilmez', async ({lab}) => {
  await open(lab);
  await lab.click('#part' + (FIRST + 2));
  await lab.check();
  await expect(lab.results).toContainText('Bağlı hücrelerin hepsini aynı aramada işaretledin mi?');
  await lab.click('#part' + (FIRST + 3));
  await lab.check();
  await expect(lab.results).toContainText('Girdi değişti');
});

test('mülakatçı önce sesli cevap ister, yanlışta cevabı söylemez', async ({lab, page}) => {
  await open(lab);
  await lab.click('#part' + (FIRST + 4));
  await lab.writeSample();
  await lab.check();
  await lab.click('#askMe');
  const {asks} = interview[1][4];
  for (const [k, ask] of asks.entries()) {
    await expect(page.locator('#modal h3')).toHaveText(ask.q);
    await expect(page.locator('.replies')).toHaveCount(0);
    await lab.click('#showReplies');
    await page.locator('.replies button', {hasText: ask.wrong[0]}).click();
    await expect(page.locator('#replyWhy')).toContainText('Bu değil');
    await expect(page.locator('#replyWhy')).not.toContainText(ask.why);
    await page.locator('.replies button', {hasText: ask.right}).click();
    await expect(page.locator('#replyWhy')).toContainText(ask.why);
    await expect(page.locator('#askNext')).toHaveText(k < asks.length - 1 ? 'Sonraki soru' : 'Bitti');
    await lab.click('#askNext');
  }
  await expect(page.locator('#askMe')).toContainText('✓');
});

test('son aşama özyinelemeli ve tek fonksiyonlu çözümü de kabul eder', async ({lab}) => {
  await open(lab);
  await lab.click('#part' + (FIRST + 4));
  await lab.write(py('def ada_say(grid):', '    def git(r, c):', '        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == "1":', '            grid[r][c] = "0"',
    '            git(r+1, c); git(r-1, c); git(r, c+1); git(r, c-1)', '    n = 0', '    for r in range(len(grid)):', '        for c in range(len(grid[0])):', '            if grid[r][c] == "1":', '                n += 1', '                git(r, c)', '    return n'));
  await lab.check();
  await expect(lab.results).toContainText('Tüm testler geçti!');
});

test('mülakat ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await open(lab);
  await lab.click('#part' + (FIRST + 4));
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#editorActions', '#studio', 'body']);
});

test('Kolayda satırlar hazır ve açıklamalı, seviye arttıkça sayfa boşalır', async ({lab, page}) => {
  const code = [];
  for (const rank of [0, 1, 2]) {
    if (rank) { await lab.click('#difficulty'); await lab.click('#rank' + rank); }
    else await lab.click('#toTalk');
    if (!rank) await lab.click('#part16');
    // Seviye değişince aynı konuda kalınır. Kolay'da BFS beş aşamadır.
    await expect(lab.topic).toContainText(rank ? 'Mülakat 2 / 5' : 'Mülakat 6 / 9');
    code.push(await lab.editor.inputValue());
  }
  expect(code[0]).toMatch(/def tara[^]*while \.\.\.:/);
  expect(code[1]).toContain('# 1. İlk kareyi');
  expect(code[1]).not.toMatch(/^def /m);
  expect(code[2]).not.toMatch(/^[^#\n]|1\. İlk/m);
  await lab.click('#toSteps');
  await expect(lab.topic).toContainText('Kod görevi 1 / 4');
});

// Kolay'ın dokuz aşaması iki parça hâlinde denenir, yavaş makinede tek test süreye sığmaz.
const fills = [
  [['...', 'len(grid[0])'], ['...', 'kara += 1']],
  [['...', 'q.popleft()']],
  [['...', '0 <= b < n'], ['...', "'1'"]],
  [['...', '(x, y-1)'], ['...', '(x-1, y)']],
  [['...', "grid[a][b] = '0'"], ['...', '(a, b)']],
  [['...', 'q']],
  [['...', 'ada += 1'], ['...', 'tara(grid, r, c)']],
  [['...', 'gorulen.add((r, c))'], ['...', 'gorulen.add((a, b))'], ['...', 'set()'], ['...', 'tara(grid, r, c, gorulen)']],
  [['...', 'n'], ['...', 'ada += 1'], ['...', "grid[r][c] = '0'"], ['...', 'q.popleft()'], ['...', "grid[a][b] = '0'"], ['...', 'q.append((a, b))'], ['...', 'ada']],
];
const fillStages = async (lab, from, to) => {
  for (let i = from; i < to; i++) {
    const list = fills[i];
    await expect(lab.topic).toContainText(`Mülakat ${i + 1} / 9`);
    let code = await lab.editor.inputValue();
    for (const [gap, line] of list) { expect(code).toContain(gap); code = code.replace(gap, () => line); }
    expect(code).not.toContain('...');
    await lab.write(code);
    await lab.check();
    await expect(lab.results).toContainText('Tüm testler geçti!');
    await lab.click('#nextLesson');
  }
};

test('Kolay yolda BFS boşluk doldurarak parça parça kurulur', async ({lab}) => {
  await open(lab, 0);
  await fillStages(lab, 0, 5);
  await expect(lab.topic).toContainText('Mülakat 6 / 9');
});

test('Kolay yol boşluk doldurarak biter ve Orta seviyeye geçirir', async ({lab, page}) => {
  await open(lab, 0);
  await lab.click('#part16');
  await fillStages(lab, 5, 9);
  await expect(page.locator('#difficulty')).toContainText('Orta');
  await expect(lab.topic).toContainText('Mülakat 1 / 5');
});

test('Zor seviyede son aşama haritayı değiştiren çözümü de kabul eder', async ({lab}) => {
  await open(lab, 2);
  await lab.click('#part29');
  await lab.writeSample();
  await lab.check();
  await expect(lab.results).toContainText('Tüm testler geçti!');
});

test('BFS aşamalarında yalnızca yeni satırlar öne çıkar, sayaç ve Piko komşuyu izler', async ({lab, page}) => {
  await open(lab, 0);
  await lab.click('#part12');
  await expect(page.locator('#under .old')).toHaveCount(0);
  await lab.click('#part13');
  await expect(page.locator('#under .old').first()).toHaveText('from collections import deque');
  await expect(page.locator('#under .todo')).toHaveCount(2);
  await expect(page.locator('#under .old', {hasText: 'a, b = x, y + 1'})).toHaveCount(0);
  await lab.writeSample();
  await lab.run();
  // Piko yerinde durur, sağındaki kareye bakar.
  const looks = await page.evaluate(() => {
    const range = document.querySelector('#traceRange'), out = [];
    for (let i = 0; i <= +range.max; i++) { range.value = i; range.dispatchEvent(new Event('input')); out.push(document.querySelector('#heading').textContent + '|' + document.querySelector('#desc').textContent + '|' + document.querySelector('#islands').textContent); }
    return out;
  });
  expect(looks.some(x => x.startsWith("if grid[a][b] == '1'") && x.includes('(2, 4)'))).toBe(true);
  expect(looks.some(x => x.startsWith('komsu += 1') && x.endsWith('|1'))).toBe(true);
});

for (const [name, id, from, to, text] of [
  ['sınırı bir fazla yazmak', 13, '0 <= b < n', '0 <= b <= n', 'IndexError'],
  ['aynı yönü iki kez yazmak', 14, '(x, y-1)', '(x, y+1)', 'Beklenen'],
  ['sıraya eklemeyi unutmak', 15, 'q.append((a, b))', 'pass', 'hem işaretle hem sıraya ekle'],
  ['işaretlemeyi unutmak', 15, "grid[a][b] = '0'", 'pass', 'hem işaretle hem sıraya ekle'],
  ['döngüyü bir kez döndürmek', 16, 'while q:', 'if q:', 'Ada bitmeden durdun'],
]) {
  test(`küçük aşamada hata yakalanır: ${name}`, async ({lab}) => {
    await open(lab, 0);
    await lab.click('#part' + id);
    const code = await lab.writeSample();
    expect(code).toContain(from);
    await lab.write(code.replace(from, to));
    await lab.check();
    await expect(lab.results).toContainText(text);
  });
}

test('araya aşama eklenmeden önce yazılan kodlar yerinde kalır', async ({lab, page}) => {
  await page.evaluate(() => {
    localStorage.setItem('ada-atolye-yol-kod13', '# eski birleştir');
    localStorage.setItem('ada-atolye-yol-kod16', '# eski orta');
  });
  await page.reload();
  await lab.click('#part17');
  await expect(lab.editor).toHaveValue('# eski birleştir');
  await lab.click('#difficulty');
  await lab.click('#rank1');
  await lab.click('#part20');
  await expect(lab.editor).toHaveValue('# eski orta');
});

test('aşama açılınca ilk boşluk görünür', async ({lab, page}) => {
  await open(lab, 0);
  for (const id of [13, 14, 15, 16, 17]) {
    await lab.click('#part' + id);
    expect(await page.evaluate(() => {
      const line = document.querySelector('#under .todo').getBoundingClientRect(), box = document.querySelector('#codeBox').getBoundingClientRect();
      return line.top >= box.top - 1 && line.bottom <= box.bottom + 1;
    }), 'aşama ' + id).toBe(true);
  }
});
