# Angular Sudoku

A Sudoku game built with Angular and Angular Material.

**Play:** https://marcel-tov.github.io/angular-sudoku/ (can be installed as an app and works offline)

## Tech Stack

- **Angular 22** — framework
- **Angular Material** — dialogs, tooltips and theming (Material Design 3)
- **Vitest** — unit & component testing (via the `@angular/build:unit-test` builder)
- **Playwright** — end-to-end testing in Chromium, Firefox and mobile browsers, with accessibility checks by **axe**
- **ESLint** — linting (with Angular, TypeScript, and Vitest plugins)
- **html-validate** — validation of the HTML templates
- **stylelint** — SCSS linting
- **semantic-release** — automated versioning and changelog generation

## Prerequisites

- Node.js in the version from `.nvmrc`
- npm

## Installation

```bash
npm install
```

## Development

### Start the dev server

```bash
npm start
```

Runs `ng serve`. Open [http://localhost:4200](http://localhost:4200) in your browser. The app reloads automatically on file changes.

### Build

```bash
npm run build
```

Build artifacts are output to the `dist/` directory.

## Testing

### Unit tests (Vitest)

```bash
npm run test          # run all tests once (watch auto-detected from TTY)
npm run test:watch    # watch mode — re-runs tests on file changes
npm run test:ci       # CI mode — runs tests once with coverage and no watch
```

Tests run in jsdom via the Angular CLI's `@angular/build:unit-test` builder. Coverage is collected with `@vitest/coverage-v8` and reported as `lcov`, `text-summary`, and `html` under `coverage/`.

### End-to-end tests (Playwright)

```bash
npx playwright install                  # once: download the browsers
npm run e2e                             # run all tests in all browsers
npm run e2e -- --project=mobile-safari  # run one project only
npm run e2e -- --ui                     # interactive test runner
```

The projects are `chromium`, `firefox`, `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 15). Playwright starts the dev server itself, or reuses one that is already running on port 4200. `e2e/offline.spec.ts` runs against the real build, because the dev server has no service worker.

`e2e/accessibility.spec.ts` checks the game and every dialog with axe in light and dark mode.

## Linting & Formatting

```bash
npm run lint           # run all checks below (errors only)
npm run typecheck      # type check including the e2e tests
npm run eslint         # eslint on JS/TS/HTML files
npm run stylelint      # stylelint on SCSS files
npm run html-validate  # html-validate on HTML files
npm run fmt            # auto-fix eslint and stylelint issues
```

ESLint runs with plugins for Angular, TypeScript, and Vitest. Stylelint extends `stylelint-config-recommended-scss`. CI runs `npm run lint`.

## Releasing

Releases are fully automated via **semantic-release** following the [Angular commit message convention](https://github.com/angular/angular/blob/master/CONTRIBUTING.md#commit). The version bump, the changelog, the git tag and the [GitHub release](https://github.com/marcel-tov/angular-sudoku/releases) are all derived from the commit messages. This runs in CI on every push to `main` (job `release`).

Commit types that trigger a release:

| Type | Release |
|------|---------|
| `fix:` | Patch (e.g. `1.0.0` → `1.0.1`) |
| `feat:` | Minor (e.g. `1.0.0` → `1.1.0`) |
| `BREAKING CHANGE` in footer | Major (e.g. `1.0.0` → `2.0.0`) |

## Deployment

Every push to `main` is deployed to GitHub Pages after all checks have passed and the release has been created (job `deploy` in `.github/workflows/post-commit.yml`). If only this job fails, it can be re-run on its own.

The app can be installed and works offline. The service worker (`ngsw-config.json`) stores all files on the first visit. After a deployment it still starts the old version once and loads the new one in the background for the next start.

The app is a single page without a router. Share links contain the puzzle behind the `#`: 81 characters, row by row, with `.` or `0` for empty cells. The share button opens the share menu on phones and copies the link on computers.

## Difficulty

The generator solves every puzzle like a person would (`src/app/core/sudoku/grader.ts`) and grades it by the hardest technique it needs, not by the number of given digits:

| Level | Required technique | Given digits |
|-------|--------------------|--------------|
| Very easy | Singles: a cell with one possible digit or a digit with one possible cell | 46–51 |
| Easy | Singles | 36–45 |
| Medium | Singles | 28–35 |
| Hard | At least one pair or locked candidates | up to 30 |
| Expert | At least one triple, XY-Wing or linked pairs (X-Wing, Skyscraper, …) | up to 28 |

All puzzles have exactly one solution and never require guessing.

## Contributing

This project follows [Angular's commit message guidelines](https://github.com/angular/angular/blob/master/CONTRIBUTING.md#commit). Please use conventional commit messages (e.g. `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`) so that semantic-release can correctly determine version bumps and generate the changelog.

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── sudoku/   # rules, solver, grader and generator (plain TypeScript)
│   │   ├── game/     # GameStore: state of the running game
│   │   └── …         # components and dialogs
│   └── pages/home/   # the game page
├── assets/
├── styles/
└── testing/          # helpers for component tests
```
