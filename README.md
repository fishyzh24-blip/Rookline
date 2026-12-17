![Rookline. Clarity, Eclipse and Rift.](assets/rookline.svg)

# Rookline

Rookline is a family of [PlentyChess 8.0.0](https://github.com/Yoshie2000/PlentyChess/releases/tag/b-v8.0.0) forks. The core search and [PlentyNetworks 0178r](https://github.com/Yoshie2000/PlentyNetworks/releases/tag/0178r) position evaluator come from upstream. Rookline adds time management based on search stability, extra search for selected quiet defenses in Eclipse, and a seeded choice between close moves in Rift. I also built a local board with live analysis, game replay and tools to check the match results.

I’m 14. My goal is to beat **Stockfish at maximum strength** more often than I lose, with equal clocks and CPU limits.

My favorite moment came in Round 20. Playing Black, Rookline promoted a pawn with check. Stockfish took the new queen. Three moves later another pawn reached the back rank and gave mate. [Replay that game](records/win.pgn) or open **Analyze → Explore a win against Stockfish** in the app.

**[Tournament report](TOURNAMENT.md) · [Match archive](ARCHIVE.md) · [Round 20](REPORT.md) · [Source and network checks](source/README.md) · [Licenses](LICENSE.md)**

## Play and analyze on Windows

1. Open the [v1.0.0 downloads](https://github.com/fishyzh24-blip/Rookline/releases/tag/v1.0.0) and choose **Rookline-Windows-x64.zip** under **Assets**. The automatically generated source archives omit the executables.
2. Right-click the ZIP and choose **Extract All**. Open the extracted **Rookline** folder.
3. Double-click **Start Rookline.cmd**. Keep the console open. If your browser doesn’t open, copy the local link printed in the window.

No account, installer, GPU or separate Python installation is needed to play. The board runs locally in a modern browser. Use a Windows x64 PC with x86-64-v2 support including SSE4.2 and POPCNT. See [the release notes](RELEASE.md) for package choices, usage, limitations and verification.

| Engine | What to try | Name in game records |
|---|---|---|
| **Clarity** | Move either side, paste a PGN or start from FEN. Click the graph to inspect a turning point. | T06 Analysis |
| **Eclipse** | Play the competitive engine as White or Black. Afterward, choose **Analyze game**. | Competitive 01 |
| **Rift** | Try the same opening more than once. When two candidates qualify, Rift sometimes takes the second line. | Creative 01 |

![The Rookline analysis board. White can play Rxd7 in the Opera Game. The evaluation graph is above the move list.](assets/board.png)

## How close is Eclipse?

Every line below is a separate match against **Stockfish 19** with Skill Level 20, strength limiting disabled, one thread per side, 64 MiB of hash each and the same time control for both players. A draw is worth half a point. Relative Elo is calculated against this opponent at each clock. The numbers measure the difference between these two players under the stated conditions.

| Clock | Games | W / D / L | Score | 95% paired interval | Relative Elo |
|---|---:|---:|---:|---:|---:|
| Ultrabullet · 0.4 s + 0.012 s | 1,012 | 113 / 756 / 143 | 48.52% | 47.04–50.00% | −10.3 |
| 4 s + 0.04 s | 14 | 0 / 12 / 2 | 42.86% | 35.71–50.00% | −50.0 |
| Short time control · 10 s + 0.1 s | 1,000 | 12 / 879 / 109 | 45.15% | 44.15%–46.10% | −33.8 |

[Replay the longer match](records/stc/Report.html) · [Get the 1,000 STC games](records/stc/Tournament.pgn) · [Compare the same 500 openings at ultrabullet](records/test-01/First-1000.pgn)

**Stockfish won both large matches.** On the same 500 openings, Eclipse scored 48.50% at ultrabullet and 45.15% at 10+0.1. Its score dropped by 3.35 percentage points. At the longer clock it scored **49.20% as White and 41.10% as Black**. Of its 109 losses, 91 came with Black. No game in the longer match was lost on time. The openings can favor White, so I can’t attribute that gap to defensive play alone.

The 14 games at 4+0.04 are too few to estimate a reliable trend across all three time controls. These matches measure Eclipse against Stockfish. They do not establish whether the changes improve on unmodified PlentyChess.

Open **Games** in the app to replay the [1,396-game tournament](records/test-01/Report.html) offline. The [124 wins over Stockfish](records/test-01/Wins.pgn) are a highlight collection from the three new players. The [full tournament PGN](records/test-01/Tournament.pgn) also includes every loss, every draw and the Evolution baseline.

## Credits and licenses

The [source guide](source/README.md) identifies the upstream revision, changed files, build commands and network checks. To repeat the match on a compatible CPU, use `Rookline-competitive.exe` from the Zen 4 UCI archive with the [match settings](source/README.md#match-settings). The Windows app uses a separate build for wider CPU compatibility. Run `python verify.py` from the repository root with Python 3.10+ to check the exported records and scores.

The engines and their build materials use **GPLv3**, which permits commercial use and resale under its terms. Rookline’s separate original board, replay software and scoring tools are source-available for **noncommercial use**. The original reports and artwork use **CC BY-NC-SA 4.0**. See [full terms and third-party credits](LICENSE.md).

Thanks to the PlentyChess and Stockfish contributors, chess.js and Chessnut. Rookline is independent of those projects.
