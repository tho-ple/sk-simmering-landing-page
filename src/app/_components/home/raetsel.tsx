import type { DailyPuzzle } from "@/lib/lichess";
import { ChessDiagram } from "./chess-diagram";
import { RevealSolution } from "./reveal-solution";

export function Raetsel({ puzzle }: { puzzle: DailyPuzzle | null }) {
  if (!puzzle) return null;
  const side = puzzle.turn === "w" ? "Weiß" : "Schwarz";

  return (
    <section className="max-w-[1240px] mx-auto px-5 md:px-7 pb-[88px]">
      <div className="bg-card border border-ink p-[clamp(24px,4vw,48px)] grid gap-x-12 gap-y-10 items-center grid-cols-1 lg:grid-cols-2">
        <ChessDiagram board={puzzle.board} flipped={puzzle.turn === "b"} label={`Schachrätsel, ${side} am Zug`} />
        <div className="flex flex-col gap-4">
          <p className="move">3. f4</p>
          <h2 className="font-serif font-bold text-[clamp(32px,3.6vw,48px)] leading-[1.05]">{side} am Zug.</h2>
          <p className="label">Rätsel des Tages</p>
          <p className="text-[#3b352e] max-w-[440px]">Jeden Tag ein neues. Erst selbst überlegen, dann aufdecken.</p>
          <RevealSolution>
            <p className="text-xl">
              <strong className="text-xl font-bold tabular-nums">{puzzle.solution}</strong>
              {puzzle.themes.length > 0 && <span className="block text-base text-muted">{puzzle.themes.join(" · ")}</span>}
            </p>
          </RevealSolution>
          <p className="text-[15px] text-muted">
            Rätsel von{" "}
            <a href={puzzle.url} className="underline text-navy">
              lichess.org
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
