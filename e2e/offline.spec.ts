import {expect, test} from '@playwright/test';
import {PUZZLE, SudokuPage} from './sudoku-page';

// The real build under the same path as on GitHub Pages, because the dev server has no service worker
const APP_URL = 'http://localhost:4201/angular-sudoku/';

test('can be played offline after the first visit', async ({page, context}) => {
    const sudoku = new SudokuPage(page);
    await page.goto(APP_URL);
    // The service worker takes over the page as soon as it has stored all files
    await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

    await context.setOffline(true);
    await page.goto(`${APP_URL}#${PUZZLE}`);
    await page.reload();
    await expect(sudoku.cellValue(0)).toHaveText('5');
    await sudoku.selectCell(2);
    await sudoku.enterValue(4);
    await expect(sudoku.cellValue(2)).toHaveText('4');
});

test('can be installed', async ({page, request}) => {
    await page.goto(APP_URL);
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    const manifestUrl = new URL(href ?? '', page.url());
    const manifest = await (await request.get(manifestUrl.href)).json() as Record<string, unknown>;
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('./');

    const touchIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
    for (const src of [touchIcon ?? '', ...(manifest.icons as Array<{src: string}>).map(icon => icon.src)]) {
        const response = await request.get(new URL(src, manifestUrl).href);
        expect(response.headers()['content-type']).toBe('image/png');
    }
});
