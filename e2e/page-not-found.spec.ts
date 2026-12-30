import {expect, test} from '@playwright/test';
import {SudokuPage} from './sudoku-page';

for (const url of ['/foo/bar', '/not-a-puzzle']) {
    test(`${url} shows the 404 page with a link home`, async ({page}) => {
        const sudoku: SudokuPage = new SudokuPage(page);
        await page.goto(url);
        await expect(page.locator('page-not-found')).toContainText('Let\'s go home and try from there');
        await expect(sudoku.cells).toHaveCount(81);
        await page.getByRole('link', {name: 'home'}).click();
        await expect(page).toHaveURL('/');
        await expect(sudoku.button('Start a new game')).toBeVisible();
    });
}
