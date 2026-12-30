import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';
import {NEARLY_SOLVED_PUZZLE, PUZZLE, SudokuPage} from './sudoku-page';

interface IScene {
    name: string;
    open: (sudoku: SudokuPage) => Promise<void>;
    /** Rules that are violated today. Fix the violation, then remove it here: the test fails for stale entries, too. */
    knownViolations: Array<string>;
}

const SCENES: Array<IScene> = [
    {
        name: 'game',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.selectCell(2);
            await sudoku.enterValue(4);
            await sudoku.enableHelp();
        },
        knownViolations: ['label-content-name-mismatch', 'landmark-one-main', 'meta-viewport', 'page-has-heading-one', 'region'],
    },
    {
        name: 'new game dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.button('Start a new game').click();
            await expect(sudoku.dialog).toBeVisible();
        },
        knownViolations: ['meta-viewport'],
    },
    {
        name: 'share dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.button('Share sudoku by url').click();
            await expect(sudoku.dialog).toBeVisible();
        },
        knownViolations: ['meta-viewport'],
    },
    {
        name: 'finish dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(NEARLY_SOLVED_PUZZLE);
            await sudoku.selectCell(80);
            await sudoku.enterValue(9);
            await expect(sudoku.dialog).toBeVisible();
        },
        knownViolations: ['meta-viewport'],
    },
    {
        name: '404 page',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.page.goto('/foo/bar');
            await expect(sudoku.cells).toHaveCount(81);
        },
        knownViolations: ['color-contrast', 'landmark-one-main', 'meta-viewport', 'page-has-heading-one', 'region'],
    },
];

async function violatedRules(page: Page): Promise<Array<string>> {
    const {violations}: Awaited<ReturnType<AxeBuilder['analyze']>> = await new AxeBuilder({page}).analyze();

    return violations.map(({id}: {id: string}) => id).sort();
}

for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`accessibility in ${colorScheme} mode`, () => {
        test.use({colorScheme});

        for (const {name, open, knownViolations} of SCENES) {
            test(name, async ({page}) => {
                await open(new SudokuPage(page));
                expect(await violatedRules(page)).toEqual(knownViolations);
            });
        }
    });
}
