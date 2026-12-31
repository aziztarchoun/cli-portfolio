import boxen from "boxen";
import { accent, borderColor, dim } from "./theme.js";

const MAX_WIDTH = 84;

// The last column stays free: writing there makes some terminals wrap
export const panelWidth = () =>
  Math.max(30, Math.min(MAX_WIDTH, (process.stdout.columns || 80) - 1));

// Inside of a panel: borders (2) and side padding (4) taken off
export const textWidth = () => panelWidth() - 6;

/** Wraps plain text to `width`; color the lines afterwards. */
export function wrap(text, width = textWidth()) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines.at(-1);
    if (!line) lines[lines.length - 1] = word;
    else if (line.length + 1 + word.length <= width) lines[lines.length - 1] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function panel(title, lines) {
  return boxen(lines.join("\n"), {
    title: accent(title),
    width: panelWidth(),
    padding: { top: 1, bottom: 1, left: 2, right: 2 },
    borderStyle: "round",
    borderColor: borderColor(),
  });
}

const visibleLength = (line) => line.replace(/\x1b\[[\d;]*m/g, "").length;

/** Puts two blocks of lines next to each other, the right one starting at `column`. */
export function beside(left, right, column) {
  return Array.from({ length: Math.max(left.length, right.length) }, (_, i) => {
    const line = left[i] ?? "";
    return right[i] ? line + " ".repeat(Math.max(1, column - visibleLength(line))) + right[i] : line;
  });
}

/** "label  value" rows, with long values wrapped under themselves. */
export function rows(entries, color) {
  const gutter = Math.max(...entries.map(([label]) => label.length)) + 3;
  return entries.flatMap(([label, value]) =>
    wrap(value, textWidth() - gutter).map(
      (line, i) => dim((i ? "" : label).padEnd(gutter)) + color(line),
    ),
  );
}
