import { profile } from "./data.js";
import { accent, dim, fg } from "./theme.js";
import { panel, rows, textWidth } from "./ui.js";

let cached;

async function get(path) {
  const res = await fetch(`https://api.github.com/users/${path}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`GitHub answered with ${res.status}`);
  return res.json();
}

function load() {
  const user = profile.githubUser;
  return Promise.all([get(user), get(`${user}/repos?sort=pushed&per_page=30`)]);
}

/** Live profile and latest public repositories. */
export async function githubPanel() {
  try {
    cached ??= await load();
  } catch {
    return panel("GitHub", [
      fg("Couldn't reach GitHub right now. You can still visit:"),
      accent(profile.github),
    ]);
  }

  const [user, repos] = cached;
  const latest = repos.filter((repo) => !repo.fork).slice(0, 6);
  const nameWidth = Math.max(0, ...latest.map((repo) => repo.name.length)) + 3;
  const date = (iso) =>
    new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

  return panel("GitHub", [
    ...rows(
      [
        ["Profile", profile.github.replace("https://", "")],
        ["Joined", date(user.created_at)],
        ["Public repos", String(user.public_repos)],
      ],
      fg,
    ),
    "",
    dim("Latest work"),
    ...latest.map((repo) => {
      const details = `${(repo.language ?? "").padEnd(12)}${date(repo.pushed_at)}`;
      const fits = nameWidth + details.length <= textWidth();
      return accent(repo.name.padEnd(nameWidth)) + (fits ? dim(details) : "");
    }),
  ]);
}
