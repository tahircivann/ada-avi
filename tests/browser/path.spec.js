import {test, expect, py} from './lab.js';

const mine = [
  py('def kara_mi(grid, r, c):',
    '    # benim kodum',
    '    if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]):',
    '        return False',
    '    return grid[r][c] == "1"'),
  py('def isaretle(grid, r, c):', '    grid[r][c] = "0"'),
  py('def komsular(r, c):', '    return [(r, c+1), (r+1, c), (r, c-1), (r-1, c)]'),
];

test('altı adım sırayla biter, yazılan kod sonraki adıma taşınır ve kaydedilir', async ({lab, page}) => {
  await expect(lab.topic).toContainText('Adım 1 / 6');
  for (let i = 0; i < 6; i++) {
    await expect(page.locator('#part' + i)).toHaveAttribute('aria-pressed', 'true');
    if (mine[i]) await lab.write(mine[i]);
    else await lab.writeSample();
    await lab.run();
    await lab.scrub(-1);
    await expect(lab.heading).toContainText('Doğru');
    await expect(lab.jump).toHaveText(i < 5 ? 'Sonraki adım' : 'Sonraki görev');
    if (i === 3) await expect(lab.desc).toContainText('adanın kalanı işaretsiz');
    if (i < 5) await lab.jump.click();
    if (i === 2) {
      await lab.click('#givenFile');
      await expect(lab.editor).toHaveValue(/Adım 1 · senin kodun[^]*benim kodum[^]*Adım 3 · senin kodun/);
      await lab.click('#myFile');
    }
  }
  await lab.click('#traceClose');
  await expect(page.locator('#lesson0')).toHaveClass(/won/);
  await lab.click('#classic');
  await expect(page.locator('#modal .classic .block')).toHaveCount(2);
  await lab.click('#close');

  await page.reload();
  await expect(lab.topic).toContainText('Adım 6 / 6');
  await lab.click('#part0');
  await expect(lab.editor).toHaveValue(/benim kodum/);
});

test('atlanan adımların yerine örnek çözüm gelir', async ({lab}) => {
  await lab.click('#part4');
  await lab.click('#givenFile');
  await expect(lab.editor).toHaveValue(/Adım 1 · örnek çözüm\ndef kara_mi/);
});

test('doldurulmamış boşluk ve eksik sınır açıkça anlatılır', async ({lab}) => {
  // Boşluk varken Python çalışmaz, önce boş satırlar söylenir.
  await lab.run();
  await expect(lab.heading).toHaveText('Satır 2, 3 hâlâ boş');
  await expect(lab.results).toContainText('r geçerli bir satır mı?');
  await expect(lab.count).toHaveText('– / 9');
  expect(await lab.editor.evaluate(e => e.value.slice(e.selectionStart, e.selectionEnd))).toBe('...');
  await lab.run('#runAnyway');
  await lab.scrub(-1);
  await expect(lab.desc).toContainText('Satır 2, 3 hâlâ boş, hata bundan olabilir.');
  await expect(lab.desc).toContainText('karesini okumak istedi');
  await lab.click('#traceClose');
  await lab.click('#part2');
  await lab.run();
  await lab.run('#runAnyway');
  await lab.scrub(-1);
  await expect(lab.desc).toContainText('henüz doldurmadığın bir ... var');
});

test('adımlar yalnızca Kolay seviyenin ilk görevinde görünür', async ({lab}) => {
  await expect(lab.path).toBeVisible();
  await lab.click('#lesson1');
  await expect(lab.path).toBeHidden();
  await lab.click('#lesson0');
  await lab.click('#difficulty');
  await lab.click('#rank1');
  await expect(lab.path.locator('button')).toHaveText(['Mülakat aşamaları 0/5']);
  await expect(lab.topic).toContainText('Kod görevi 1 / 4');
  await lab.click('#difficulty');
  await lab.click('#rank0');
  await expect(lab.path).toBeVisible();
});
