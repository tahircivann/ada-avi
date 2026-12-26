// Kademeli ipucu, boş sayfadan yazma turu ve öğrenme günlüğü.
import {test, expect, py, WIDTHS} from './lab.js';

const good = py('def satir_say(grid):', '    return len(grid)');
const loops = cols => py('def ada_say(grid):', '    kara = 0', '    for r in range(len(grid)):', `        for c in range(${cols}):`, '            if grid[r][c] == "1":', '                kara += 1', '    return kara');
const landRight = loops('len(grid[0])'), landWrong = loops('9');
const modal = page => page.locator('#modal');
const trip = (page, i) => page.locator('#trip' + i);

// Kolay'ın on üç aşamasının son basamakta gösterdiği kod. Yavaş makinede tek test süreye sığmadığı için üçe bölünür.
const answers = ['len(grid[0])', 'q.popleft()', '0 <= b < n', '(x, y-1)', "grid[a][b] = '0'", 'while q:', 'tara(grid, r, c)', 'gorulen = set()', 'deque([(r, c)])', 'popleft → for', '0 <= b < n yaz', 'q.popleft()', 'tara(grid, r, c + 1)'];
for (const [from, to] of [[0, 5], [5, 9], [9, 13]]) {
  test(`ipucu önce sorar, kodu en son gösterir (aşama ${from + 1}–${to})`, async ({lab, page}) => {
    for (let i = from; i < to; i++) {
      await lab.click('#part' + (5 + i));
      await lab.click('#clue');
      await expect(page.locator('.clues li')).toHaveCount(1);
      await expect(page.locator('.clues li')).toContainText('?');
      await lab.click('#clueMore');
      await expect(page.locator('.clues li')).toHaveCount(2);
      await lab.click('#clueMore');
      await expect(page.locator('.clues li')).toHaveCount(3);
      await expect(page.locator('#clueMore')).toHaveCount(0);
      // Cevaptaki kod satırları ilk iki basamakta geçmez.
      const [early, last] = await page.locator('.clues').evaluate(el => {
        const p = [...el.querySelectorAll('p')].map(x => x.textContent);
        return [p.slice(0, 2).join(' '), p[2]];
      });
      expect(last).toContain(answers[i]);
      expect(early).not.toContain(answers[i]);
      await lab.click('#close');
    }
    // Kaldığı basamak hatırlanır.
    await lab.click('#clue');
    await expect(page.locator('.clues li')).toHaveCount(3);
  });
}

test('günlük denemeleri, düzelen hatayı ve kodun değişimini gösterir', async ({lab, page}) => {
  await lab.write(landWrong);
  await lab.check();
  await lab.check(); // Aynı kod ikinci deneme sayılmaz.
  await lab.click('#journey');
  await expect(trip(page, 5)).toContainText('Sürüyor');
  await trip(page, 5).locator('summary').click();
  await expect(trip(page, 5)).toContainText('1 deneme · henüz geçmedi');
  await expect(trip(page, 5)).toContainText('Üzerinde çalıştığın hatalar');
  await lab.click('#close');

  await lab.click('#clue');
  await lab.click('#clueTry');
  await lab.write(landRight);
  await lab.check();
  await page.reload();
  await lab.click('#journey');
  await expect(trip(page, 5).locator('summary')).toContainText('İpucuyla');
  await trip(page, 5).locator('summary').click();
  await expect(trip(page, 5)).toContainText('2 deneme');
  await expect(trip(page, 5)).toContainText('Düzelttiğin hatalar');
  await expect(trip(page, 5).locator('.slips')).toContainText('IndexError');
  await expect(trip(page, 5).locator('.diff .cut')).toHaveText('−        for c in range(9):');
  await expect(trip(page, 5).locator('.diff .add')).toContainText('range(len(grid[0]))');
});

test('geçilen ısınma boş sayfadan yazılır, ilk kod korunur', async ({lab, page}) => {
  await lab.click('#toWarm');
  await lab.click('#part1');
  await expect(page.locator('#fromBlank')).toHaveCount(0);
  await lab.writeSample();
  await lab.check();
  await lab.click('#fromBlank');
  await expect(lab.heading).toHaveText('Şimdi sen yaz: satir_say');
  expect(await lab.editor.inputValue()).not.toMatch(/^def /m);
  await lab.run();
  await expect(lab.heading).toHaveText('satir_say henüz yok');
  await lab.write(good);
  await lab.check();
  await expect(lab.results).toContainText('Bu kez her satırı sen yazdın.');
  await expect(page.locator('#part1')).toHaveClass(/fresh/);
  await lab.click('#toFirst');
  await expect(lab.editor).toHaveValue(/return len\(grid\)/);

  await lab.click('#journey');
  await expect(trip(page, 1).locator('summary')).toContainText('Kodu görerek');
  await expect(trip(page, 1).locator('summary')).toContainText('Boş sayfa · Yardımsız');
  // Yeniden yazmak boş sayfayla başlar.
  await trip(page, 1).locator('summary').click();
  await lab.click('#goBlank1');
  expect(await lab.editor.inputValue()).not.toMatch(/^def /m);
});

test('günlükten önce geçilen aşamaya yardım bilgisi uydurulmaz', async ({lab, page}) => {
  await page.evaluate(code => {
    localStorage.clear();
    localStorage.setItem('ada-atolye-yol-kod11', code);
    localStorage.setItem('ada-atolye-yol-gecen11', code);
  }, landRight);
  await page.reload();
  await lab.click('#journey');
  await expect(trip(page, 5).locator('summary')).toContainText('Kayıttan önce');
  await expect(trip(page, 5).locator('summary')).not.toContainText('Yardımsız');
  // Orta seviyedeyken de Kolay'ın sıradaki aşaması açılabilir.
  await lab.click('#close');
  await lab.click('#difficulty');
  await lab.click('#rank1');
  await lab.click('#journey');
  await lab.click('#doNext');
  await expect(lab.heading).toHaveText('İlk kareyi sıradan al');
});

test('günlükteki kod metin olarak gösterilir ve ekrana sığar', async ({lab, page}) => {
  await lab.write(landWrong + '  # <img src=x onerror=alert(1)>');
  await lab.check();
  await lab.write(landRight + '  # <b>uzun</b> ' + 'x'.repeat(120));
  await lab.check();
  await lab.click('#journey');
  await trip(page, 5).locator('summary').click();
  await expect(modal(page).locator('.diff img, .diff b')).toHaveCount(0);
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({width, height});
    expect(await page.locator('#dialog').evaluate(d => d.scrollWidth - d.clientWidth), width + 'px').toBeLessThan(3);
  }
  await lab.click('#close');
  await lab.expectNoOverflow(['header', '#labTitle', '#path', '#studio', 'body']);
});
