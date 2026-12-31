# aziztarchoun

My portfolio in your terminal: who I am, what I've built, where I've worked and how to reach me. It shares its look with [my website](https://aziztarchoun.github.io/portfolio/).

## Quick Start

No install required. Just run:

```sh
npx aziztarchoun
```

Or install it globally:

```sh
npm install -g aziztarchoun
aziztarchoun
```

## Using it

Move with the arrow keys and press Enter to open a section. Press `t` to change the colors and `q` to quit.

- In **projects**, Enter opens the selected project in your browser.
- In **contact**, Enter or `c` copies my email.
- **snake** is a game where you eat my skills. You can also start it with `npx aziztarchoun snake`.
- Prefer no motion? Run `npx aziztarchoun --still`.

You can also print one section directly:

```sh
npx aziztarchoun projects
```

The sections are `about`, `projects`, `experience`, `education`, `skills`, `github` and `contact`. The GitHub section shows live data from the public GitHub API.

It needs Node.js 18 or newer.

## Development

```sh
git clone https://github.com/aziztarchoun/cli-portfolio.git
cd cli-portfolio
npm install
npm start
```

| File              | What it does                                  |
| ----------------- | --------------------------------------------- |
| `src/data.js`     | All the content. Edit this to update the card |
| `src/sections.js` | Renders each section                          |
| `src/github.js`   | Loads live data from GitHub                   |
| `src/views.js`    | The menu and the interactive sections         |
| `src/banner.js`   | The big name at the top                       |
| `src/theme.js`    | The color themes                              |
| `src/screen.js`   | Draws the screen and reads the keyboard       |
| `src/object.js`   | Draws the 3D shapes from `src/shapes.js`      |
| `src/snake.js`    | The game                                      |
| `src/actions.js`  | Opens links and copies text                   |

## License

MIT
