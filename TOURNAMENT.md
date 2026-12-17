# Rookline against Stockfish 19

[Home](README.md) · [Match archive](ARCHIVE.md) · [Round 20](REPORT.md) · [Source and weights](source/README.md)

The new release tests cover **2,396 games** in two events. The first compared all three variants, frozen Evolution and Stockfish. The second put the competitive engine back into the same 500 openings with much more time.

The archive uses the names recorded at the board. **Eclipse** played as Competitive 01, **Clarity** as T06 Analysis and **Rift** as Creative 01. Both events used the same original Zen 4 binaries for Eclipse. No tuning took place between clocks. All three use PlentyChess search with Rookline modifications and the same 0178r position evaluator.

## The 1,000-game match at 10 s + 0.1 s

Eclipse **lost more often than it won**. It earned 451.5 points with **12 / 879 / 109** wins, draws and losses, a **45.15%** score. The paired 95% interval was 44.15%–46.10%. Its relative Elo estimate was **−33.8** with a transformed 95% interval of −40.8 to −27.2. All games finished without a time forfeit.

| Eclipse as | W / D / L | Score |
|---|---:|---:|
| White | 10 / 472 / 18 | 49.20% |
| Black | 2 / 407 / 91 | 41.10% |

Against the same 500 starts at **400 ms + 12 ms**, Eclipse scored **485 / 1,000** (111 wins, 748 draws and 141 losses). Its score was **48.50%**, with a paired interval of 47.05–49.95%. White scored 51.80%, Black 45.20%. The longer clock changed Eclipse’s score by -3.35 percentage points with a 95% interval of -5.10 to -1.65 points. This calculation resamples the difference for each matched opening, keeping both color pairs together. It does not include the six extra fast pairs in the complete ultrabullet table below.

**Black accounted for 91 of 109 losses.** White scored 8.10 percentage points higher than Black, with a paired 95% interval of 6.00 to 10.20 points. The opening set can favor White. This comparison alone cannot establish how much of the gap is specific to Eclipse.

The second trial covered 95,294 timed turns with the same opening histories, order and colors.

There were 121 checkmates, 826 draws by threefold repetition, 40 draws by insufficient material, seven stalemates and six draws under the 50-move rule.

[Interactive STC viewer](records/stc/Report.html) · [PGN](records/stc/Tournament.pgn) · [All 12 Eclipse wins](records/stc/Wins.pgn) · [CSV](records/stc/Tournament.csv) · [Statistics](records/stc/results.json) · [Matched ultrabullet games](records/test-01/First-1000.pgn)

## The 1,396-game tournament

**698 complete color pairs** and **155,507 timed turns**. Of 1,186 games against Stockfish, 52 featured the Evolution baseline. The three new players won **124** games against Stockfish. Eclipse won 113, Clarity five and Rift six. Those wins all came at the fastest clock. Eight games across all pairings ended on time and count in the results. No unfinished games or unpaired completions were excluded.

[Interactive viewer](records/test-01/Report.html) · [All games](records/test-01/Tournament.pgn) · [124 wins](records/test-01/Wins.pgn) · [Game ledger](records/test-01/Tournament.csv) · [Statistics](records/test-01/results.json)

### What stood out

**Eclipse.** In the full fast series against Stockfish, 113 wins in 1,012 games is an outright win rate of **11.17%**. Including draws, the score was **48.52%**, equivalent to −10.3 relative Elo at this clock. The paired 95% score interval reaches 50%. The two-sided sign-flip probability was 0.0556 for the full series and 0.0545 for the first 500 pairs. This cannot establish equality with Stockfish.

White earned 51.78% and Black earned 45.26%. The difference was 6.52 percentage points, with a 95% paired bootstrap interval of 3.26–9.68 points. All three flags in the matchup occurred in games where Eclipse played White. The matched opening advantage, clock and defensive play can all influence the color split. The experiment does not isolate a single cause.

**Clarity.** Playing scores for the underlying UCI engine are included as a diagnostic. The evaluation comparison below directly tests the graph.

**Rift.** Across all opponents and both clocks in the first event, the seeded choice switched to a second candidate 883 times in 1,531 eligible turns. Against Eclipse, Rift scored 39.47% in 38 fast games and drew all 14 games at the other clock. Those draws provide no estimate of variation.

### Reading the tables

The first named player earns one for a win and half for a draw. The second table under each clock compares players against Stockfish on just the openings they share. Its score gaps are in percentage points. Clock groups have different sample sizes and are never pooled into a strength estimate.

## 400 ms + 12 ms

Player and opponent | Games | W / D / L | Score | 95% interval | White W / D / L | Black W / D / L | Flags
---|---:|---:|---:|---:|---:|---:|---:
Competitive 01 vs Stockfish 19 | 1012 | 113 / 756 / 143 | 48.52% | 47.04% – 50.00% | 71 / 382 / 53 | 42 / 374 / 90 | 3
T06 Analysis vs Stockfish 19 | 38 | 5 / 27 / 6 | 48.68% | 40.79% – 56.58% | 4 / 12 / 3 | 1 / 15 / 3 | 0
Creative 01 vs Stockfish 19 | 38 | 6 / 24 / 8 | 47.37% | 36.84% – 57.89% | 4 / 13 / 2 | 2 / 11 / 6 | 1
Evolution vs Stockfish 19 | 38 | 2 / 27 / 9 | 40.79% | 34.21% – 47.37% | 1 / 13 / 5 | 1 / 14 / 4 | 0
Competitive 01 vs Evolution | 38 | 3 / 31 / 4 | 48.68% | 43.42% – 53.95% | 2 / 16 / 1 | 1 / 15 / 3 | 1
T06 Analysis vs Evolution | 38 | 6 / 24 / 8 | 47.37% | 40.79% – 55.26% | 5 / 11 / 3 | 1 / 13 / 5 | 1
Creative 01 vs Evolution | 38 | 3 / 25 / 10 | 40.79% | 32.89% – 48.68% | 2 / 11 / 6 | 1 / 14 / 4 | 1
Creative 01 vs Competitive 01 | 38 | 4 / 22 / 12 | 39.47% | 27.63% – 51.32% | 1 / 12 / 6 | 3 / 10 / 6 | 1

Shared Stockfish openings | Pairs | Score gap | 95% interval
---|---:|---:|---:
Competitive 01 vs Evolution | 19 | 10.53% | 1.32% – 19.74%
T06 Analysis vs Evolution | 19 | 7.89% | -2.63% – 17.11%
T06 Analysis vs Competitive 01 | 19 | -2.63% | -13.16% – 7.89%
Creative 01 vs Evolution | 19 | 6.58% | -5.26% – 18.42%
Creative 01 vs Competitive 01 | 19 | -3.95% | -17.11% – 9.21%

## 4 s + 40 ms

Player and opponent | Games | W / D / L | Score | 95% interval | White W / D / L | Black W / D / L | Flags
---|---:|---:|---:|---:|---:|---:|---:
Competitive 01 vs Stockfish 19 | 14 | 0 / 12 / 2 | 42.86% | 35.71% – 50.00% | 0 / 5 / 2 | 0 / 7 / 0 | 0
T06 Analysis vs Stockfish 19 | 16 | 0 / 14 / 2 | 43.75% | 34.38% – 50.00% | 0 / 8 / 0 | 0 / 6 / 2 | 0
Creative 01 vs Stockfish 19 | 16 | 0 / 15 / 1 | 46.88% | 40.62% – 50.00% | 0 / 7 / 1 | 0 / 8 / 0 | 0
Evolution vs Stockfish 19 | 14 | 0 / 13 / 1 | 46.43% | 39.29% – 50.00% | 0 / 7 / 0 | 0 / 6 / 1 | 0
Competitive 01 vs Evolution | 14 | 0 / 14 / 0 | 50.00% | Insufficient variation | 0 / 7 / 0 | 0 / 7 / 0 | 0
T06 Analysis vs Evolution | 16 | 0 / 16 / 0 | 50.00% | Insufficient variation | 0 / 8 / 0 | 0 / 8 / 0 | 0
Creative 01 vs Evolution | 14 | 1 / 13 / 0 | 53.57% | 50.00% – 60.71% | 1 / 6 / 0 | 0 / 7 / 0 | 0
Creative 01 vs Competitive 01 | 14 | 0 / 14 / 0 | 50.00% | Insufficient variation | 0 / 7 / 0 | 0 / 7 / 0 | 0

Shared Stockfish openings | Pairs | Score gap | 95% interval
---|---:|---:|---:
Competitive 01 vs Evolution | 7 | -3.57% | -10.71% – 0.00%
T06 Analysis vs Evolution | 7 | -3.57% | -10.71% – 0.00%
T06 Analysis vs Competitive 01 | 7 | 0.00% | -10.71% – 10.71%
Creative 01 vs Evolution | 7 | 0.00% | -10.71% – 10.71%
Creative 01 vs Competitive 01 | 7 | 3.57% | 0.00% – 10.71%

## Clarity and the evaluation graph

The [position-by-position measurements](records/analysis.csv) cover every nonfinal history in 50 [Round 20 games](records/round-20.pgn) between R15 Lab and Stockfish, 25 opening pairs. Clarity and Stockfish 19 each received 50,000 requested nodes, one thread and 64 MiB hash per position with resets and alternating order. A separate search at every position means these graphs can differ from the original clock-game decisions.

| Sample | Positions | Both in centipawns | Median gap | Mean gap | 90th percentile | Same move |
|---|---:|---:|---:|---:|---:|---:|
| Whole game | 5,425 | 5,314 | 0.10 | 0.231 | 0.50 | 3,436 |
| After assigned opening | 4,625 | 4,514 | 0.10 | 0.250 | 0.57 | 2,898 |

The gaps are absolute differences in pawns from White’s perspective. The full median met the 0.25-pawn target. Mean signed difference was −0.072. The opening-paired 95% interval for mean absolute gap was 0.175–0.285 pawns. At 218 positions the gap reached a pawn. Disagreement averaged 0.182 pawns from ply 16 through 79 and 0.381 from ply 80 onward. Agreement with a reference engine alone cannot establish objective correctness.

Both engines reported mate at 90 positions, agreed on the winner at all 90 and on distance at 81. Stockfish alone reported mate 15 times, Clarity alone six times. Mate scores are excluded from centipawn differences. In the CSV, T is Clarity and S is Stockfish. The last exact scored line and the selected move can differ. They differed 137 times for Clarity and 201 times for Stockfish. A later bounded score is marked provisional.

## Hardware and search work

One physical PC, Ryzen 7 7800X3D. One board and one thread per engine, 64 MiB hash per engine, 10 ms move overhead, MultiPV 1, fresh processes and equal priority. No GPU, tablebases, pondering, books after setup, UCI strength cap, depth cap or node budget during games. The comparison engine was Stockfish 19 at Skill Level 20, UCI_LimitStrength false. All match clocks include increment after each completed move. This match ran locally, outside Fishtest.

| Initial time | Player | Played moves | Reported nodes | CPU seconds | Peak MiB |
|---|---|---:|---:|---:|---:|
| 0.4 s | T06 Analysis | 4,280 | 127,023,285 | 78.3 | 134.5 |
| 0.4 s | Competitive 01 | 61,697 | 1,897,127,202 | 1,110.2 | 136.2 |
| 0.4 s | Creative 01 | 6,708 | 205,986,950 | 119.8 | 135.3 |
| 0.4 s | Evolution | 8,351 | 253,611,021 | 152.1 | 134.9 |
| 0.4 s | Stockfish 19 | 63,430 | 1,294,196,138 | 963.9 | 321.2 |
| 4 s | T06 Analysis | 1,415 | 263,962,012 | 162.5 | 135.6 |
| 4 s | Competitive 01 | 1,879 | 349,234,558 | 208.0 | 136.2 |
| 4 s | Creative 01 | 2,368 | 423,277,926 | 249.9 | 136.1 |
| 4 s | Evolution | 2,523 | 484,470,088 | 288.8 | 135.6 |
| 4 s | Stockfish 19 | 2,848 | 449,897,577 | 285.9 | 321.2 |
| 10 s | Competitive 01 | 47,749 | 21,652,423,418 | 12,409.8 | 137.7 |
| 10 s | Stockfish 19 | 47,545 | 19,484,981,295 | 11,759.2 | 321.2 |

These are aggregates across all opponents and include different numbers of games per player. Peak process memory includes more than the hash. The engine counters use engine-specific definitions of a node. These numbers cannot by themselves show a search efficiency improvement or a tactical solve rate.

## Reproducibility and limitations

The opening source was 8moves_v3, sampled across ECO families A through E in shuffled groups of five with seed 26121601. The first 16 half-moves were assigned. Colors were reversed from the same histories. Earlier indexed exposures were filtered for the first event. The longer event deliberately reuses that public sample. Neither event establishes performance on a private holdout.

The first event prioritized Competitive against Stockfish. The first 500 fast pairs were the primary sample. The second event targeted 500 full pairs with no stopping by score. Match clocks were debited using monotonic time before adding increment. PGN clocks are rounded to milliseconds. Legal outcomes including claimable draws used python-chess, without evaluation-based adjudication. Time forfeits include the material exception. Records were checked against the UCI transcripts and both colors before scoring.

Reported intervals resample entire openings 20,000 times using seed 26121601. Constant pair scores give no useful interval. The sign-flip test assumes symmetry of paired outcomes about the null. Descriptive relative Elo uses 400 log10(p / (1 − p)) for game score p. Results depend on hardware, opponents, openings and clock. The short samples have wide uncertainty. This is a local study and has not been independently replicated.

The Stockfish comparison binary SHA-256 is 45bc8e4969147db9c2eb533810637994619bff0eacc81ccfd9854394901bcbd0. The Rookline [build manifest](source/players.json) identifies the exact builds. The public PGNs give the month of play and omit the calendar day. The chess clocks are unchanged. The tournament CSV hashes refer to these public single-game records with Windows line endings and a trailing blank line. Run `python verify.py` from the root of the extracted project to check the exported records. Open either HTML viewer locally after extraction. GitHub’s file preview does not execute the viewer.
