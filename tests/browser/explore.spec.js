import {test, expect} from './lab.js';

test('Keşif puanı ve Pilot ipuçları seviyeye göre ayrılır', async ({lab, page}) => {
  const rank = async i => { await lab.click('#difficulty'); await lab.click('#rank' + i); };
  const score = page.locator('#score'), hint = page.locator('#hint');
  await lab.click('#labToggle');
  await lab.click('#matrix');
  await expect(score).toHaveText('0');
  await lab.click('#answers button:nth-child(2)');
  await expect(score).toHaveText('1');
  await rank(1);
  await expect(score).toHaveText('0');
  await lab.click('#pilot');
  await hint.click();
  await expect(hint).toHaveText('İpucu (1)');
  await lab.click('#matcells button:first-of-type');
  await expect(hint).toBeEnabled();
  await hint.click();
  await expect(hint).toHaveText('İpucu (0)');
  await expect(hint).toBeDisabled();
  await rank(2);
  await expect(hint).toBeDisabled();
  await lab.click('#exitpilot');
  await rank(0);
  await expect(score).toHaveText('1');
});
