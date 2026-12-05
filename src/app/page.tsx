import { getLatestPosts } from "@/lib/api";
import { getClubData } from "@/lib/schedule";
import { getDailyPuzzle } from "@/lib/lichess";
import { Hero } from "@/app/_components/home/hero";
import { Termine } from "@/app/_components/home/termine";
import { Mannschaften } from "@/app/_components/home/mannschaften";
import { Neuigkeiten } from "@/app/_components/home/neuigkeiten";
import { Raetsel } from "@/app/_components/home/raetsel";
import { Mitglied } from "@/app/_components/home/mitglied";
import { FuerMitglieder } from "@/app/_components/home/fuer-mitglieder";

// Rebuilt at most hourly; chess-results and Lichess have their own cache times.
// Admin changes (posts, settings) refresh the page immediately via revalidatePath.
export const revalidate = 3600;

export default async function Index() {
  const [{ settings, teams, tournament, events }, posts, puzzle] = await Promise.all([
    getClubData(),
    getLatestPosts(2),
    getDailyPuzzle(),
  ]);

  return (
    <main>
      <Hero settings={settings} />
      <div aria-hidden="true" className="chessboard-strip" style={{ "--a": "#0f2a47", "--b": "#f4ede1" } as React.CSSProperties} />
      <Termine settings={settings} events={events} tournament={tournament} />
      <Mannschaften teams={teams} />
      <Neuigkeiten posts={posts} />
      <Raetsel puzzle={puzzle} />
      <Mitglied settings={settings} />
      <FuerMitglieder />
    </main>
  );
}
