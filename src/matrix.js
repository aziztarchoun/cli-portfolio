import { projects, skills } from "./data.js";
import { accent, dim, fg } from "./theme.js";

const WORDS = [...Object.values(skills).flat(), ...projects.map((p) => p.name)].map((word) =>
  word.replaceAll(" ", ""),
);

const newDrop = (rows, y = -Math.random() * rows) => ({
  y,
  speed: 6 + Math.random() * 14,
  length: 6 + Math.floor(Math.random() * 14),
  word: WORDS[Math.floor(Math.random() * WORDS.length)],
});

/** Digital rain where every drop spells something I work with. */
export function matrixView(leave) {
  let drops = [];
  let last = 0;

  return {
    fps: 20,
    frame({ cols, rows, t }) {
      const columns = Math.floor(cols / 2);
      while (drops.length < columns) drops.push(newDrop(rows));
      drops.length = columns;
      for (const [i, drop] of drops.entries()) {
        drop.y += drop.speed * (t - last);
        if (drop.y - drop.length > rows) drops[i] = newDrop(rows, 0);
      }
      last = t;

      return Array.from({ length: rows }, (_, y) =>
        drops
          .map((drop) => {
            const behind = Math.floor(drop.y) - y;
            if (behind < 0 || behind >= drop.length) return "  ";
            const color = behind === 0 ? accent : behind < drop.length / 2 ? fg : dim;
            return `${color(drop.word[y % drop.word.length])} `;
          })
          .join(""),
      );
    },
    key: leave,
  };
}
