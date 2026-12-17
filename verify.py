"""Recompute the published Round 20 scores and compare the three game records.

Python 3.10+ standard library. No external processes or network. Only supports
this tournament's specific export format. Does not referee chess positions.
"""
import csv
import hashlib
import json
import math
import random
import re
from statistics import mean, median
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAIRS = ("CP", "CE", "CS", "ES", "PS")
PLAYERS = {"C": "Rookline R15 Lab", "P": "Rookline Bastion",
           "E": "Rookline Evolution", "S": "Stockfish 19"}
RESULTS = {"1-0": 2, "1/2-1/2": 1, "0-1": 0}


def need(ok, message):
    if not ok:
        raise ValueError(message)


def read_records():
    with (ROOT / "records/games.csv").open(encoding="utf8", newline="") as f:
        table = list(csv.DictReader(f))
    text = (ROOT / "records/round-20.pgn").read_text(encoding="utf8")
    games = re.split(r'(?m)(?=^\[Event ")', text.strip())
    games = [g for g in games if g.strip()]
    prefix = "window.ROOKLINE_GAMES = "
    raw = (ROOT / "records/games.js").read_text(encoding="utf8").strip()
    need(raw.startswith(prefix) and raw.endswith(";"), "Unexpected data format")
    viewer = json.loads(raw[len(prefix):-1])
    need(len(viewer) == len(games) == len(table) == 250, "Expected 250 games")
    expected = {f"{i:02d}-{p}-{k}" for i in range(25) for p in PAIRS for k in (0, 1)}
    need({r["id"] for r in table} == expected, "Missing or duplicate game")
    histories, sides = {}, {}
    for row, game, obj in zip(table, games, viewer):
        key = row["id"]
        block, pair, _ = key.split("-")
        sides.setdefault((block, pair), set()).add(row["white"] + row["black"])
        hdr = dict(re.findall(r'(?m)^\[(\w+) "([^"]*)"\]$', game))
        need(hdr["TimeControl"] == "4+0.04" and hdr["Round"] == obj["id"] == key, key)
        for seat in ("white", "black"):
            need(hdr[seat.title()] == PLAYERS[row[seat]], key + " name")
        need(obj["sides"] == row["white"] + row["black"], key + " colors")
        for k, tag in [("eco", "ECO"), ("result", "Result"), ("termination", "Termination")]:
            need(hdr[tag] == row[k] == obj[k], key + " " + k)
        text = game.split("\n\n", 1)[1]
        tokens = re.sub(r"\{[^}]*\}|\d+\.+", " ", text).split()
        moves, times = obj["san"].split(), obj["ms"]
        need(tokens == moves + [row["result"]], key + " moves")
        need(len(moves) == len(obj["uci"].split()) == int(row["plies"]) <= 400, key + " length")
        need(times == [round(float(x) * 1000) for x in re.findall(r"\[%clk 0:00:([0-9.]+)\]", text)]
             and len(times) == len(moves) - 16, key + " clocks")
        opening = (" ".join(moves[:16]), row["eco"])
        need(opening == histories.setdefault(block, opening), key + " opening")
    need(len(set(histories.values())) == 25, "Duplicate opening history")
    need(Counter(eco[0] for _, eco in histories.values()) == {k: 5 for k in "ABCDE"}, "ECO mix")
    for (_, pair), orders in sides.items():
        need(orders == {pair, pair[::-1]}, "Missing return game")
    return table


def sign_flip(values):
    """Exact two-sided sign test on the sum of centered opening point totals."""
    counts = Counter({0: 1})
    for v in values:
        new = Counter()
        for a, n in counts.items():
            new[a + v] += n
            new[a - v] += n
        counts = new
    return sum(n for a, n in counts.items() if abs(a) >= abs(sum(values))) / 2**len(values)


def stats(rows):
    totals = {pair: [0] * 25 for pair in PAIRS}
    wdl = {pair: {"white": [0, 0, 0], "black": [0, 0, 0]} for pair in PAIRS}
    for row in rows:
        block, pair, _ = row["id"].split("-")
        white = pair[0] == row["white"]
        v = RESULTS[row["result"]]
        points2 = v if white else 2 - v
        wdl[pair]["white" if white else "black"][2 - points2] += 1
        totals[pair][int(block)] += points2
    totals["CS-ES"] = [a - b for a, b in zip(totals["CS"], totals["ES"])]
    rng = random.Random(201216)
    draws = {k: [] for k in totals}
    for _ in range(20000):
        ids = [rng.randrange(25) for _ in range(25)]
        for k, v in totals.items():
            draws[k].append(sum(v[i] for i in ids))
    report = {}
    for k, values in totals.items():
        # 50 games at 2 units per win. The sum is already a percentage.
        samples = sorted(draws[k])
        s = sum(values)
        rec = {"percent": s, "interval": [samples[499], samples[19499]]}
        if k in wdl:
            rec.update(wdl[k])
            rec["wdl"] = [a + b for a, b in zip(rec["white"], rec["black"])]
            rec["elo"] = round(400 * math.log10(s / (100 - s)), 1) if 0 < s < 100 else None
            if k == "CP":
                rec["p"] = sign_flip([v - 2 for v in values])
        report[k] = rec
    return report


def integrity():
    for line in (ROOT / "SHA256SUMS").read_text(encoding="utf8").splitlines():
        expected, name = line.split("  ", 1)
        path = (ROOT / name).resolve()
        need(path.is_relative_to(ROOT), "Invalid manifest path")
        need(hashlib.sha256(path.read_bytes()).hexdigest() == expected, name + " changed")


def check_measurements(games):
    with (ROOT / "records/positions.csv").open(encoding="utf8", newline="") as handle:
        readings = list(csv.DictReader(handle))
    slots = {(r["game"], r["player"]): r for r in readings}
    ref = {r["id"]: r for r in games if r["id"][3:5] in ("CS", "ES")}
    need(len(slots) == len(readings) == 400, "Unexpected measurement count")
    for game, g in ref.items():
        expected_white = g["white"] != "S"
        for player in PLAYERS:
            r = slots[game, player]
            need(r["side"] == ("white" if expected_white else "black"), "Position side")
            need(int(r["ply"]) == (30 if expected_white else 31), "Position index")
    for player in "CPE":
        pairs = [(slots[g, player], slots[g, "S"]) for g in ref]
        agree = sum(a["best"] == b["best"] for a, b in pairs)
        errors = [abs(int(a["score_cp"]) - int(b["score_cp"])) for a, b in pairs]
        print(PLAYERS[player], agree, "matches, score gap in cp, mean", mean(errors), "median", median(errors))
    need(all(slots[g, "C"]["best"] == slots[g, "P"]["best"] for g in ref), "Lab/parent mismatch")
    totals = Counter()
    with (ROOT / "records/archive.csv").open(encoding="utf8", newline="") as handle:
        for row in csv.DictReader(handle):
            w, d, l = (int(row[k]) for k in ("wins", "draws", "losses"))
            n = w + d + l
            need(n == int(row["games"]), row["version"])
            need(f"{100*(w+d/2)/n:.2f}" == row["score_percent"], "Archive score")
            totals[row["opposition"]] += n
    need(totals == {"Full": 6486, "Skill 6": 24, "Skill 7": 24}, "Archive totals")


if __name__ == "__main__":
    integrity()
    from check_games import check
    check()
    records = read_records()
    report = stats(records)
    check_measurements(records)
    need(report == json.loads((ROOT / "records/scores.json").read_bytes()), "Score mismatch")
    print("250 game records and 25 complete opening blocks checked.")
    for k, r in report.items():
        print(k, r)
