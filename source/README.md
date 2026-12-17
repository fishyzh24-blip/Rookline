# Rookline UCI engines

These are modified [PlentyChess 8.0.0](https://github.com/Yoshie2000/PlentyChess/releases/tag/b-v8.0.0) engines, distributed under the [GNU GPL version 3](LICENSE). This notice applies to the three source trees and accompanying binaries. Copyright belongs to their authors, including Yoshie2000, the PlentyChess contributors and the Rookline author. Changes by Rookline through December 16, 2026. No warranty. Preserve notices, including the licenses of Fathom and incbin in the source trees. No endorsement by upstream authors is implied.

| File in engines/ | Release name | Name in game records |
|---|---|---|
| Rookline-analysis.exe | Clarity | T06 Analysis |
| Rookline-competitive.exe | Eclipse | Competitive 01 |
| Rookline-creative.exe | Rift | Creative 01 |

Use the filenames to add the three engines to a UCI chess GUI. Each program reads standard UCI commands on stdin. The two older UCI name strings both say Evolution. Give them different aliases in the GUI. The hash identifies the actual engine. Keep the Zen 4 archive on a Zen 4 machine. Choose the Windows x64 app for CPUs with x86-64-v2 support.

## Provenance

Upstream source archive revision [50ad9f1](https://github.com/Yoshie2000/PlentyChess/tree/50ad9f1b523063cbbbf599fe0547f42870fe2906). Rookline modifies the upstream search, time controls and UCI reporting. The affected files are evo.h, search.cpp, thread.h, uci.cpp, uci.h and weights.h. All three builds share the position evaluator. Upstream bench.h credits Stockfish for test positions. See Fathom’s attribution in its source tree.

The [0178r.bin release](https://github.com/Yoshie2000/PlentyNetworks/releases/tag/0178r) from [PlentyNetworks](https://github.com/Yoshie2000/PlentyNetworks) supplies the position weights. The 47,804,242-byte input has SHA-256 **663e0531ac71c6c7c6d3bc4f1fac923bf69136f9786fa1da5c4ac25382aee54b**. This agrees with the [upstream release metadata](https://api.github.com/repos/Yoshie2000/PlentyNetworks/releases/tags/0178r). The original process_net.cpp converts the weights to the target architecture. The engine's nnue.cpp embeds this file at build time using INCBIN and initializes globalNetworkData from gNETWORKData. There is no external Stockfish evaluator, Stockfish network file or path selection at runtime.

Each executable contains one matching 53,111,616-byte network image. These are the SHA-256 values of the converted images.

| Target | Processed network SHA-256 |
|---|---|
| x86-64-v2 | 5cedef19778f1bb784e181fc013543127d1fdcde227795710b1a48f6e53d79cd |
| znver4 | b89719b050430b5abfb82f0e14a28d3b331ca050e36112c8269b43b9a3e37e0c |

The network.sha256 files refer to the Zen 4 layout. The byte comparison checks the supplied weights and their inclusion. It does not establish the composition of the upstream training corpus.

## Build or verify on Windows

Both release ZIPs include the C++ source, GPL, conversion tool, commands, network and compiler profile. GitHub's automatic source ZIP omits the binary inputs. For a source checkout, copy the source/inputs directory from the same release. The three players are standalone programs with static runtime linkage. No GPU, external weights or Stockfish installation is required to play.

From the **root of the extracted folder** containing source and engines, with Python 3.10+ and LLVM-MinGW (20261202 UCRT x86_64) on PATH, set the compiler path to the bin directory for your installation. Choose a fresh output directory for each build.

```powershell
$cc = (Get-Command clang++.exe).Source | Split-Path -Parent
python source\build.py --compiler $cc --out rebuilt
python source\verify_net.py --compiler $cc --engines rebuilt
```

For the archived binaries on a Zen 4 CPU, use the corresponding target for both steps.

```powershell
python source\build.py --compiler $cc --arch zen4 --out rebuilt-zen4
python source\verify_net.py --compiler $cc --arch zen4
```

Omit --engines to inspect the binaries in engines. The last command assumes the Zen 4 archive. Verify the app package with the default portable architecture. For a single build, add --player analysis, --player competitive or --player creative. players.json records the original commands, compiler hash, processed network, raw input, profile and reference engine hashes. The portable build changes the CPU target and drops the BMI2 requirement. The compiler ignores incompatible entries in the historical optimization profile and warns about them. The three Zen 4 builds were reproduced byte for byte locally with the pinned toolchain. Other toolchains may differ.

## Match settings

One thread, 64 MiB hash, MultiPV 1, Ponder off, UCI_Chess960 off, SyzygyProbeLimit 0, empty tablebase path. MoveOverhead 10, EvoClock 100, EvoWindow 0, Minimal false, Datagen false. Competitive and Creative use Bastion 3 and BastionTrace 0. Creative uses Creative 1 and CreativeSeed from the PGN. The board offers fixed node budgets per move and fresh searches. Real tournament time management requires a GUI sending both clocks and increments.
