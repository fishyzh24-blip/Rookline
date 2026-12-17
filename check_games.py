"""Reconcile scores, opening pairs, PGNs, standalone viewer payloads and evaluation samples."""
import csv
import hashlib
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent / 'records'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check_arm(rows, arm):
    counts = Counter(i for i, color in rows)
    n = len(rows)
    w, d, loss = (counts[i] for i in range(3))
    p = (w + d / 2) / n
    require((arm['w'], arm['d'], arm['l'], arm['n']) == (w, d, loss, n), 'Game counts')
    require(arm['score'] == p and abs(arm['points']-p*n) < 1e-8, 'Score')
    if 0 < p < 1:
        require(abs(400 * math.log10(p/(1-p)) - arm['delta_elo']) < 1e-8, 'Elo conversion')
    if 'white' in arm:
        for c in ('white', 'black'):
            check_arm([(i, color) for i, color in rows if c == color], arm[c])


def games(folder):
    root = ROOT / folder
    with (root / 'Tournament.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    data = json.loads((root/'results.json').read_bytes())
    html = (root/'Report.html').read_text(encoding='utf8')
    embedded = json.JSONDecoder().raw_decode(html[html.index(',report={"scores"') + 8:])[0]
    items = json.JSONDecoder().raw_decode(html[html.index(',games=[{"id"') + 7:])[0]
    require(data == embedded and len(items) == len(rows) == data['total'], 'Viewer payload')
    require(len(set(r['Round'] for r in rows)) == len(rows), 'Repeated round')
    require(sum('S' in r['Pair'] for r in rows) == data['sf'], 'Stockfish count')
    require(sum(r['Termination'] == 'TIME_FORFEIT' for r in rows) == data['flags'], 'Forfeits')
    book = defaultdict(dict)
    arms = defaultdict(list)
    primary, subset, wins, archive = [], [], [], []
    for r, item in zip(rows, items, strict=True):
        pgn = item['pgn']
        archive.append(pgn)
        raw = pgn.replace('\n', '\r\n').encode()
        key = r['Round']
        require(hashlib.sha256(raw).hexdigest() == r['SHA256'], 'Individual PGN ' + key)
        headers = dict(re.findall(r'^\[(\w+) "([^"]*)"\]$', pgn, re.M))
        for k in ['Round','White','Black','Result','Termination','ECO']:
            require(headers[k] == r[k], 'Header ' + k + ' ' + key)
        base, pair = r['Base ms'], r['Pair']
        inc, label = {'400':('12','0.4+0.012'), '4000':('40','4+0.04'), '10000':('100','10+0.1')}[base]
        require(r['Increment ms'] == inc and headers['TimeControl'] == label, 'Clock')
        order = pair if r['White'] == data['names'][pair[0]] else pair[::-1]
        require([data['names'][p] for p in order] == [r['White'],r['Black']], 'Players')
        x = ['1-0','1/2-1/2','0-1'].index(r['Result'])
        if pair != order:
            x = 2-x
        require(float(r['First player points']) == 1 - x/2, 'Points')
        require((key,int(base),pair,order,x,r['Result'],r['Termination']) ==
                tuple(item[k] for k in ['id','b','p','r','x','score','reason']), 'Viewer game')
        moves = re.sub(r'\{[^}]*\}|\d+\.+', ' ', pgn.split('\n\n')[1]).split()
        require(moves[-1] == r['Result'] and len(moves) == 1+item['plies'], 'Move count ' + key)
        idx = r['Opening']
        book[base,pair,idx][order] = tuple(moves[:16])
        outcome = (x, 'white' if order == pair else 'black')
        arms[base,pair].append(outcome)
        if base == '400' and pair == 'CS' and 2 <= int(idx) < 502:
            primary.append(outcome)
            subset.append(pgn)
        if pair in ('CS','AS','VS') and x == 0:
            wins.append(pgn)
    require(''.join(archive) == (root/'Tournament.pgn').read_text(encoding='utf8'), 'Main PGN')
    require(''.join(wins) == (root/'Wins.pgn').read_text(encoding='utf8'), 'Highlights')
    require(len(book)*2 == len(rows), 'Opening count')
    for orders in book.values():
        require(len(orders) == 2 and len(set(orders.values())) == 1, 'Missing color pair')
    for (base,pair), values in arms.items():
        check_arm(values, data['scores'][base]['arms'][pair])
    if folder == 'test-01':
        require(len(subset)==1000 and len(wins)==124 and len(rows)==1396, 'Sample size')
        check_arm(primary, data['first500'])
        require(''.join(subset) == (root/'First-1000.pgn').read_text(encoding='utf8'), 'Primary sample')
    print(folder, len(rows), 'games verified across', len(book), 'color pairs')
    return book


def check():
    fast = games('test-01')
    if (ROOT/'stc').is_dir():
        for (base,pair,idx), block in games('stc').items():
            require(base=='10000' and pair=='CS' and fast['400',pair,idx]==block, 'STC vs fast start')
    with (ROOT/'analysis.csv').open(encoding='utf8', newline='') as f:
        curves = list(csv.DictReader(f))
    require(len(set((r['game'],r['ply']) for r in curves))==len(curves)==5425, 'Analysis count')
    gaps = []
    for r in curves:
        if r['T_type']==r['S_type']=='cp':
            delta = int(r['T_white'])-int(r['S_white'])
            require(delta==int(r['T_minus_S_cp']), 'Score difference')
            gaps.append(abs(delta))
    require(len(gaps)==5314 and median(gaps)==10, 'Median gap')
    require(sum(r['T_selected']==r['S_selected'] for r in curves)==3436, 'Best move agreement')
    print(len(curves), 'positions checked, median gap', median(gaps), 'centipawns')


if __name__ == '__main__':
    check()
