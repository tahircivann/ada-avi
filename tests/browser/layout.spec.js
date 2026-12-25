import {test, counter} from './lab.js';

test('görev ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#path', '#missions', '#editorActions', '#studio', 'body']);
});

test('izleme ekranı hiçbir genişlikte yana taşmaz', async ({lab}) => {
  await lab.lastStep();
  await lab.write(counter('ada += 1', 'tara(grid, r, c)'));
  await lab.run();
  await lab.expectNoOverflow(['header', '#hud', '#deck', '#tracebar', '#debugTools', '#studio', 'body']);
});
