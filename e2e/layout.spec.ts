import {expect, test} from '@playwright/test';
import {PUZZLE, SudokuPage} from './sudoku-page';

const SCREENS = [
    {name: 'small phone', width: 320, height: 568},
    {name: 'narrow phone', width: 360, height: 640},
    {name: 'phone', width: 390, height: 844},
    {name: 'small phone in landscape', width: 568, height: 320},
    {name: 'phone in landscape', width: 844, height: 390},
    {name: 'tablet', width: 768, height: 1024},
    {name: 'desktop', width: 1280, height: 800},
];

for (const {name, width, height} of SCREENS) {
    test(`grid and number pad fit on a ${name} (${width}×${height})`, async ({page}) => {
        await page.setViewportSize({width, height});
        const sudoku = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await expect(sudoku.cells).toHaveCount(81);

        const scrollWidth = await page.locator('html').evaluate(html => html.scrollWidth);
        expect(scrollWidth).toBeLessThanOrEqual(width);
        await expect(page.locator('.grid')).toBeInViewport({ratio: 1});

        const keys = page.locator('number-pad button');
        await expect(keys).toHaveCount(10);
        for (const key of await keys.all()) {
            await expect(key).toBeInViewport({ratio: 1});
            const box = await key.boundingBox();
            expect(box?.height).toBeGreaterThanOrEqual(44);
            expect(box?.width).toBeGreaterThanOrEqual(38);
        }
    });
}

for (const {name, width, height} of SCREENS) {
    test(`all difficulties are visible on a ${name} (${width}×${height})`, async ({page}) => {
        await page.setViewportSize({width, height});
        const sudoku = new SudokuPage(page);
        await sudoku.open(PUZZLE);
        await sudoku.button('New game').click();
        for (const level of ['Very easy', 'Easy', 'Medium', 'Hard', 'Expert']) {
            await expect(sudoku.dialog.getByRole('button', {name: new RegExp(`^${level}`)})).toBeInViewport({ratio: 1});
        }
    });
}

test('loads nothing from other servers', async ({page, baseURL}) => {
    const external: Array<string> = [];
    page.on('request', request => {
        const {origin, protocol} = new URL(request.url());
        if (protocol.startsWith('http') && origin !== baseURL) {
            external.push(request.url());
        }
    });
    const sudoku = new SudokuPage(page);
    await sudoku.open(PUZZLE);
    await sudoku.button('Share puzzle').click();
    await expect(sudoku.dialog).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
});
