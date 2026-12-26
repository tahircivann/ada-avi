// Köprü: hazır kod azalarak Orta seviyeye geçilir. Kolay'ın 10–13. aşamaları.
import {test, expect, py} from './lab.js';

const SORT = 14, BUGS = 15, NOTES = 16, DFS = 17;
const lines = async lab => (await lab.editor.inputValue()).split('\n');
const rowAt = (lab, i) => lab.editor.evaluate((e, i) => {
  const at = e.value.split('\n').slice(0, i).join('\n').length + 1;
  e.focus();
  e.setSelectionRange(at, at);
}, i);

test('karışık satırlar düğmelerle ve Alt + okla sıraya konur', async ({lab, page}) => {
  await lab.click('#part' + SORT);
  await expect(page.locator('#under .here')).toHaveText(/while q:/);
  await lab.check();
  await expect(lab.results).toContainText('Girinti sana sırayı söyler');
  const order = ['m, n =', 'q = deque', "grid[r][c] = '0'", 'while q', 'x, y =', 'for a, b', 'if 0 <=', 'if grid', "grid[a][b] = '0'", 'q.append'];
  for (const [k, text] of order.entries()) {
    let at = (await lines(lab)).findIndex((s, i) => i > 2 && s.trim().startsWith(text));
    await rowAt(lab, at);
    for (; at > 3 + k; at--) k % 2 ? await page.keyboard.press('Alt+ArrowUp') : await lab.click('#rowUp');
    expect((await lines(lab))[3 + k].trim().startsWith(text), text).toBe(true);
  }
  // Başlık satırları yerinden oynamaz.
  await rowAt(lab, 3);
  await lab.click('#rowUp');
  expect((await lines(lab))[2]).toBe('def tara(grid, r, c):');
  await lab.check();
  await expect(lab.results).toContainText('Tüm testler geçti!');
  await expect(page.locator('#askMe')).toBeVisible();
  // Taşıma düğmeleri yalnızca bu aşamada görünür.
  await lab.click('#nextLesson');
  await expect(lab.topic).toContainText('Mülakat 11 / 13');
  await expect(page.locator('#rowUp')).toBeHidden();
});

test('üç hata teker teker anlatılır ve hepsi düzelmeden geçilmez', async ({lab}) => {
  await lab.click('#part' + BUGS);
  let code = await lab.editor.inputValue();
  for (const [text, from, to] of [
    ['Döngü bitmedi', 'q.append((a, b))', "grid[a][b] = '0'\n                    q.append((a, b))"],
    ['Ada bitmeden durdun', '(x, y+1), (x, y+1)', '(x, y+1), (x, y-1)'],
    ['IndexError', '0 <= b <= n', '0 <= b < n'],
  ]) {
    await lab.check();
    await expect(lab.results).toContainText(text);
    expect(code).toContain(from);
    code = code.replace(from, to);
    await lab.write(code);
  }
  await lab.check();
  await expect(lab.results).toContainText('Üç hatayı da buldun');
});

test('yorumlardan yazılan çözüm geçer ve başlangıçta hazır kod yoktur', async ({lab}) => {
  await lab.click('#part' + NOTES);
  expect(await lab.editor.inputValue()).not.toMatch(/^\s*[^#\s]/m);
  await lab.run();
  await expect(lab.heading).toHaveText('tara henüz yok');
  await lab.writeSample();
  await lab.check();
  await expect(lab.results).toContainText('Tüm testler geçti!');
});

test('özyineleme aşaması kuyruğu kabul etmez, yardımcı fonksiyonu kabul eder ve Orta seviyeye geçirir', async ({lab, page}) => {
  await lab.click('#part' + NOTES);
  const bfs = await lab.writeSample();
  await lab.click('#part' + DFS);
  await lab.write(bfs);
  await lab.run();
  await expect(lab.heading).toHaveText('tara kendini çağırmıyor');
  await lab.write(py('def tara(grid, r, c):', '    def git(x, y):', '        if x < 0 or y < 0 or x == len(grid) or y == len(grid[0]) or grid[x][y] != "1":', '            return',
    '        grid[x][y] = "0"', '        for a, b in ((x, y+1), (x, y-1), (x+1, y), (x-1, y)):', '            git(a, b)', '    git(r, c)'));
  await lab.check();
  await expect(lab.results).toContainText('Tüm testler geçti!');
  await lab.click('#nextLesson');
  await expect(page.locator('#difficulty')).toContainText('Orta');
  await expect(lab.topic).toContainText('Mülakat 1 / 6');
});

test('mülakat her seviyede ana ekrandır, kısa görev bir düğme uzakta durur', async ({lab, page}) => {
  for (const [rank, count] of [[0, 13], [1, 6], [2, 6]]) {
    if (rank) { await lab.click('#difficulty'); await lab.click('#rank' + rank); }
    await expect(lab.topic).toContainText(`Mülakat 1 / ${count}`);
    await lab.openTask();
    await expect(lab.topic).toContainText('Kod görevi 1 / 4');
    await expect(lab.path.locator('button')).toHaveText([`Mülakat aşamaları 0/${count}`]);
    await lab.click('#lesson1');
    await expect(lab.path).toBeHidden();
    await lab.click('#lesson0');
    await expect(lab.topic).toContainText(`Mülakat 1 / ${count}`);
  }
  await page.reload();
  await expect(lab.topic).toContainText('Mülakat 1 / 6');
});

test('boş bırakılan satırlar çalıştırmadan önce söylenir', async ({lab}) => {
  await lab.run();
  await expect(lab.heading).toContainText('hâlâ boş');
  expect(await lab.editor.evaluate(e => e.value.slice(e.selectionStart, e.selectionEnd))).toBe('...');
  await lab.click('#part' + DFS);
  await lab.run();
  await lab.run('#runAnyway');
  await lab.scrub(-1);
  await expect(lab.desc).toContainText('hâlâ boş');
});

test('köprü ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.click('#part' + SORT);
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#subCode', '#editorActions', '#studio', 'body']);
});
