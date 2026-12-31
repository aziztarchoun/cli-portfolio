import { certifications, education, experience, profile, projects, skills } from "./data.js";
import { githubPanel } from "./github.js";
import { accent, dim, fg } from "./theme.js";
import { panel, rows, wrap } from "./ui.js";

export const bare = (url) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
const spaced = (blocks) => blocks.flatMap((block, i) => (i ? ["", ...block] : block));

const about = () =>
  panel("About", [
    ...wrap(profile.summary).map(fg),
    "",
    ...rows(
      [
        ["Now", profile.role],
        ["Studying at", profile.school],
        ["Based in", profile.location],
      ],
      fg,
    ),
  ]);

const projectList = () =>
  panel(
    "Projects",
    spaced(
      projects.map((p) => [
        `${accent(p.name)}  ${dim(p.kind)}`,
        ...wrap(p.description).map(fg),
        ...wrap(p.stack.join(" / ")).map(dim),
        p.link ? fg(bare(p.link)) : dim("Private repository"),
      ]),
    ),
  );

const work = () =>
  panel(
    "Experience",
    spaced(
      experience.map((job) => [
        accent(job.title),
        ...wrap(`${job.period}, ${job.company}`).map(dim),
        ...job.tasks.flatMap((task) => wrap(task).map(fg)),
      ]),
    ),
  );

const studies = () =>
  panel("Education", [
    ...spaced([
      ...education.map((e) => [...wrap(e.title).map(accent), ...wrap(e.school).map(fg), dim(e.period)]),
      ...certifications.map((c) => [...wrap(c.title).map(accent), dim(`Certificate, ${c.issuer}`)]),
    ]),
  ]);

const skillList = () =>
  panel("Skills", rows(Object.entries(skills).map(([k, v]) => [k, v.join(", ")]), fg));

const contact = () =>
  panel(
    "Contact",
    rows(
      [
        ["Email", profile.email],
        ["Website", bare(profile.website)],
        ["LinkedIn", bare(profile.linkedin)],
        ["GitHub", bare(profile.github)],
      ],
      fg,
    ),
  );

// Command name -> what it renders. The menu shows them in this order.
export const sections = {
  about,
  projects: projectList,
  experience: work,
  education: studies,
  skills: skillList,
  github: githubPanel,
  contact,
};
