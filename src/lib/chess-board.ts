// Minimal board helpers for showing a puzzle: no move validation, only what is
// needed to draw a FEN and to write a known-good move line in German notation.

export type Piece = { color: "w" | "b"; type: "k" | "q" | "r" | "b" | "n" | "p" };
export type Board = (Piece | null)[][]; // [rank 8 .. rank 1][file a .. h]

const GERMAN: Record<Piece["type"], string> = { k: "K", q: "D", r: "T", b: "L", n: "S", p: "" };

export function parseFen(fen: string): { board: Board; turn: "w" | "b" } {
  const [placement, turn] = fen.split(" ");
  const board: Board = placement.split("/").map((rank) => {
    const row: (Piece | null)[] = [];
    for (const ch of rank) {
      if (/\d/.test(ch)) row.push(...Array<null>(Number(ch)).fill(null));
      else row.push({ color: ch === ch.toUpperCase() ? "w" : "b", type: ch.toLowerCase() as Piece["type"] });
    }
    return row;
  });
  return { board, turn: turn === "b" ? "b" : "w" };
}

function square(sq: string): [number, number] {
  return [8 - Number(sq[1]), sq.charCodeAt(0) - 97]; // [row, col]
}

/** Plays UCI moves ("e2e4", "e7e8q") and returns them in German long notation. */
export function uciLineToGerman(fen: string, moves: string[]): string {
  const { board, turn } = parseFen(fen);
  const parts: string[] = [];
  let color = turn;
  let moveNo = 1;

  moves.forEach((uci, i) => {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promo = uci[4] as Piece["type"] | undefined;
    const [fr, fc] = square(from);
    const [tr, tc] = square(to);
    const piece = board[fr][fc];
    if (!piece) return;

    let capture = board[tr][tc] !== null;
    // en passant: pawn moves diagonally onto an empty square
    if (piece.type === "p" && fc !== tc && !capture) {
      board[fr][tc] = null;
      capture = true;
    }
    // castling: king moves two files, the rook jumps over
    let text: string;
    if (piece.type === "k" && Math.abs(tc - fc) === 2) {
      const kingside = tc > fc;
      const rookFrom = kingside ? 7 : 0;
      board[tr][kingside ? 5 : 3] = board[tr][rookFrom];
      board[tr][rookFrom] = null;
      text = kingside ? "0-0" : "0-0-0";
    } else {
      text = `${GERMAN[piece.type]}${from}${capture ? "x" : "–"}${to}${promo ? GERMAN[promo] : ""}`;
    }
    board[tr][tc] = promo ? { color: piece.color, type: promo } : piece;
    board[fr][fc] = null;

    if (color === "w") parts.push(`${moveNo}. ${text}`);
    else parts.push(i === 0 ? `${moveNo}… ${text}` : text);
    if (color === "b") moveNo++;
    color = color === "w" ? "b" : "w";
  });
  return parts.join(" ");
}
