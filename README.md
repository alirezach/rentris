# Rentris

An interactive Tetris game built on Iran's rent & corruption data.

Play: https://alirezach.github.io/rentris/

## About

Rentris turns real reports about Iran's budget, subsidies, oil revenue, government debt and corruption cases into falling Tetris blocks. Every block is a real figure, shown in its original currency unit and in US dollars at the dollar rate of the day the report was published.

The idea and format are inspired by [Debtris](https://informationisbeautiful.net/visualizations/debtris/) from Information is Beautiful, rebuilt from scratch with Iranian data and sources.

## The game

- Blocks fall onto a grid and can be rotated and moved before they land.
- The grid is measured in cells; each cell's value depends on the level, so the board grows in stakes as you advance.
- The panel at the top shows the falling block's label, amount and source; the next block is previewed separately.
- The amount is shown in US dollars by default, with a toggle for toman (همت, thousand billion toman).
- Each block carries a source link to the report or news article it comes from.
- Score, lines cleared and the best score are kept in the browser.

## Pages

- `index.html` — home page with the game summary and a start button.
- `play.html` — the full game: board, falling block, next block, HUD, touch controls and keyboard shortcuts.
- `data.html` — the data and sources page: every block, its amount, dollar equivalent, date and source link.

## Data

- 29 sourced rows covering education and health budget shares, subsidies, oil exports, government debt and 24 corruption cases.
- A 30th block is the automatic total of all corruption cases in the list.
- Amounts are stored as raw numbers in همت (trillion toman) with the dollar rate of each report's date; dollar equivalents and the corruption total are calculated from those raw values in `core.js`, so adding or editing a row updates the totals automatically.
- The dollar rate history comes from the [usd2Rials-tracker](https://github.com/alirezach/usd2Rials-tracker) dataset.

## Controls

- Keyboard: arrow keys to move and rotate, `Z` to rotate the other way, `Space` for a fast drop, `P` to pause, `M` to mute, `D` to switch between dollar and toman.
- Touch: on-screen buttons for left, right, rotate, drop and fast drop.

## Files

- `index.html`, `play.html`, `data.html` — the three pages.
- `styles.css` — shared styling, mobile-first layout.
- `core.js` — data loading, formatting and shared calculations.
- `game.js` — the game loop, board rendering and input.
- `site.js` — rendering of the data and sources page.
- `data.js` — the dataset (amounts, dates, dollar rates, sources).
- `assets/fonts/` — the Vazir Code font by [Rastikerdar](https://rastikerdar.github.io/vazir-code-font/).

## Credits

- Built by [Alireza Chamanzar](https://github.com/alirezach) · [LinkedIn](https://www.linkedin.com/in/alirezachamanzar/)
- Format inspiration: [Debtris — Information is Beautiful](https://informationisbeautiful.net/visualizations/debtris/)
- Font: [Vazir Code](https://rastikerdar.github.io/vazir-code-font/) by Rastikerdar
- Dollar rate history: [usd2Rials-tracker](https://github.com/alirezach/usd2Rials-tracker)
- All figures and links are listed with their sources on the data page.

## License

MIT — see [LICENSE](LICENSE).
