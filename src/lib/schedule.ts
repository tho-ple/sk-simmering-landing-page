import { getClubSettings, type ClubSettings } from "./api";
import { getTeamSummary, getTournament, type TeamSummary, type TournamentInfo } from "./chess-results";
import { viennaNow } from "./dates";

export interface ScheduleEvent {
  date: string; // ISO
  time: string | null; // "15:00"
  title: string;
  place: string;
  url?: string;
}

export interface ClubData {
  settings: ClubSettings;
  teams: TeamSummary[];
  tournament: TournamentInfo | null;
  events: ScheduleEvent[]; // upcoming, sorted, without the weekly club evening
}

function lines(text: string): string[] {
  return text.split(/\s+/).map((l) => l.trim()).filter(Boolean);
}

/** Everything the homepage and the calendar feed need, fetched in parallel. */
export async function getClubData(): Promise<ClubData> {
  const settings = await getClubSettings();
  const [teamResults, tournament] = await Promise.all([
    Promise.all(lines(settings.mannschaft_urls).map(getTeamSummary)),
    settings.turnier_url.trim() ? getTournament(settings.turnier_url) : Promise.resolve(null),
  ]);
  const teams = teamResults.filter((t): t is TeamSummary => t !== null);
  const today = viennaNow().iso;

  const events: ScheduleEvent[] = [];
  for (const team of teams) {
    for (const r of team.rounds) {
      if (!r.date || r.date < today || r.score) continue;
      events.push({
        date: r.date,
        time: r.time,
        title: `${team.className}, Runde ${r.round} – ${r.home ? "gegen" : "bei"} ${r.opponent}`,
        place: r.home ? "Heimspiel" : "Auswärts",
        url: team.url,
      });
    }
  }
  if (tournament?.date && tournament.date >= today) {
    events.push({
      date: tournament.date,
      time: null,
      title: tournament.name,
      place: tournament.venue?.split(",")[0] ?? "",
      url: tournament.url,
    });
  }
  events.sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));

  return {
    settings,
    teams,
    tournament: tournament?.date && tournament.date >= today ? tournament : null,
    events,
  };
}
