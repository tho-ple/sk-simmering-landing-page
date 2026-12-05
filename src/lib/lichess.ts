// Daily puzzle from Lichess (free public API, puzzles are CC0).
// Fetched on the server, so visitors' browsers never contact lichess.org.

import { parseFen, uciLineToGerman, type Board } from "./chess-board";

export interface DailyPuzzle {
  id: string;
  board: Board;
  turn: "w" | "b";
  solution: string; // German notation, e.g. "1. Kb6–b7 Kf6xe5 2. c4–c5"
  themes: string[]; // German labels
  url: string;
}

const THEMES: Record<string, string> = {
  mateIn1: "Matt in 1", mateIn2: "Matt in 2", mateIn3: "Matt in 3", mateIn4: "Matt in 4", mateIn5: "Matt in 5",
  backRankMate: "Grundreihenmatt", smotheredMate: "Ersticktes Matt", mate: "Matt",
  fork: "Gabel", pin: "Fesselung", skewer: "Spieß", discoveredAttack: "Abzugsangriff",
  doubleCheck: "Doppelschach", sacrifice: "Opfer", deflection: "Ablenkung", attraction: "Hinlenkung",
  interference: "Verstellung", intermezzo: "Zwischenzug", clearance: "Räumung", xRayAttack: "Röntgenangriff",
  hangingPiece: "Hängende Figur", trappedPiece: "Gefangene Figur", capturingDefender: "Verteidiger schlagen",
  promotion: "Umwandlung", underPromotion: "Unterverwandlung", advancedPawn: "Vorgerückter Bauer",
  defensiveMove: "Verteidigungszug", quietMove: "Stiller Zug", zugzwang: "Zugzwang",
  kingsideAttack: "Angriff am Königsflügel", queensideAttack: "Angriff am Damenflügel", exposedKing: "Offener König",
  enPassant: "En passant", castling: "Rochade",
  opening: "Eröffnung", middlegame: "Mittelspiel", endgame: "Endspiel",
  pawnEndgame: "Bauernendspiel", rookEndgame: "Turmendspiel", queenEndgame: "Damenendspiel",
  bishopEndgame: "Läuferendspiel", knightEndgame: "Springerendspiel",
};

export async function getDailyPuzzle(): Promise<DailyPuzzle | null> {
  try {
    const res = await fetch("https://lichess.org/api/puzzle/daily", {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 * 60 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const p = data?.puzzle;
    if (!p?.fen || !Array.isArray(p.solution)) return null;
    const { board, turn } = parseFen(p.fen);
    return {
      id: p.id,
      board,
      turn,
      solution: uciLineToGerman(p.fen, p.solution),
      themes: (p.themes as string[]).map((t) => THEMES[t]).filter(Boolean).slice(0, 2),
      url: `https://lichess.org/training/${p.id}`,
    };
  } catch {
    return null;
  }
}
