// Vurgulanan satır, haritadaki olay ve balon aynı anda aynı şeyi anlatmalı.
import {test, expect} from './lab.js';

const steps = page => page.evaluate(() => {
  const $ = s => document.querySelector(s), range = $('#traceRange'), rows = [];
  for (let i = 0; i <= +range.max; i++) {
    range.value = i;
    range.dispatchEvent(new Event('input'));
    rows.push({
      line: $('#heading').textContent, say: $('#robotSay').hidden ? '' : $('#robotSay').textContent, marked: $('#visited').textContent,
      axes: [...document.querySelectorAll('#labels .axis.named')].map(x => x.textContent), text: $('#desc').textContent,
    });
  }
  return rows;
});

test.beforeEach(async ({lab}) => {
  await lab.lastStep();
  await lab.writeSample();
  await lab.run('#debug');
});

test('bir tıklama bir olaydır ve çağrı sonuçtan önce gelir', async ({page}) => {
  const rows = await steps(page), marks = rows.flatMap((r, i) => i && r.marked !== rows[i - 1].marked ? [i] : []);
  expect(marks).toHaveLength(17);
  for (const i of marks) {
    expect(rows[i].line).toBe("grid[r][c] = '0'");
    expect(rows[i].say).toBe('İşaretlendi · 1 → 0');
    expect(rows[i - 1].line).toMatch(/^isaretle\(/);
    expect(rows[i - 1].say).toBe('İşaretlenecek');
    expect(rows[i - 1].text.match(/\(\d+, \d+\)/)[0]).toBe(rows[i].text.match(/\(\d+, \d+\)/)[0]);
  }
  const look = rows.findIndex(r => r.line.startsWith('for kr'));
  expect(rows.slice(look, look + 5).map(r => r.say)).toEqual(['Kara · 1', 'Kara · koşul doğru', 'İşaretlenecek', 'İşaretlendi · 1 → 0', 'Beklemeye alındı']);
  // Oyuncunun her satırı bir kez görünür. Haritada karşılığı olmayan tek adım, sütunu henüz belli olmayan ilk döngü satırıdır.
  const idle = rows.filter((r, i) => i && JSON.stringify([r.say, r.marked, r.axes]) === JSON.stringify([rows[i - 1].say, rows[i - 1].marked, rows[i - 1].axes]));
  expect(idle.map(r => r.line)).toEqual(['for r in range(len(grid)):']);
});

test('satır satır görünüm her satırı gösterir ve yerini korur', async ({lab, page}) => {
  const toggle = page.locator('#stepMode'), events = +await page.locator('#traceRange').getAttribute('max');
  await lab.scrub(12);
  const line = await lab.heading.innerText(), text = await lab.desc.innerText();
  await toggle.click();
  await expect(toggle).toHaveText('Olay olay göster');
  expect(await lab.heading.innerText()).toBe(line);
  expect(await lab.desc.innerText()).toBe(text);
  const rows = await steps(page);
  expect(rows.length).toBeGreaterThan(events * 2);
  expect(rows.some(r => r.line.startsWith('satir_ok'))).toBe(true);
  // Bir değişken adı haritada aynı anda iki farklı değer göstermez.
  for (const r of rows) {
    const names = r.axes.flatMap(a => a.split(' = ')[0].split(', '));
    expect(new Set(names).size, r.line + ' ' + r.axes).toBe(names.length);
  }
  await toggle.click();
  await expect(page.locator('#traceRange')).toHaveAttribute('max', String(events));
});

test('balon olayın geçtiği karede durur', async ({lab, page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  const rows = await steps(page), look = rows.findIndex(r => r.line.startsWith('for kr'));
  const at = async i => {
    await lab.scrub(i);
    await page.waitForTimeout(1100);
    return lab.bubble.evaluate(b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y]; });
  };
  const visit = await at(look - 1), right = await at(look), mark = await at(look + 3);
  expect(Math.abs(right[0] - visit[0])).toBeGreaterThan(30);
  expect(Math.hypot(mark[0] - right[0], mark[1] - right[1])).toBeLessThan(3);
});
