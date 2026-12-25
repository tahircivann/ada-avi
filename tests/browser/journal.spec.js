// Kademeli ipucu, boş sayfadan yazma turu ve öğrenme günlüğü.
import {test, expect, py, WIDTHS} from './lab.js';

const good = py('def isaretle(grid, r, c):', '    grid[r][c] = "0"');
const landRight = py('def kara_mi(grid, r, c):', '    return 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == "1"');
const landWrong = py('def kara_mi(grid, r, c):', '    return grid[r][c] == "1"');
const modal = page => page.locator('#modal');
const trip = (page, i) => page.locator('#trip' + i);

test('ipucu önce sorar, kodu en son gösterir', async ({lab, page}) => {
  for (let i = 0; i < 6; i++) {
    await lab.click('#part' + i);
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
    const answers = ['0 <= r < len(grid)', "grid[r][c] = '0'", '(r + 1, c)', 'komsular(r, c)', 'bekleyenler.popleft()', 'ada += 1'];
    expect(last).toContain(answers[i]);
    expect(early).not.toContain(answers[i]);
    await lab.click('#close');
  }
  // Kaldığı basamak hatırlanır.
  await lab.click('#clue');
  await expect(page.locator('.clues li')).toHaveCount(3);
});

test('günlük denemeleri, düzelen hatayı ve kodun değişimini gösterir', async ({lab, page}) => {
  await lab.write(landWrong);
  await lab.check();
  await lab.check(); // Aynı kod ikinci deneme sayılmaz.
  await lab.click('#journey');
  await expect(trip(page, 0)).toContainText('Sürüyor');
  await trip(page, 0).locator('summary').click();
  await expect(trip(page, 0)).toContainText('1 deneme · henüz geçmedi');
  await expect(trip(page, 0)).toContainText('Üzerinde çalıştığın hatalar');
  await lab.click('#close');

  await lab.click('#clue');
  await lab.click('#clueTry');
  await lab.write(landRight);
  await lab.check();
  await page.reload();
  await lab.click('#journey');
  await expect(trip(page, 0).locator('summary')).toContainText('İpucuyla');
  await trip(page, 0).locator('summary').click();
  await expect(trip(page, 0)).toContainText('2 deneme');
  await expect(trip(page, 0)).toContainText('Düzelttiğin hatalar');
  await expect(trip(page, 0).locator('.slips')).toContainText('IndexError');
  await expect(trip(page, 0).locator('.diff .cut')).toHaveText('−    return grid[r][c] == "1"');
  await expect(trip(page, 0).locator('.diff .add')).toContainText('0 <= r < len(grid)');
});

test('geçilen adım boş sayfadan yazılır, ilk kod korunur', async ({lab, page}) => {
  await lab.click('#part1');
  await expect(page.locator('#fromBlank')).toHaveCount(0);
  await lab.writeSample();
  await lab.check();
  await lab.click('#fromBlank');
  await expect(lab.heading).toHaveText('Şimdi sen yaz: isaretle');
  expect(await lab.editor.inputValue()).not.toMatch(/^def /m);
  await lab.run();
  await expect(lab.heading).toHaveText('isaretle henüz yok');
  await lab.write(good);
  await lab.check();
  await expect(lab.results).toContainText('Bu kez her satırı sen yazdın.');
  await expect(page.locator('#part1')).toHaveClass(/fresh/);
  await lab.click('#toFirst');
  await expect(lab.editor).toHaveValue(/grid\[r\]\[c\] = '0'/);

  await lab.click('#journey');
  await expect(trip(page, 1).locator('summary')).toContainText('Kodu görerek');
  await expect(trip(page, 1).locator('summary')).toContainText('Boş sayfa · Yardımsız');
  // Yeniden yazmak boş sayfayla başlar.
  await trip(page, 1).locator('summary').click();
  await lab.click('#goBlank1');
  expect(await lab.editor.inputValue()).not.toMatch(/^def /m);
});

test('günlükten önce geçilen adıma yardım bilgisi uydurulmaz', async ({lab, page}) => {
  await page.evaluate(code => {
    localStorage.clear();
    localStorage.setItem('ada-atolye-yol-kod0', code);
    localStorage.setItem('ada-atolye-yol-gecen0', code);
  }, landRight);
  await page.reload();
  await lab.click('#journey');
  await expect(trip(page, 0).locator('summary')).toContainText('Kayıttan önce');
  await expect(trip(page, 0).locator('summary')).not.toContainText('Yardımsız');
  // Orta seviyedeyken de adım açılabilir.
  await lab.click('#close');
  await lab.click('#difficulty');
  await lab.click('#rank1');
  await lab.click('#journey');
  await lab.click('#doNext');
  await expect(lab.heading).toHaveText('Şimdi sen yaz: kara_mi');
});

test('günlükteki kod metin olarak gösterilir ve ekrana sığar', async ({lab, page}) => {
  await lab.write(landWrong + '  # <img src=x onerror=alert(1)>');
  await lab.check();
  await lab.write(landRight + '  # <b>uzun</b> ' + 'x'.repeat(120));
  await lab.check();
  await lab.click('#journey');
  await trip(page, 0).locator('summary').click();
  await expect(modal(page).locator('.diff img, .diff b')).toHaveCount(0);
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({width, height});
    expect(await page.locator('#dialog').evaluate(d => d.scrollWidth - d.clientWidth), width + 'px').toBeLessThan(3);
  }
  await lab.click('#close');
  await lab.expectNoOverflow(['header', '#labTitle', '#path', '#studio', 'body']);
});
