import chalk from "chalk";

// The same palettes as the website
const PALETTES = {
  lumen: { fg: "#b3d566", dim: "#84a04a", accent: "#c9f06c" },
  phosphor: { fg: "#74d980", dim: "#4fa35b", accent: "#86ff93" },
  depth: { fg: "#d9d1c0", dim: "#989081", accent: "#f2a71f" },
};
const NAMES = Object.keys(PALETTES);
let current = NAMES[0];

export const fg = (text) => chalk.hex(PALETTES[current].fg)(text);
export const dim = (text) => chalk.hex(PALETTES[current].dim)(text);
export const accent = (text) => chalk.hex(PALETTES[current].accent)(text);
export const borderColor = () => PALETTES[current].dim;

export function nextTheme() {
  current = NAMES[(NAMES.indexOf(current) + 1) % NAMES.length];
}
