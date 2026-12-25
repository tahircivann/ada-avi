// Öğrenme adımlarını test_runner.py için JSON olarak yazar.
import {pathSteps} from '../../src/path.js';

console.log(JSON.stringify(pathSteps.filter(s => s.cases).map(s => ({
  label: s.label, starter: s.starter, solution: s.solution,
  helper: [...s.uses.map(i => pathSteps[i].solution), s.driver].join('\n\n'),
  cases: [s.map, ...s.cases.map(([, map]) => map)].map(grid => ({grid, expected: Number(s.expect(grid))})),
}))));
