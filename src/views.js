import { copy, openLink } from "./actions.js";
import { bigName } from "./banner.js";
import { profile, projects } from "./data.js";
import { renderObject } from "./object.js";
import { quit, redraw, show } from "./screen.js";
import { bare, sections } from "./sections.js";
import { snakeView } from "./snake.js";
import { accent, dim, fg } from "./theme.js";
import { beside, panel, textWidth, wrap } from "./ui.js";

const SECTION_NAMES = Object.keys(sections);
const MENU = [...SECTION_NAMES, "snake", "exit"];
const NAME_WIDTH = 47;
const INTRO = 1.1;
const NOISE = "08$%&#=+:.";

const cycle = (index, step, length) => (index + step + length) % length;
const stepOf = (key) => ({ down: 1, up: -1 })[key.name] ?? 0;
const isEnter = (key) => key.name === "return" || key.name === "enter";
const pick = (label, selected) => (selected ? accent(`> ${label}`) : fg(`  ${label}`));

/** A panel with its hints; in a short window the panel gives way, not the hints. */
const withHints = (title, lines, hints, rows) => [
  ...panel(title, lines).split("\n").slice(0, Math.max(1, rows - hints.length)),
  ...hints,
];

export function menuView({ at = 0, intro = false, motion = true } = {}) {
  let selected = at;
  const name = bigName();
  const delays = name.map((line) => [...line].map(() => Math.random() * (INTRO - 0.4)));

  // Every character flickers through noise before it settles
  const decode = (line, y, t) =>
    [...line]
      .map((char, x) => {
        const age = t - delays[y][x];
        if (char === " " || age < 0) return " ";
        return age < 0.35 ? NOISE[Math.floor(Math.random() * NOISE.length)] : char;
      })
      .join("");

  return {
    fps: motion ? 15 : 0,
    frame({ cols, rows, t }) {
      const big = rows >= 24 && cols > NAME_WIDTH + 1;
      if (intro && (!big || t > INTRO)) intro = false;
      if (intro) return name.map((line, y) => ` ${fg(decode(line, y, t))}`);

      const objectWidth = Math.min(44, cols - NAME_WIDTH - 4);
      const withObject = big && objectWidth >= 24;
      const width = withObject ? NAME_WIDTH : cols - 2;
      const left = [
        ...(big
          ? [...name.map(fg), "", ...wrap(profile.tagline, width).map(accent)]
          : [accent(profile.name)]),
        ...wrap(profile.role, width).map(dim),
        "",
        ...MENU.map((item, i) => pick(item, i === selected)),
        "",
        dim("↑↓ move  enter open  t theme  q quit"),
      ].map((line) => ` ${line}`);
      if (!withObject) return left;

      const height = Math.min(left.length, Math.round(objectWidth / 2));
      const above = Array(Math.floor((left.length - height) / 2)).fill("");
      const object = renderObject("head", objectWidth, height, motion ? t : 0);
      return beside(left, [...above, ...object], NAME_WIDTH + 3);
    },
    key(key) {
      if (intro) intro = false;
      else if (isEnter(key)) openItem(MENU[selected], motion);
      else selected = cycle(selected, stepOf(key), MENU.length);
    },
  };
}

function openItem(item, motion) {
  if (item === "exit") return quit();
  const back = () => show(menuView({ at: MENU.indexOf(item), motion }));
  if (item === "snake") return show(snakeView(back));

  const make = { projects: projectsView, contact: contactView }[item];
  const view = make ? make(motion) : textView(item);
  show({
    ...view,
    key(key) {
      const step = { right: 1, left: -1 }[key.name];
      if (key.name === "escape" || key.name === "backspace") back();
      else if (step) {
        const next = cycle(SECTION_NAMES.indexOf(item), step, SECTION_NAMES.length);
        openItem(SECTION_NAMES[next], motion);
      } else view.key?.(key);
    },
  });
}

const HINT = "←→ previous / next  esc menu";

/** A section that is only text; it scrolls when the window is too short. */
function textView(name) {
  let content = "";
  let version = 0;
  let scroll = 0;
  let last = "";

  return {
    frame({ cols, rows }) {
      // Rendering can take a while (GitHub), so it happens beside the drawing
      const state = `${cols} ${accent(".")}`;
      if (state !== last) {
        last = state;
        const mine = ++version;
        Promise.resolve(sections[name]()).then((text) => {
          if (mine !== version) return;
          content = text;
          redraw();
        });
      }
      if (!content) return ["", dim(" Loading…")];
      const lines = content.split("\n");
      const room = Math.max(1, rows - 1);
      scroll = Math.max(0, Math.min(scroll, lines.length - room));
      const more = lines.length > room ? "↑↓ scroll  " : "";
      return [...lines.slice(scroll, scroll + room), dim(` ${more}${HINT}`)];
    },
    key(key) {
      scroll += stepOf(key);
    },
  };
}

function projectsView(motion) {
  let selected = 0;
  let status = "";

  return {
    fps: motion ? 15 : 0,
    frame({ rows, t }) {
      const project = projects[selected];
      const objectWidth = textWidth() >= 62 ? 28 : 0;
      const width = textWidth() - (objectWidth && objectWidth + 2);
      const left = [
        ...projects.map((p, i) => pick(p.name, i === selected)),
        "",
        dim(project.kind),
        ...wrap(project.description, width).map(fg),
        "",
        ...wrap(project.stack.join(" / "), width).map(dim),
      ];
      const object = objectWidth
        ? renderObject(project.object, objectWidth, 14, motion ? t : 0)
        : [];
      const action = status || (project.link ? `enter opens ${bare(project.link)}` : "Private repository");
      const hints = [accent(` ${action}`), dim(` ↑↓ choose  ${HINT}`)];
      return withHints("Projects", beside(left, object, width + 2), hints, rows);
    },
    key(key) {
      status = "";
      if (stepOf(key)) selected = cycle(selected, stepOf(key), projects.length);
      const { link } = projects[selected];
      if (!isEnter(key) || !link) return;
      status = "Opening it in your browser…";
      openLink(link).then((ok) => {
        status = ok ? "Opened in your browser." : `Couldn't open a browser. Visit ${bare(link)}`;
        redraw();
      });
    },
  };
}

function contactView() {
  let selected = 0;
  let status = "";
  const items = [
    ["Email", profile.email],
    ["Website", profile.website],
    ["LinkedIn", profile.linkedin],
    ["GitHub", profile.github],
  ];

  return {
    frame({ rows }) {
      const labels = textWidth() >= 56;
      const lines = items.map(([label, value], i) =>
        pick((labels ? label.padEnd(11) : "") + bare(value), i === selected),
      );
      const action = status || (selected ? "enter opens it in your browser" : "enter copies the email");
      const hints = [accent(` ${action}`), dim(` ↑↓ choose  c copy email  ${HINT}`)];
      return withHints("Contact", lines, hints, rows);
    },
    key(key) {
      status = "";
      selected = cycle(selected, stepOf(key), items.length);
      const say = (text) => {
        status = text;
        redraw();
      };
      if (key.name === "c" || (isEnter(key) && selected === 0)) {
        copy(profile.email).then((ok) =>
          say(ok ? "Email copied. Talk soon!" : "Couldn't reach your clipboard, please select the email."),
        );
      } else if (isEnter(key)) {
        const url = items[selected][1];
        openLink(url).then((ok) =>
          say(ok ? "Opened in your browser." : "Couldn't open a browser, please copy the link."),
        );
      }
    },
  };
}
