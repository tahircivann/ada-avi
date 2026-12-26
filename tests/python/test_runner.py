import json
import pathlib
import subprocess
import sys
import textwrap
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'src'))
import runner

GRID = ['1110011', '1100111', '0100001', '0011100', '0011000']


def grade(code, helper='', cases=None, task=0):
    request = dict(code=textwrap.dedent(code), helper=helper, task=task, cases=cases or [dict(grid=GRID, expected=3)])
    return json.loads(runner.grade(json.dumps(request)))


def roles(code, name='ada_say'):
    return runner.find_roles(textwrap.dedent(code), 'cozum.py')['cozum.py', name]


class LearningSteps(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        out = subprocess.run(['node', str(ROOT / 'tests/python/steps.mjs')], capture_output=True, text=True, check=True)
        cls.steps = {s['label']: s for s in json.loads(out.stdout)}

    def passed(self, label, code):
        step = self.steps[label]
        checks = grade(code, step['helper'], step['cases']).get('checks', [])
        return len(checks) == len(step['cases']) and all(c['ok'] for c in checks)

    def test_samples_pass_and_starters_fail(self):
        self.assertEqual(len(self.steps), 21)
        for label, step in self.steps.items():
            with self.subTest(step=label):
                self.assertTrue(self.passed(label, step['solution']))
                self.assertFalse(self.passed(label, step['starter']))

    def test_call_is_recorded_before_its_effect(self):
        # Oyuncu kendi yardımcı fonksiyonlarını yazabilir. isaretle, çağıranın baktığı karede izlenir.
        step = self.steps['tekrarla1']
        code = step['solution'].replace("grid[a][b] = '0'", 'isaretle(grid, a, b)')
        code += "\n\ndef isaretle(grid, r, c):\n    grid[r][c] = '0'"
        rows = grade(code, step['helper'], step['cases'])['checks'][0]['steps']
        calls = [i for i, s in enumerate(rows) if s[19] and s[19][0] == 'isaretle']
        self.assertTrue(calls)
        for i in calls:
            r, c = rows[i][19][1]
            cell = r * len(step['cases'][0]['grid'][0]) + c
            self.assertNotIn(cell, rows[i][6], 'çağrı anında kare henüz işaretsiz olmalı')
            self.assertIn(cell, rows[i + 1][6])
            self.assertEqual(rows[i + 1][15], 'isaretle')
        # isaretle içindeyken bakılan kare, çağıran fonksiyondaki adıyla bildirilir.
        self.assertIn(['a', 'b'], [s[13][:2] for s in rows if s[15] == 'isaretle' and s[13]])

    def test_split_for_header_never_shows_stale_neighbour(self):
        step = self.steps['tekrarla1']
        rows = grade(step['solution'], step['helper'], step['cases'])['checks'][0]['steps']
        looks = [(s[7]['x'], s[7]['y'], *s[13][2:]) for s in rows if s[13] and s[7].get('x') is not None and s[1] == 9 and not s[0]]
        self.assertTrue(looks)
        for x, y, a, b in looks:
            self.assertEqual(abs(a - x) + abs(b - y), 1)

    def test_warmup_counter_is_followed_only_in_own_code(self):
        def counts(label):
            step = self.steps[label]
            return [s[4] for s in grade(step['solution'], step['helper'], step['cases'])['checks'][0]['steps']]
        self.assertEqual(max(counts('satir_kara')), 4)
        self.assertEqual(sorted(set(counts('kara_say'))), [0, 2, 4, 5])
        # BFS aşamasının hazir.py dosyasındaki kara_say, ekrandaki sayacı oynatmamalı. Yalnızca sonuç görünür.
        self.assertEqual(set(counts('tekrarla1')), {0, self.steps['tekrarla1']['cases'][0]['expected']})

    def test_typical_mistakes_are_caught(self):
        bfs, dfs, buggy = (self.steps[k] for k in ('yorumdan1', 'dfs1', 'hata bul1'))
        edge, side, mark = ('0 <= b <= n', '0 <= b < n'), ('(x, y+1), (x, y+1)', '(x, y+1), (x, y-1)'), ('q.append((a, b))', "grid[a][b] = '0'\n                    q.append((a, b))")
        def fixed(*pairs):
            code = buggy['starter']
            for old, new in pairs:
                self.assertIn(old, code)
                code = code.replace(old, new)
            return code
        self.assertTrue(self.passed('hata bul1', fixed(edge, side, mark)))
        mistakes = {
            # Üç hatadan biri bile kalırsa aşama geçilmez.
            'hata bul1': [fixed(edge, side), fixed(edge, mark), fixed(side, mark)],
            # Alt sınır unutulursa eksi indeks haritanın öbür ucundan okur.
            'yorumdan1': [bfs['solution'].replace('0 <= a < m', 'a < m'), bfs['solution'].replace('while q:', 'if q:'), bfs['solution'].replace("== '1'", '== 1')],
            'dfs1': [dfs['solution'].replace("    grid[r][c] = '0'\n", ''), dfs['solution'].replace('    tara(grid, r, c - 1)\n', ''),
                     dfs['solution'].replace('0 <= r < m', 'r < m')],
        }
        for label, codes in mistakes.items():
            for code in codes:
                with self.subTest(step=label, code=code):
                    self.assertFalse(self.passed(label, code))


class VariableRoles(unittest.TestCase):
    def test_names_come_from_usage(self):
        code = '''
            def ada_say(harita):
                toplam = 0
                bakilan = set()
                for sat in range(len(harita)):
                    for sut in range(len(harita[0])):
                        if harita[sat][sut] == "1" and (sat, sut) not in bakilan:
                            toplam += 1
                            bekleyen = [(sat, sut)]
                            bakilan.add((sat, sut))
                            while bekleyen:
                                p1, p2 = bekleyen.pop()
                                for d1, d2 in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                                    k1, k2 = p1 + d1, p2 + d2
                                    if 0 <= k1 < len(harita) and 0 <= k2 < len(harita[0]) and harita[k1][k2] == "1" and (k1, k2) not in bakilan:
                                        bakilan.add((k1, k2))
                                        bekleyen.append((k1, k2))
                return toplam
        '''
        found = roles(code)
        self.assertEqual(found['here'][:2], (('p1', 'p2'), ('sat', 'sut')))
        self.assertEqual(found['near'][0], ('k1', 'k2'))
        self.assertEqual((found['count'][0], found['queue'][0], found['seen'][0]), ('toplam', 'bekleyen', 'bakilan'))
        check = grade(code)['checks'][0]
        self.assertTrue(check['ok'])
        self.assertEqual({s[2] for s in check['steps']} - {-1}, set(range(35)), 'robot bütün kareleri gezmeli')
        self.assertEqual(max(s[4] for s in check['steps']), 3)

    def test_row_and_column_order_follows_indexing(self):
        code = '''
            def git(g, y, x):
                if y < 0 or x < 0 or y >= len(g) or x >= len(g[0]) or g[y][x] != "1":
                    return
                g[y][x] = "0"
                for yy, xx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                    git(g, yy, xx)
        '''
        found = roles(code, 'git')
        self.assertEqual(found['here'][0], ('y', 'x'))
        self.assertNotIn(('x', 'y'), found['here'])
        self.assertEqual(found['near'][0], ('yy', 'xx'))

    def test_popped_pair_is_current_cell_even_if_never_indexed(self):
        for take in ('pop', 'popleft'):
            with self.subTest(take=take):
                found = roles(f'''
                    def gez(g, sira):
                        while sira:
                            a, b = sira.{take}()
                            for m, n in ((a+1, b), (a, b+1)):
                                g[m][n] = "0"
                ''', 'gez')
                self.assertEqual(found['here'][0], ('a', 'b'))
                self.assertEqual(found['near'][0], ('m', 'n'))
                self.assertEqual(found['queue'][0], 'sira')

    def test_popped_x_y_is_read_as_row_y_column_x(self):
        code = '''
            def gez(g, sira):
                while sira:
                    x, y = sira.pop()
                    g[y][x] = "0"
        '''
        self.assertEqual(roles(code, 'gez')['here'][0], ('y', 'x'))


class Errors(unittest.TestCase):
    def test_syntax_error_has_line(self):
        self.assertEqual(grade('def ada_say(grid)\n    return 0')['syntax']['line'], 1)

    def test_endless_loop_stops(self):
        check = grade('def ada_say(grid):\n    while True:\n        pass')['checks'][0]
        self.assertEqual(check['error']['name'], 'TimeoutError')
        self.assertTrue(check['cut'])

    def test_result_must_be_int(self):
        self.assertFalse(grade('def ada_say(grid):\n    return 3.0')['checks'][0]['ok'])


if __name__ == '__main__':
    unittest.main()
