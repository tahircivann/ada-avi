// Öğrenme adımlarını test_runner.py için JSON olarak yazar.
import {pathSteps, warmups} from '../../src/path.js';

const all = [...pathSteps, ...warmups];

console.log(JSON.stringify(all.filter(s => s.cases).map(s => ({
  label: s.label, starter: s.starter, solution: s.solution,
  helper: [...s.uses.map(i => all[i].solution), s.driver].join('\n\n'),
  cases: [s.map, ...s.cases.map(([, map]) => map)].map(grid => ({grid, expected: Number(s.expect(grid))})),
}))));
