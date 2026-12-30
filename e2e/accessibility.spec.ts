import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';
import {NEARLY_SOLVED_PUZZLE, PUZZLE, SudokuPage} from './sudoku-page';

interface IScene {
    name: string;
    open: (sudoku: SudokuPage) => Promise<void>;
}

const SCENES: Array<IScene> = [
    {
        name: 'game',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.selectCell(2);
            await sudoku.enterValue(4);
            await sudoku.selectCell(3);
            await sudoku.enterValue(8);
            await sudoku.selectCell(5);
            await sudoku.toggleNotes();
            await sudoku.enterValue(4);
            await sudoku.enterValue(8);
            await sudoku.enableHelp();
        },
    },
    {
        name: 'highlighted digits',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.selectCell(2);
            await sudoku.enterValue(4);
            await sudoku.selectCell(36);
        },
    },
    {
        name: 'edit mode',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.button('Edit puzzle').click();
        },
    },
    {
        name: 'new game dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.button('New game').click();
            await expect(sudoku.dialog).toBeVisible();
        },
    },
    {
        name: 'share dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(PUZZLE);
            await sudoku.button('Share puzzle').click();
            await expect(sudoku.dialog).toBeVisible();
        },
    },
    {
        name: 'finish dialog',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.open(NEARLY_SOLVED_PUZZLE);
            await sudoku.selectCell(80);
            await sudoku.enterValue(9);
            await expect(sudoku.dialog).toBeVisible();
        },
    },
    {
        name: '404 page',
        open: async (sudoku: SudokuPage): Promise<void> => {
            await sudoku.page.goto('/foo/bar');
            await expect(sudoku.cells).toHaveCount(81);
        },
    },
];

async function violatedRules(page: Page): Promise<Array<string>> {
    const {violations}: Awaited<ReturnType<AxeBuilder['analyze']>> = await new AxeBuilder({page}).analyze();

    return violations.map(({id}: {id: string}) => id).sort();
}

for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`accessibility in ${colorScheme} mode`, () => {
        test.use({colorScheme});

        for (const {name, open} of SCENES) {
            test(name, async ({page}) => {
                await open(new SudokuPage(page));
                expect(await violatedRules(page)).toEqual([]);
            });
        }
    });
}
