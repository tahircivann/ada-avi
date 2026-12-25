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

for (const [width, height] of [[1440, 900], [901, 690], [698, 757], [390, 844], [320, 568]]) {
  test(`adım adım ilerlerken etiketler ayrı, vurgulanan satır görünür (${width}px)`, async ({lab, page}) => {
    await page.setViewportSize({width, height});
    await lab.lastStep();
    await lab.writeSample();
    await lab.run('#debug');
    // Sayfa oyunun başına kayana kadar bekler.
    if (width <= 900) await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#root, main').getBoundingClientRect().top))).toBeLessThan(2);
    const problems = await page.evaluate(async () => {
      const frame = () => new Promise(done => requestAnimationFrame(done));
      const range = document.querySelector('#traceRange'), found = [], box = el => el.getBoundingClientRect();
      const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const size = () => ['#deck', '#codeBox'].map(s => document.querySelector(s).offsetHeight).join();
      let before = size();
      for (let i = 0; i <= Math.min(+range.max, 110); i++) {
        range.value = i;
        range.dispatchEvent(new Event('input'));
        // Alttaki kartın boyu değişirse harita bir sonraki karede yeniden yerleşir. Diğer adımlarda yerleşim hemen biter,
        // kare beklemek ekran kartı olmayan CI'da testi dakikalarca uzatır.
        if (size() !== before) { await frame(); await frame(); before = size(); }
        const named = [...document.querySelectorAll('#labels .axis.named')];
        const others = [...document.querySelectorAll('#labels .axis, #hud > *, #viewtools > .glass, #deck')].filter(el => el.offsetWidth);
        for (const a of named) for (const b of others) if (a !== b && hit(box(a), box(b))) found.push(`${i}: ${a.textContent} / ${b.id || b.textContent.trim().slice(0, 20)}`);
        const live = document.querySelector('#under .live'), code = box(document.querySelector('#codeBox'));
        if (live) { const r = box(live); if (r.top < code.top - 1 || r.bottom > Math.min(code.bottom, innerHeight) + 1) found.push(`${i}: satır görünmüyor`); }
      }
      return found;
    });
    expect(problems).toEqual([]);
  });
}
