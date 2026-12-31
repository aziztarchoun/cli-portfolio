import readline from "node:readline";
import { nextTheme } from "./theme.js";

const { stdin, stdout } = process;

// Own screen, no cursor, no line wrapping; and all of it undone on exit
const ENTER = "\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[2J";
const LEAVE = "\x1b[?7h\x1b[?25h\x1b[?1049l";

let view;
let drawn = [];
let timer;
let shownAt = 0;

/**
 * A view is `{ frame({ cols, rows, t }), key(key), fps }`. `frame` returns the
 * lines to show, `t` is the seconds since the view opened. Without `fps` a view
 * is only redrawn after a key press, a resize or a call to `redraw`.
 */
export function show(next) {
  view = next;
  shownAt = performance.now();
  clearInterval(timer);
  if (view.fps) timer = setInterval(redraw, 1000 / view.fps);
  redraw();
}

export function redraw() {
  const rows = stdout.rows || 24;
  const cols = (stdout.columns || 80) - 1;
  const t = (performance.now() - shownAt) / 1000;
  const lines = view.frame({ cols, rows, t }).slice(0, rows);

  // Only lines that changed are written, which keeps animations calm
  let out = "";
  for (let i = 0; i < Math.max(lines.length, drawn.length); i++) {
    const line = lines[i] ?? "";
    if (line !== drawn[i]) out += `\x1b[${i + 1};1H${line}\x1b[K`;
  }
  drawn = lines;
  if (out) stdout.write(out);
}

export function quit(code = 0) {
  process.exit(code);
}

function onKey(char, key) {
  if (key.name === "q" || (key.ctrl && key.name === "c")) return quit();
  if (key.name === "t") nextTheme();
  else view.key?.(key);
  redraw();
}

export function start(first) {
  process.on("exit", () => {
    stdin.setRawMode(false);
    stdout.write(LEAVE);
  });
  process.on("SIGTERM", () => quit());
  process.on("uncaughtException", (error) => {
    stdout.write(LEAVE);
    console.error(error);
    quit(1);
  });

  stdout.write(ENTER);
  readline.emitKeypressEvents(stdin, { escapeCodeTimeout: 50 });
  stdin.setRawMode(true);
  stdin.resume();
  stdin.on("keypress", onKey);
  stdout.on("resize", () => {
    drawn = [];
    stdout.write("\x1b[2J");
    redraw();
  });
  show(first);
}
