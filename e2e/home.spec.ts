import {expect, test} from '@playwright/test';
import {EMPTY_PUZZLE, NEARLY_SOLVED_PUZZLE, PUZZLE, SudokuPage} from './sudoku-page';

const SELECTED: RegExp = /cell--selected/;
const PEER: RegExp = /cell--peer/;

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

    test('informs about an invalid link and starts a random game', async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await sudoku.open('123');
        await expect(page.getByText('This link does not contain a valid sudoku')).toBeVisible();
        await expect(page).toHaveURL('/');
        await expect(page.locator('.cell__value').first()).toBeVisible();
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
        await expect(sudoku.cells.nth(2)).toHaveClass(SELECTED);
    });

    test('does not change a prefilled cell', async ({page}) => {
        await sudoku.selectCell(0);
        await expect(sudoku.cells.nth(0)).toHaveClass(SELECTED);
        await page.keyboard.press('4');
        await page.keyboard.press('Backspace');
        await expect(sudoku.cellValue(0)).toHaveText('5');
    });

    test('enters a value with the number pad and deletes it', async () => {
        await sudoku.selectCell(2);
        await sudoku.enterValue(4);
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await sudoku.button('Delete').click();
        await expect(sudoku.cellValue(2)).toHaveCount(0);
    });

    test('enters a value with the keyboard and deletes it', async ({page}) => {
        await sudoku.selectCell(2);
        await page.keyboard.press('4');
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await page.keyboard.press('Backspace');
        await expect(sudoku.cellValue(2)).toHaveCount(0);
    });

    test('toggles notes when the selected cell is clicked again', async () => {
        await sudoku.selectCell(2);
        await sudoku.selectCell(2);
        await expect(sudoku.cells.nth(2)).toHaveClass(/cell--notes-mode/);
    });

    test('highlights the same digits', async () => {
        await sudoku.selectCell(0);
        await expect(sudoku.page.locator('.cell--same-value')).toHaveText(['5', '5']);
    });

    test('moves with the arrow keys', async ({page}) => {
        await sudoku.selectCell(2);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowDown');
        await expect(sudoku.cells.nth(12)).toHaveClass(SELECTED);
        await expect(sudoku.cells.nth(12)).toBeFocused();
    });

    test('undoes with the button and the keyboard', async ({page}) => {
        await sudoku.selectCell(2);
        await sudoku.enterValue(4);
        await sudoku.enterValue(5);
        await sudoku.button('Undo').click();
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await page.keyboard.press('ControlOrMeta+z');
        await expect(sudoku.cellValue(2)).toHaveCount(0);
        await expect(sudoku.button('Undo')).toBeDisabled();
    });
});

test.describe('saved game', () => {
    test('continues after a reload and on the home page', async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await sudoku.selectCell(2);
        await sudoku.enterValue(4);
        await page.reload();
        await expect(sudoku.cellValue(2)).toHaveText('4');
        await sudoku.open();
        await expect(sudoku.cellValue(2)).toHaveText('4');
    });

    test('a new game replaces the puzzle of a share link', async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await sudoku.open(NEARLY_SOLVED_PUZZLE);
        await sudoku.button('New game').click();
        await sudoku.dialog.getByRole('button', {name: /^Hard/}).click();
        await expect(page).toHaveURL('/');
        const puzzle: Array<string> = await sudoku.cells.allInnerTexts();
        await page.reload();
        await expect(sudoku.cells).toHaveText(puzzle);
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
        const classes: Array<string> = await sudoku.page.locator('.cell')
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
            await expect(sudoku.cells.nth(index)).toHaveClass(SELECTED);
            expect(await highlightedCells()).toEqual(peersOf(index));
        }
    });
});

test.describe('notes', () => {
    let sudoku: SudokuPage;

    test.beforeEach(async ({page}) => {
        sudoku = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await sudoku.selectCell(2);
        await sudoku.toggleNotes();
    });

    test('adds and removes notes', async () => {
        await sudoku.enterValue(3);
        await sudoku.enterValue(4);
        await expect(sudoku.cellNote(2, 3)).toHaveText('3');
        await expect(sudoku.cellNote(2, 4)).toHaveText('4');
        await sudoku.enterValue(3);
        await expect(sudoku.cellNote(2, 3)).toHaveText('');
    });

    test('removes a note from the row when the value is entered there', async () => {
        await sudoku.enterValue(5);
        await expect(sudoku.cellNote(2, 5)).toHaveText('5');
        await sudoku.selectCell(3);
        await sudoku.toggleNotes();
        await sudoku.enterValue(5);
        await expect(sudoku.cellValue(3)).toHaveText('5');
        await expect(sudoku.cellNote(2, 5)).toHaveText('');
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
            await expect(sudoku.cells.nth(2)).toHaveClass(new RegExp(`cell--${state}`));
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

    test('leads to a new game after the correct solution', async ({page}) => {
        await sudoku.enterValue(9);
        await sudoku.dialog.getByRole('button', {name: 'New game'}).click();
        await expect(sudoku.dialog).toContainText('Level of difficulty');
        await sudoku.dialog.getByRole('button', {name: /^Medium/}).click();
        await expect(sudoku.dialog).toHaveCount(0);
        await expect(page).toHaveURL('/');
        await expect(sudoku.button('Undo')).toBeDisabled();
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
        await sudoku.button('New game').click();
        await expect(sudoku.dialog).toContainText('Level of difficulty');
        await sudoku.dialog.getByRole('button', {name: /^Easy/}).click();
        await expect(sudoku.dialog).toHaveCount(0);
        await expect(sudoku.page.locator('.cell__value').first()).toBeVisible();
    });
});

test.describe('sharing', () => {
    test('copies a link that opens the same puzzle', async ({page}) => {
        const sudoku = new SudokuPage(page);
        await sudoku.recordSharedLinks({hasShareMenu: false});
        await sudoku.open(PUZZLE);
        await sudoku.button('Share puzzle').click();
        await expect(page.getByText('Link to this puzzle copied')).toBeVisible();

        const [link] = await sudoku.sharedLinks();
        await sudoku.open(EMPTY_PUZZLE);
        await expect(page.locator('.cell__value')).toHaveCount(0);
        await page.goto(link.replace('copied: ', ''));
        await expect(sudoku.cellValue(0)).toHaveText('5');
        await expect(sudoku.cellValue(80)).toHaveText('9');
        await expect(page.locator('.cell__value')).toHaveCount(30);
    });

    test('opens the share menu on phones', async ({page, isMobile, baseURL}) => {
        test.skip(!isMobile, 'Computers copy the link');
        const sudoku = new SudokuPage(page);
        await sudoku.recordSharedLinks({hasShareMenu: true});
        await sudoku.open(PUZZLE);
        await sudoku.button('Share puzzle').click();
        await expect.poll(() => sudoku.sharedLinks()).toEqual([`menu: ${baseURL}/#${PUZZLE.replaceAll('0', '.')}`]);
    });

    test('shares a puzzle the player has entered', async ({page, baseURL}) => {
        const sudoku = new SudokuPage(page);
        await sudoku.recordSharedLinks({hasShareMenu: false});
        await sudoku.open(PUZZLE);
        await sudoku.button('Edit puzzle').click();
        await sudoku.button('Clear all').click();
        await expect(page.locator('.cell__value')).toHaveCount(0);
        await sudoku.selectCell(0);
        await sudoku.enterValue(7);
        await sudoku.button('Play this puzzle').click();
        await sudoku.button('Share puzzle').click();
        await expect.poll(() => sudoku.sharedLinks()).toEqual([`copied: ${baseURL}/#7${'.'.repeat(80)}`]);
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
