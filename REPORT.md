# Round 20 · Two queens, one win

[Project](README.md) · [Match archive](ARCHIVE.md) · [Test conditions](METHODS.md) · [All 250 games](records/round-20.pgn)

**R15 Lab drew its matches with Evolution and Bastion. Against maximum-skill Stockfish 19, it won once, drew 40 games and lost nine.** That is 21 points out of 50, or 42%.

## The game worth opening

[Stockfish 19 – R15 Lab, 0–1](records/win.pgn) · D07 · Game 15-CS-1

![White at the bottom. In order, the positions after 58...c1=Q+, 59.Rxc1 and 61...g1=Q#.](assets/finish.svg)

Black had passed pawns on c2 and g3. On **58...c1=Q+**, the first one promoted with check. White's rook took the new queen on c1. Black played **59...Rf2+**, drove the king back to d1 and pushed the second pawn. White advanced its own passed pawn to e6. Black got there first.

> 58.Ra1 c1=Q+ 59.Rxc1 Rf2+ 60.Kd1 g2 61.e6 g1=Q#

The same opening with colors reversed ended in a draw. R15 Lab earned 1½ points out of two on this opening. Across the other 24 openings, it earned 19½ out of 48.

## The complete scorecard

Every row shows the first player's results. Colors are reversed on each starting position. The last column estimates uncertainty by resampling the 25 openings as blocks.

| First player | Opponent | W / D / L | Points | Score | 95% interval |
|---|---|---:|---:|---:|---:|
| R15 Lab | Bastion | 3 / 44 / 3 | 25 / 50 | 50% | 45–55% |
| R15 Lab | Evolution | 2 / 46 / 2 | 25 / 50 | 50% | 46–54% |
| R15 Lab | Stockfish 19 | 1 / 40 / 9 | 21 / 50 | 42% | 37–47% |
| Evolution | Stockfish 19 | 0 / 40 / 10 | 20 / 50 | 40% | 34–45% |
| Bastion | Stockfish 19 | 0 / 44 / 6 | 22 / 50 | 44% | 40–48% |

**One win was not enough.** Bastion won no games against Stockfish but still earned a point more than R15 Lab by avoiding three losses. Improving the draw rate in difficult positions is as valuable as converting equal positions into wins. Each such change earns half a point.

The primary target was a score of at least 51% against Bastion. The observed result was exactly even, with a two-sided paired test value of p = 1.00. On the same openings against Stockfish, R15 Lab scored two percentage points above Evolution. The 95% paired interval for that difference ran from −5 to +9 points. The small sample leaves either ordering plausible.

The score differences translate to roughly 0 Elo against Bastion and Evolution, and −56 Elo against Stockfish for R15 Lab on this clock. These are descriptive conversions of match scores. They cannot establish a rating for longer games or a human rating.

## The biggest remaining weakness

| R15 Lab against | As White, W / D / L | White score | As Black, W / D / L | Black score |
|---|---:|---:|---:|---:|
| Bastion | 3 / 21 / 1 | 54% | 0 / 23 / 2 | 46% |
| Evolution | 2 / 22 / 1 | 52% | 0 / 24 / 1 | 48% |
| Stockfish 19 | 0 / 24 / 1 | 48% | 1 / 16 / 8 | 36% |

Eight of the nine losses to Stockfish came with Black. The only win did too. With 25 games per color, the result identifies positions worth reviewing. It cannot isolate the cause of the losses.

At this sample size, getting from 42% to 51% requires another 4½ points. For example, drawing all nine losses while keeping the existing win would give one win, 49 draws and zero losses. Showing a repeatable advantage would take a larger, independent test.

## Do the versions agree on individual moves?

There were 100 scheduled decisions from the games against Stockfish, representing 87 distinct board positions. Every selected game reached the intended decision. All four players returned legal moves on every history. Repetitions count once per scheduled game.

| Player | Exact move matches with reference | Mean absolute score gap | Median gap | Mean last reported depth | Seconds for 100 searches |
|---|---:|---:|---:|---:|---:|
| R15 Lab | 81 / 100 | 12.59 cp | 8 cp | 15.20 | 13.81 |
| Bastion | 81 / 100 | 12.59 cp | 8 cp | 15.20 | 13.69 |
| Evolution | 78 / 100 | 12.74 cp | 8.5 cp | 15.21 | 13.54 |
| Stockfish reference | — | — | — | 22.24 | 74.10 |

R15 Lab and Bastion picked the same move **100 times out of 100**. Against Evolution, the three extra agreements with the reference do not demonstrate stronger play. A different move may be equally good.

Stockfish selected 36 captures and five checks. These categories can overlap. It had five times the requested node budget in this separate position test. Each Rookline run requested 200,000 nodes. Aggregate last-reported node counts were 15,786,957 for each of R15 Lab and Bastion, 15,640,857 for Evolution and 100,031,891 for Stockfish. A final report may precede the actual cutoff.

Stockfish's final report was bounded in 75 searches. For R15 Lab and Bastion, two final scores were bounded and one was missing for each. Evolution had no missing or bounded final scores. The latest available unbounded estimate described a different move from the final choice in three cases each for R15 Lab and Bastion, four for Evolution and one for Stockfish. The score gaps are approximate measures of agreement.

[All 400 measurements](records/positions.csv) · [Selection and score handling](METHODS.md)

## Time, memory and reliability

One game ran at a time on a Ryzen 7 7800X3D. Both players had one CPU thread, a 64 MiB hash table and four seconds plus 40 ms per move. Stockfish 19 used Skill Level 20 with strength limiting off. There was no search-depth or node limit during games.

| Player | Games | Timed moves | Charged seconds | Process CPU seconds | Peak memory | Turns starting below 100 ms |
|---|---:|---:|---:|---:|---:|---:|
| R15 Lab | 150 | 6,910 | 767.74 | 765.06 | 136.9 MiB | 244 |
| Bastion | 100 | 4,697 | 514.11 | 511.27 | 136.8 MiB | 173 |
| Evolution | 100 | 4,911 | 534.20 | 532.69 | 137.2 MiB | 339 |
| Stockfish 19 | 150 | 7,312 | 678.18 | 706.78 | 321.2 MiB | 0 |

Memory is the largest observed process working set, including the hash table. CPU time includes work outside the charged move clocks. Players faced different mixes of opponents and game lengths.

The 250 games ended with 36 checkmates, 204 draws by repetition, eight by insufficient material and two by the fifty-move rule. There were **zero time forfeits**, no unresolved games and no replacements. Separate checks of the move histories and clock records agreed on all outcomes. The complete record includes 23,830 timed moves and 4,000 assigned opening plies.

## Earlier matches

The [historical summary](records/archive.csv) lists 6,534 games against Stockfish across the project. Of those, 48 were at Skill 6 or 7. The remaining 6,486 full-skill records contain 136 wins, 5,483 draws and 867 losses across different versions and playing conditions. The Round 20 games are already included. These historical totals are a record of activity rather than a controlled estimate of strength.

[Game ledger](records/games.csv) · [Machine-readable scores](records/scores.json) · [How to verify](METHODS.md)
