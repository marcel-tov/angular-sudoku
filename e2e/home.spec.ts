import {expect, test} from '@playwright/test';
import {EMPTY_PUZZLE, NEARLY_SOLVED_PUZZLE, PUZZLE, SudokuPage} from './sudoku-page';

const SELECTED: RegExp = /grid-value--selected/;
const PEER: RegExp = /grid-value--peer/;

test.describe('grid', () => {
    test('renders 81 cells', async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await sudoku.open();
        await expect(sudoku.cells).toHaveCount(81);
    });

    test('loads a puzzle from the url', async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await expect(sudoku.cellValue(0)).toHaveText('5');
        await expect(sudoku.cellValue(1)).toHaveText('3');
        await expect(sudoku.cellValue(2)).toHaveCount(0);
    });
});

test.describe('cell interaction', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(PUZZLE);
    });

    test('selects an empty cell', async () => {
        await sudoku.selectCell(2);
        await expect(sudoku.cellState(2)).toHaveClass(SELECTED);
    });

    test('does not select a prefilled cell', async () => {
        await sudoku.selectCell(0);
        await expect(sudoku.cellState(0)).not.toHaveClass(SELECTED);
    });

    test('enters a value with the number pad and deletes it', async () => {
        await sudoku.selectCell(2);
        await sudoku.enterValue(4);
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await sudoku.button('Delete a selected value').click();
        await expect(sudoku.cellValue(2)).toHaveCount(0);
    });

    test('enters a value with the keyboard and deletes it', async ({page}) => {
        await sudoku.selectCell(2);
        await page.keyboard.press('4');
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await page.keyboard.press('Backspace');
        await expect(sudoku.cellValue(2)).toHaveCount(0);
    });

    test('toggles nominees when the selected cell is clicked again', async () => {
        await sudoku.selectCell(2);
        await sudoku.selectCell(2);
        await expect(sudoku.cellState(2)).toHaveClass(/grid-value--nominees/);
    });

    test('unlocks prefilled cells and clears all values', async () => {
        await sudoku.button('Make locked fields editable').click();
        await sudoku.selectCell(0);
        await expect(sudoku.cellState(0)).toHaveClass(SELECTED);
        await sudoku.button('Clear all values').click();
        await expect(sudoku.page.locator('.grid-value__value')).toHaveCount(0);
    });
});

test.describe('peer highlighting', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(EMPTY_PUZZLE);
    });

    const peersOf = (selected: number): Array<number> => {
        const row: number = Math.floor(selected / 9);
        const col: number = selected % 9;

        return Array.from({length: 81}, (_: unknown, index: number) => index).filter((index: number) => {
            const r: number = Math.floor(index / 9);
            const c: number = index % 9;
            const isSameSquare: boolean = Math.floor(r / 3) === Math.floor(row / 3) && Math.floor(c / 3) === Math.floor(col / 3);

            return index !== selected && (r === row || c === col || isSameSquare);
        });
    };

    const highlightedCells = async (): Promise<Array<number>> => {
        const classes: Array<string> = await sudoku.page.locator('.grid-value')
            .evaluateAll((cells: Array<Element>) => cells.map((cell: Element) => cell.className));

        return classes.flatMap((className: string, index: number) => PEER.test(className) ? [index] : []);
    };

    test('highlights nothing without a selection', async () => {
        await expect(sudoku.cells).toHaveCount(81);
        expect(await highlightedCells()).toEqual([]);
    });

    test('highlights row, column and square and follows the selection', async () => {
        for (const index of [40, 0, 80]) {
            await sudoku.selectCell(index);
            await expect(sudoku.cellState(index)).toHaveClass(SELECTED);
            expect(await highlightedCells()).toEqual(peersOf(index));
        }
    });
});

test.describe('nominees', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await sudoku.selectCell(2);
        await sudoku.toggleNominees();
    });

    test('adds and removes nominees', async () => {
        await sudoku.enterValue(3);
        await sudoku.enterValue(4);
        await expect(sudoku.cellNominee(2, 3)).toHaveText('3');
        await expect(sudoku.cellNominee(2, 4)).toHaveText('4');
        await sudoku.enterValue(3);
        await expect(sudoku.cellNominee(2, 3)).toHaveText('');
    });

    test('removes a nominee from the row when the value is entered there', async () => {
        await sudoku.enterValue(5);
        await expect(sudoku.cellNominee(2, 5)).toHaveText('5');
        await sudoku.selectCell(3);
        await sudoku.toggleNominees();
        await sudoku.enterValue(5);
        await expect(sudoku.cellValue(3)).toHaveText('5');
        await expect(sudoku.cellNominee(2, 5)).toHaveText('');
    });
});

test.describe('help', () => {
    for (const {value, state} of [{value: 9, state: 'error'}, {value: 4, state: 'success'}]) {
        test(`marks ${value} as ${state}`, async ({page}) => {
            const sudoku: SudokuPage = new SudokuPage(page);
            await sudoku.open(PUZZLE);
            await sudoku.selectCell(2);
            await sudoku.enterValue(value);
            await sudoku.enableHelp();
            await expect(sudoku.cellState(2)).toHaveClass(new RegExp(`grid-value--${state}`));
        });
    }
});

test.describe('finishing the puzzle', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(NEARLY_SOLVED_PUZZLE);
        await sudoku.selectCell(80);
    });

    test('reports a correct solution', async () => {
        await sudoku.enterValue(9);
        await expect(sudoku.dialog).toContainText('Skrrr skrrr');
    });

    test('reports a wrong solution and lets the player correct it', async ({page}) => {
        await sudoku.enterValue(1);
        await expect(sudoku.dialog).toContainText('Dang');
        // Keys must not change the grid behind the dialog
        await page.keyboard.press('9');
        await expect(sudoku.cellValue(80)).toHaveText('1');
        await sudoku.button('OK').click();
        await expect(sudoku.dialog).toHaveCount(0);
        await sudoku.enterValue(9);
        await expect(sudoku.dialog).toContainText('Skrrr skrrr');
    });
});

test.describe('dialogs', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(EMPTY_PUZZLE);
    });

    test('starts a new game with the chosen difficulty', async () => {
        await sudoku.button('Start a new game').click();
        await expect(sudoku.dialog).toContainText('Level of difficulty');
        await sudoku.dialog.getByRole('button', {name: 'Easy', exact: true}).click();
        await expect(sudoku.dialog).toHaveCount(0);
        await expect(sudoku.page.locator('.grid-value__value').first()).toBeVisible();
    });

    test('shares a link that opens the same puzzle', async ({page}) => {
        await sudoku.open(PUZZLE);
        await sudoku.button('Share sudoku by url').click();
        const link: string = await sudoku.dialog.getByRole('textbox').inputValue();
        await sudoku.dialog.getByRole('button', {name: 'close'}).click();
        await page.goto(link);
        await expect(sudoku.cellValue(0)).toHaveText('5');
        await expect(sudoku.cellValue(80)).toHaveText('9');
        await expect(page.locator('.grid-value__value')).toHaveCount(30);
    });

    test('shares a puzzle the player has entered', async () => {
        await sudoku.button('Make locked fields editable').click();
        await sudoku.selectCell(0);
        await sudoku.enterValue(7);
        await sudoku.button('Make locked fields editable').click();
        await sudoku.button('Share sudoku by url').click();
        await expect(sudoku.dialog.getByRole('textbox')).toHaveValue(new RegExp(`/7${'\\.'.repeat(80)}$`));
    });

    test('confirms that the link was copied', async ({page}) => {
        await sudoku.button('Share sudoku by url').click();
        await sudoku.button('Copy link').click();
        await expect(page.getByText('Link copied to clipboard')).toBeVisible();
    });
});

test('toggles the theme and remembers it', async ({page}) => {
    const sudoku: SudokuPage = new SudokuPage(page);
    await sudoku.open();
    await sudoku.button('Switch to dark mode').click();
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
    await page.reload();
    await expect(sudoku.button('Switch to light mode')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/dark-theme/);
});
