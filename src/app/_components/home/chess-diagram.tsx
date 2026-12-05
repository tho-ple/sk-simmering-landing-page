import type { Board } from "@/lib/chess-board";

// Diagram convention: outlined glyphs for White, filled glyphs for Black.
const GLYPH = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
} as const;
const TEXT = "︎"; // force text glyphs, not emoji
const NAME = { k: "König", q: "Dame", r: "Turm", b: "Läufer", n: "Springer", p: "Bauer" } as const;

/** Board drawn with chess glyphs; flipped so the side to move is at the bottom. */
export function ChessDiagram({ board, flipped = false, label }: { board: Board; flipped?: boolean; label: string }) {
  const ranks = flipped ? [...board].reverse().map((r) => [...r].reverse()) : board;
  return (
    <div role="img" aria-label={label} className="grid grid-cols-8 border-2 border-ink w-full max-w-[420px] justify-self-center lg:justify-self-start">
      {ranks.flatMap((rank, ri) =>
        rank.map((piece, fi) => {
          const dark = (ri + fi) % 2 === 1;
          return (
            <span
              key={`${ri}-${fi}`}
              className={`aspect-square flex items-center justify-center leading-none overflow-hidden text-[clamp(32px,7.5vw,56px)] ${dark ? "bg-wood-dark" : "bg-wood-light"}`}
            >
              {piece &&
                (piece.color === "w" ? (
                  // white: cream fill under the outlined glyph, so it reads white on dark squares too
                  <span title={NAME[piece.type]} className="relative inline-block">
                    <span aria-hidden="true" className="absolute inset-0 text-card">
                      {GLYPH.b[piece.type]}
                      {TEXT}
                    </span>
                    <span className="relative text-ink">
                      {GLYPH.w[piece.type]}
                      {TEXT}
                    </span>
                  </span>
                ) : (
                  <span title={NAME[piece.type]} className="text-ink">
                    {GLYPH.b[piece.type]}
                    {TEXT}
                  </span>
                ))}
            </span>
          );
        })
      )}
    </div>
  );
}
