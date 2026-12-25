import {test, expect} from './lab.js';

for (const [rank, name, total] of [[0, 'Kolay', 12], [1, 'Orta', 16], [2, 'Zor', 20]]) {
  test(`${name} seviyedeki dört görevin örnek çözümü geçer`, async ({lab, page}) => {
    await lab.click('#matrix');
    await lab.click('#difficulty');
    await lab.click('#rank' + rank);
    for (let task = 0; task < 4; task++) {
      await lab.click('#lesson' + task);
      if (rank === 0 && task === 0) await lab.lastStep();
      await lab.writeSample();
      await lab.check();
      await expect(lab.count).toHaveText(`${total} / ${total}`);
    }
    // Kolay seviyenin ilk görevi ancak altı adımın hepsi bitince tamamlanır.
    await expect(page.locator('.lesson.won')).toHaveCount(rank === 0 ? 3 : 4);
    await page.reload();
    await expect(page.locator('.lesson.won')).toHaveCount(rank === 0 ? 3 : 4);
  });
}

test('Zor seviye girdinin değişmesini yakalar', async ({lab}) => {
  await lab.click('#difficulty');
  await lab.click('#rank2');
  const code = await lab.writeSample();
  expect(code).toContain('grid = [row[:] for row in grid]');
  await lab.write(code.replace('grid = [row[:] for row in grid]', 'grid = grid[:]'));
  await lab.check();
  await expect(lab.results).toContainText('Girdi değişti');
});

test('BFS görevi yığın kullanımını yakalar', async ({lab}) => {
  await lab.click('#lesson1');
  const code = await lab.writeSample();
  await lab.write(code.replace('.popleft()', '.pop()'));
  await lab.check();
  await expect(lab.results).toContainText('BFS');
});

test('print çıktısı ve test penceresi çalışır', async ({lab}) => {
  await lab.lastStep();
  await lab.write('def ada_say(grid):\n    print("Deneme", len(grid))\n    return 17');
  await lab.check();
  await expect(lab.results).toContainText('dönen 17');
  await lab.click('#print');
  await expect(lab.stdout).toContainText('Deneme 5');
  await lab.click('#showSuite');
  await lab.click('#case1');
  await lab.click('#casePlay');
  await expect(lab.step).toHaveText(/^1 \//);
});

test('çizilen harita ilk test olur', async ({lab}) => {
  await lab.click('#lesson2');
  await lab.writeSample();
  await lab.click('#edit');
  await lab.click('#solid');
  await lab.click('#explore');
  await lab.check();
  await expect(lab.count).toHaveText('12 / 12');
});
