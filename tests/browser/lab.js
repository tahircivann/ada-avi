import {test as base, expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const page_url = pathToFileURL(resolve('index.html')).href;
export const WIDTHS = [[320, 568], [375, 800], [412, 896], [590, 760], [768, 980], [901, 690], [1050, 730], [1366, 768], [1600, 970]];

/** Satır listesinden Python kodu üretir. */
export const py = (...lines) => lines.join('\n');

/** tara'yı çağıran, istenirse gövdesi değiştirilen ada_say. */
export const counter = (...body) => py(
  'def ada_say(grid):',
  '    ada = 0',
  '    for r in range(len(grid)):',
  '        for c in range(len(grid[r])):',
  '            if grid[r][c] == "1":',
  ...body.map(line => '                ' + line),
  '    return ada');

class Lab {
  constructor(page) {
    this.page = page;
    for (const [name, selector] of Object.entries({
      topic: '#topic', heading: '#heading', desc: '#desc', results: '#results', stdout: '#stdout',
      count: '#checkCount', step: '#traceIndex', editor: '#codeInput', bubble: '#robotSay',
      jump: '#jumpChange', path: '#path',
    })) this[name] = page.locator(selector);
  }

  click(selector) { return this.page.locator(selector).click(); }

  /** Kolay seviyenin kısa görevi: tara hazır, ada_say yazılır. */
  openTask() { return this.click('#toTask'); }

  async write(code) { await this.editor.fill(code); }

  /** Örnek çözümü editöre yazar ve döndürür. */
  async writeSample() {
    await this.click('#sample');
    const code = await this.page.locator('.sample').innerText();
    await this.click('#close');
    await this.write(code);
    return code;
  }

  /** Kodu çalıştırır. Kayıt açılırsa oynatmayı durdurur. */
  async run(button = '#execute') {
    await this.click(button);
    await expect(this.page.locator('#execute')).not.toHaveClass(/busy/, {timeout: 40_000});
    const play = this.page.locator('#tracePlay');
    if (await play.isVisible() && (await play.innerText()).includes('Duraklat')) await play.click();
  }

  /** Kodu çalıştırıp editöre ve test sonucuna döner. */
  async check() {
    await this.run();
    if (await this.page.locator('#traceClose').isVisible()) await this.click('#traceClose');
  }

  scrub(index) {
    return this.page.locator('#traceRange').evaluate((el, i) => {
      el.value = i < 0 ? el.max : i;
      el.dispatchEvent(new Event('input'));
    }, index);
  }

  /** Kaydın her adımındaki robot balonunu "tür:metin" olarak toplar. */
  bubbles() {
    return this.page.evaluate(() => {
      const range = document.querySelector('#traceRange'), bubble = document.querySelector('#robotSay'), seen = new Set();
      for (let i = 0; i <= +range.max; i++) {
        range.value = i;
        range.dispatchEvent(new Event('input'));
        if (!bubble.hidden) seen.add(bubble.className + ':' + bubble.textContent);
      }
      return [...seen];
    });
  }

  /** Verilen ekran boyutlarında yana taşan bölümleri bekler: hiç olmamalı. */
  async expectNoOverflow(selectors, sizes = WIDTHS) {
    for (const [width, height] of sizes) {
      await this.page.setViewportSize({width, height});
      await expect.poll(() => this.page.evaluate(list => list
        .map(s => [s, document.querySelector(s)])
        .filter(([, el]) => !el.hidden && el.scrollWidth - el.clientWidth > 2)
        .map(([s]) => s), selectors), {message: `${width}x${height} taşma`}).toEqual([]);
    }
  }
}

export const test = base.extend({
  lab: async ({page}, use) => {
    const problems = [];
    page.on('pageerror', e => problems.push('Sayfa hatası: ' + e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) problems.push('Ağ isteği: ' + r.url()); });
    await page.goto(page_url);
    await expect(page.locator('#heading')).not.toBeEmpty();
    // İlk açılış ısınmadır. Diğer testler mülakatın ilk aşamasından başlar.
    await page.locator('#toTalk').click();
    await use(new Lab(page));
    expect(problems, 'Oyun hatasız ve çevrimdışı çalışmalı').toEqual([]);
  },
});
export {expect};
