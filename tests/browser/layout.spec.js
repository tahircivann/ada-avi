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
