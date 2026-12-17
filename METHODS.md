# Round 20 test conditions

[Report](REPORT.md) · [Games](records/round-20.pgn) · [Score checker](verify.py)

## Players and question

The main comparison was R15 Lab against Bastion, with a target score of at least 51%. Evolution and Stockfish 19 were separate comparisons.

| Key | Player | Role |
|---|---|---|
| C | Rookline R15 Lab | Tournament entry |
| P | Rookline Bastion | Comparison engine |
| E | Rookline Evolution | Stable baseline |
| S | Stockfish 19 | Maximum skill, strength limiting disabled |

Each game ID gives a two-digit opening number, a matchup and the leg. For example, **00-CS-0** is the first leg between R15 Lab and Stockfish on opening 00. The first named player is the perspective for reporting results. See White and Black in the PGN for actual colors. The first leg could start with either color.

## What equal conditions mean here

- A single Ryzen 7 7800X3D, one game at a time, fresh processes per game. Each player had one CPU thread, a 64 MiB hash table, one principal variation and 10 ms move overhead. No GPU, pondering, tablebases or outside opening assistance during play.
- Each side had **4 seconds plus 40 ms after each completed move**. No depth, node or Elo cap. Stockfish 19 ran at Skill Level 20 with UCI_LimitStrength set to false. Maximum skill describes the engine setting. The time and hardware limits still apply.
- There were five starts per ECO family A–E drawn from the public [8moves_v3 opening collection](https://github.com/official-stockfish/books/blob/master/8moves_v3.pgn.zip). The tournament used all 25 previously reserved, unplayed starts in their fixed order. The draw used seeds 191217 and 191218. Screening against known previous positions cannot rule out all outside exposure.
- Each opening supplied eight moves per side. Each of five matchups then played both colors from the same history. The PGN includes the opening. Clocks begin at White's ninth move.
- Elapsed wall time was charged from the search command through receipt of the move. A player reaching zero before the increment lost on time unless the opponent had insufficient mating material. No late move or extra increment was applied. Claimable draws counted, including repetition and the fifty-move rule. No draw or win was declared based on a numerical evaluation. A game still unfinished at 400 plies would have stopped the trial as unresolved.

## Reading the statistics

Game score is (wins + 0.5 × draws) / games. Win rate is wins / games. For the goal of winning more often than losing, draws cancel out. In a 50-game matchup, one more win than loss is a 51% score. It can happen with just one win and 49 draws.

The uncertainty calculation resamples **whole openings**. Every draw of an opening keeps both colors and all five matchups together. The intervals are the 500th and 19,500th ordered values from 20,000 bootstrap replicates using seed 201216. This estimates sampling variation across these openings, subject to an exchangeability assumption. It does not cover new hardware or another time control. Very few decisive games can make the intervals misleadingly narrow.

The primary comparison also uses a two-sided sign-flip test. Subtract one point from each two-game R15 Lab versus Bastion total. Under an independent, sign-symmetric null within opening blocks, count all possible sign choices giving an absolute sum at least as large as observed. This test is descriptive. The remaining comparisons are exploratory.

The difference between R15 Lab's and Evolution's scores against Stockfish is computed on paired openings. That comparison is distinct from their direct match. The Elo equivalent uses 400 × log10(score / (1 − score)) for scores strictly between zero and one. It describes that matchup on that clock. No absolute rating is assigned.

## Position comparison

The position check used games from the two matchups CS and ES. The chosen position was immediately before Rookline's eighth timed decision, or the last decision if the game ended sooner. Each opening contributes up to four histories. Repeated boards stay in the sample because the unit is a scheduled game.

All three Rookline builds saw the same positions with fresh hash tables and a budget of 200,000 nodes each. Stockfish supplied a reference at 1,000,000 nodes. These separate searches compare decisions under different budgets. They do not affect the games. We measured exact first-move agreement and disagreement between numerical scores from the mover's perspective. We used the latest available score without a bound, capped scores at ±500 cp and mapped mates to the signed cap. A prior score may describe a different move from the final choice. The sample is drawn from actual play and does not measure general tactical accuracy. Stockfish's answer can also be wrong.

## Checking the record

With Python 3.10 or newer, run `python verify.py` from the extracted folder. Only the standard library is needed. The script checks the file hashes, compares game labels, moves and clocks across the exported files, checks the opening pairs and recalculates the scores. It reads the JavaScript data file as JSON without executing it.

The public checker tests consistency. It cannot authenticate which engine ran, remeasure the original clock debits or prove legal moves by itself. The release includes public game records and the listed engine hashes. PGN clocks are rounded to milliseconds.

**SHA-256 fingerprints of the tested executables**

| Player | SHA-256 |
|---|---|
| R15 Lab | `253af929e9d1887aeea7386665a9ac83abc4454a0d56f52d2bb1cddb30ecb652` |
| Bastion | `c36791e3897282c9acfe7b3d63f63bd3ffd490941c6124827ea327410b57537b` |
| Evolution | `205f6097902198ead5bcf25e01276fbf8496d4bad22e30c684a755785e62b83c` |
| Stockfish 19 | `45bc8e4969147db9c2eb533810637994619bff0eacc81ccfd9854394901bcbd0` |
