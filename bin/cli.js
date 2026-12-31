#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { banner } from "../src/banner.js";
import { matrixView } from "../src/matrix.js";
import { quit, show, start } from "../src/screen.js";
import { sections } from "../src/sections.js";
import { snakeView } from "../src/snake.js";
import { accent, fg } from "../src/theme.js";
import { menuView } from "../src/views.js";

const help = `Usage: npx aziztarchoun [section]

Sections: ${Object.keys(sections).join(", ")}
Game:     snake
Run it without a section to open the menu.

  --still        open the menu without animations
  -h, --help     show this help
  -v, --version  show the version

There may be a secret or two.`;

const args = process.argv.slice(2).map((arg) => arg.toLowerCase());
const motion = !args.includes("--still");
const command = args.find((arg) => arg !== "--still");
const interactive = process.stdin.isTTY && process.stdout.isTTY;
const needsTerminal = (view) => {
  if (interactive) return start(view());
  console.error("This one needs an interactive terminal.");
  process.exitCode = 1;
};

if (command === "-h" || command === "--help") {
  console.log(help);
} else if (command === "-v" || command === "--version") {
  const file = new URL("../package.json", import.meta.url);
  console.log(JSON.parse(readFileSync(file, "utf8")).version);
} else if (command === "snake") {
  needsTerminal(() => snakeView(() => show(menuView({ motion }))));
} else if (command === "matrix") {
  needsTerminal(() => matrixView(() => quit()));
} else if (command === "aslema") {
  console.log(`\n ${accent("Aslema! Marhbe bik.")}\n ${fg("Run npx aziztarchoun to look around.")}\n`);
} else if (Object.hasOwn(sections, command ?? "")) {
  console.log(await sections[command]());
} else if (command) {
  console.error(`There is no "${command}" section.\n\n${help}`);
  process.exitCode = 1;
} else if (interactive) {
  start(menuView({ intro: motion, motion }));
} else {
  // Piped or in CI: no keyboard, so print the essentials
  console.log(banner());
  console.log(sections.about());
  console.log(sections.contact());
}
