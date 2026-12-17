/* Position replay for validated standard chess UCI moves. No move generation. */
"use strict";
const ChessReplay = (() => {
  const files = "abcdefgh";
  const initial = "rnbqkbnrpppppppp" + ".".repeat(32) + "PPPPPPPPRNBQKBNR";
  const index = s => files.indexOf(s[0]) + 8 * (8 - Number(s[1]));
  const name = i => files[i % 8] + (8 - Math.floor(i / 8));

  function advance(position, move) {
    const cells = position.split("");
    const a = index(move), b = index(move.slice(2));
    const piece = cells[a];
    if (!piece || piece === "." || b < 0 || b >= 64) throw Error("Invalid move " + move);
    if (piece.toLowerCase() === "p" && cells[b] === "." && a % 8 !== b % 8) {
      cells[b + (piece === "P" ? 8 : -8)] = ".";
    }
    if (piece.toLowerCase() === "k" && Math.abs(a - b) === 2) {
      const rook = a + (b > a ? 3 : -4);
      cells[(a + b) / 2] = cells[rook];
      cells[rook] = ".";
    }
    cells[a] = ".";
    cells[b] = move.length === 5 ? (piece === "P" ? move[4].toUpperCase() : move[4]) : piece;
    return cells.join("");
  }
  function frames(moves) {
    const positions = [initial];
    for (const move of moves) positions.push(advance(positions[positions.length - 1], move));
    return positions;
  }
  return { frames, name, index };
})();
if (typeof module !== "undefined") module.exports = ChessReplay;
