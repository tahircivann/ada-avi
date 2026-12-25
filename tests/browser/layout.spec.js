import {test, expect, counter} from './lab.js';

test('görev ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#editorActions', '#studio', 'body']);
});

test('izleme ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.lastStep();
  await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
  await lab.run();
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#tracebar', '#debugTools', '#studio', 'body']);
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`balon ilk karede üst panelin altında kalmaz (${width}px)`, async ({lab, page}) => {
    await page.setViewportSize({width, height});
    await lab.lastStep();
    await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
    await lab.run();
    for (let step = 0; step < 40; step += 3) {
      await lab.scrub(step);
      await expect.poll(() => page.evaluate(() => {
        const bubble = document.querySelector('#robotSay');
        if (bubble.hidden) return false;
        const b = bubble.getBoundingClientRect();
        return [...document.querySelector('#hud').children].some(el => {
          const p = el.getBoundingClientRect();
          return b.left < p.right - 1 && b.right > p.left + 1 && b.top < p.bottom - 1 && b.bottom > p.top + 1;
        });
      })).toBe(false);
    }
  });
}

for (const [width, height] of [[1440, 900], [901, 690], [768, 980], [390, 844], [320, 568]]) {
  test(`satır ve sütun sayısı numaraları örtmez (${width}px)`, async ({lab, page}) => {
    await page.setViewportSize({width, height});
    const covered = () => page.evaluate(() => {
      const box = el => el.getBoundingClientRect(), hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const rulers = [...document.querySelectorAll('#labels .ruler:not([hidden])')].map(box);
      const others = [...document.querySelectorAll('#labels .axis, #hud > *, #viewtools > .glass, #deck')].filter(el => el.offsetWidth);
      return [rulers.length, others.filter(el => rulers.some(r => hit(r, box(el)))).map(el => el.id || el.textContent.trim().slice(0, 20))];
    });
    await expect.poll(covered).toEqual([2, []]);
    await lab.click('#difficulty');
    await lab.click('#rank2');
    await lab.write('def ada_say(grid):\n    m, n = len(grid), len(grid[0])');
    await expect.poll(covered).toEqual([2, []]);
    // Harita döndürülünce de numaralar açıkta kalmalı.
    const map = await page.locator('#view canvas').boundingBox();
    await page.mouse.move(map.x + map.width / 2, map.y + map.height * .4);
    await page.mouse.down();
    await page.mouse.move(map.x + map.width / 2 + 90, map.y + map.height * .4, {steps: 4});
    await page.mouse.up();
    await lab.editor.focus();
    await expect.poll(covered).toEqual([2, []]);
  });
}
