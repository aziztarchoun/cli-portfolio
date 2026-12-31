import { skills } from "./data.js";
import { accent, dim, fg } from "./theme.js";
import { wrap } from "./ui.js";

// A cell is two characters wide, so that it looks square
const CELL = 2;
const WORDS = Object.values(skills).flat();
const TURNS = {
  up: [0, -1], w: [0, -1],
  down: [0, 1], s: [0, 1],
  left: [-1, 0], a: [-1, 0],
  right: [1, 0], d: [1, 0],
};

const shuffled = (list) =>
  list
    .map((item) => [Math.random(), item])
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);

const wordCells = (word) => Math.ceil(word.length / CELL);

/** Snake, but the food is what I know. */
export function snakeView(back) {
  let game;
  let clock = 0;

  const placeFood = () => {
    const word = game.left.pop();
    if (!word) {
      game.food = null;
      game.over = true;
      return;
    }
    const length = wordCells(word);
    const { width, height, body } = game;
    const free = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x + length <= width; x++) {
        if (!body.some(([bx, by]) => by === y && bx >= x && bx < x + length)) free.push([x, y]);
      }
    }
    const [x, y] = free[Math.floor(Math.random() * free.length)];
    game.food = { word, x, y, length };
  };

  const newGame = (cols, rows) => {
    const width = Math.min(34, Math.floor((cols - 3) / CELL));
    const height = Math.min(16, rows - 7);
    const y = Math.floor(height / 2);
    game = {
      width,
      height,
      body: [[4, y], [3, y], [2, y]],
      direction: [1, 0],
      turns: [],
      grow: 0,
      left: shuffled(WORDS),
      eaten: [],
      over: false,
      paused: false,
    };
    placeFood();
  };

  const step = () => {
    game.direction = game.turns.shift() ?? game.direction;
    const [x, y] = [game.body[0][0] + game.direction[0], game.body[0][1] + game.direction[1]];
    if (game.grow > 0) game.grow--;
    else game.body.pop();
    const hitWall = x < 0 || y < 0 || x >= game.width || y >= game.height;
    if (hitWall || game.body.some(([bx, by]) => bx === x && by === y)) {
      game.over = true;
      return;
    }
    game.body.unshift([x, y]);
    const { food } = game;
    if (y === food.y && x >= food.x && x < food.x + food.length) {
      game.eaten.push(food.word);
      game.grow += 2;
      placeFood();
    }
  };

  const board = () => {
    const { width, height, body, food, over } = game;
    const grid = Array.from({ length: height }, () => Array(width).fill(" ".repeat(CELL)));
    if (food) {
      const text = food.word.padEnd(food.length * CELL);
      for (let i = 0; i < food.length; i++) {
        grid[food.y][food.x + i] = accent(text.slice(i * CELL, (i + 1) * CELL));
      }
    }
    body.forEach(([x, y], i) => {
      grid[y][x] = over ? dim("▒▒") : i ? fg("▓▓") : accent("██");
    });
    const edge = "─".repeat(width * CELL);
    return [
      dim(`╭${edge}╮`),
      ...grid.map((row) => dim("│") + row.join("") + dim("│")),
      dim(`╰${edge}╯`),
    ];
  };

  return {
    fps: 30,
    frame({ cols, rows, t }) {
      const fits = game
        ? cols >= game.width * CELL + 2 && rows >= game.height + 7
        : cols >= 40 && rows >= 15;
      if (!fits) {
        clock = t;
        return ["", fg(" Make the window a bit bigger to play."), dim(" esc menu")];
      }
      if (!game) newGame(cols, rows);

      const pace = Math.max(0.07, 0.13 - game.eaten.length * 0.003);
      if (t - clock > pace) {
        clock = t;
        if (!game.over && !game.paused) step();
      }

      const count = game.eaten.length;
      let title = `Eat my skills: ${count} of ${WORDS.length}`;
      let hint = "arrows move  space pause  esc menu";
      if (game.over) {
        title =
          count === WORDS.length
            ? "You collected all my skills. You're hired!"
            : `You collected ${count} of my ${WORDS.length} skills.`;
        hint = "enter play again  esc menu";
      } else if (game.paused) {
        title += "  (paused)";
      }
      const list = wrap([...game.eaten].reverse().join(", "), game.width * CELL).slice(0, 2);
      return [accent(` ${title}`), ...board(), dim(` ${hint}`), "", ...list.map((l) => fg(` ${l}`))];
    },
    key(key) {
      if (key.name === "escape" || key.name === "backspace") return back();
      if (!game) return;
      if (game.over) {
        if (key.name === "return" || key.name === "enter") game = null;
        return;
      }
      if (key.name === "space" || key.name === "p") game.paused = !game.paused;
      const turn = TURNS[key.name];
      if (!turn) return;
      const [x, y] = game.turns.at(-1) ?? game.direction;
      const sideways = turn[0] * x + turn[1] * y === 0;
      if (sideways && game.turns.length < 2) game.turns.push(turn);
    },
  };
}
