import { profile } from "./data.js";
import { accent, dim, fg } from "./theme.js";
import { panelWidth, wrap } from "./ui.js";

// 5x7 letters, the same ones the website draws the name with
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
};
const BLOCKS = { "00": " ", 10: "▀", "01": "▄", 11: "█" };

function bigText(word) {
  const pixels = Array.from({ length: 8 }, (_, y) =>
    [...word].map((letter) => FONT[letter][y] ?? "00000").join("0"),
  );
  // Two pixel rows fit in one line of text
  return [0, 2, 4, 6].map((y) =>
    [...pixels[y]].map((bit, x) => BLOCKS[bit + pixels[y + 1][x]]).join(""),
  );
}

/** The name in big letters: 8 lines, 47 columns wide. */
export const bigName = () => profile.name.toUpperCase().split(" ").flatMap(bigText);

export function banner() {
  const big = bigName();
  const name = big.at(-1).length + 2 <= panelWidth() ? big : [profile.name];
  const text = (value) => wrap(value, panelWidth() - 2);
  return [
    "",
    ...name.map(fg),
    "",
    ...text(profile.tagline).map(accent),
    ...text(profile.role).map(dim),
    "",
  ]
    .map((line) => ` ${line}`)
    .join("\n");
}
