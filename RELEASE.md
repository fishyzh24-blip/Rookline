# Rookline · Windows release

Play against Eclipse, Clarity or Rift, analyze a game on a live graph and replay both colors of a match. The download includes the independent board, the three UCI engines and their corresponding source, input weights and build instructions.

## Choose a download

| Asset | Contents |
|---|---|
| Rookline-Windows-x64.zip | Full app and source. Start here on a modern x64 Windows PC with x86-64-v2 support. |
| Rookline-Zen4-UCI.zip | Original tournament engines, source and inputs. For a compatible AMD Zen 4 CPU and your own UCI chess GUI. No browser board. |
| SHA256SUMS.txt | SHA-256 for both downloads. |

Check the ZIP before extracting it. In PowerShell, run `Get-FileHash .\Rookline-Windows-x64.zip -Algorithm SHA256` in the download folder and compare the value to SHA256SUMS.txt. Rookline builds are unsigned. The included Node.js v24.20.0 Windows runtime has its own license and notices. Only run software from a source you trust.

## Five things to try

- Extract the complete Windows package and open **Start Rookline.cmd**. The app opens your browser on a random loopback port. The link contains a local session key, so keep it private. Ctrl+C in the console stops the server. It also shuts down after two hours without board or search requests.
- Choose **Play**, an engine, a side and a per-turn node budget. Press **New game** to apply your settings. Click two squares or drag. The board offers all four promotion pieces. Press **F** to flip and use the arrow keys to review.
- Choose **Analyze game** to copy a game into Clarity or **Analyze** for a separate board. Import one standard-chess PGN main line or a legal FEN. You can also play both sides by hand. A move from an earlier position replaces the continuation in that analysis. The original playing game remains available in Play.
- White is positive. A mate score is separate from a pawn value. The graph clips at four pawns. A provisional line is the latest exact score when a later report was a bound or the engine picked a different move. Click a move or point to jump back. **Save PGN** exports the whole current main line. It discards side variations, comments and original clock annotations. Save before closing the tab or replacing a line.
- **Games** opens the Test 01 viewer. Choose the clock, matchup, result and side. Download a game there and import it into Analyze for a fresh evaluation. The older Round 20 viewer opens directly from index.html. Use **Open the 10 s + 0.1 s match** to switch to the second viewer.

## Limits and verification

The app supports standard chess, a single game up to 600 half-moves and a 500 KB file limit. It treats claimable repetition and the 50-move rule as draws. A node budget is a search limit, not a playing rating. One engine runs at a time with one thread and 64 MiB hash. The board starts a fresh search for each position. At one million nodes per position, graph completion can take a while. Save the main line before refreshing. The board does not upload games.

The tournament used clocks and the original Zen 4 players. Each x86-64-v2 player matched the original's best move and last exact score on five positions at 50,000 requested nodes. This is a limited smoke check. Speed and outcomes at equal time can differ. Testing used one Windows machine, with desktop Chrome and a narrow browser viewport. Other CPUs and operating systems have not been tested.

With Python 3.10+ you can run `python verify.py` from the full app or repository root to check the SHA-256 inventory, records, scores and graph counts offline. This checks exported records. It cannot reconstruct engine thinking time from rounded PGN clocks. For rebuilding or checking the embedded weights, see [the engine source guide](source/README.md).

[Results and limitations](TOURNAMENT.md) · [Round 20 report](REPORT.md) · [Licenses and credits](LICENSE.md)
