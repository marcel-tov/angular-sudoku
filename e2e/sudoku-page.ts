import {type Locator, type Page} from '@playwright/test';

// Cell 2 is empty, its correct value is 4.
export const PUZZLE: string =
    '530070000' +
    '600195000' +
    '098000060' +
    '800060003' +
    '400803001' +
    '700020006' +
    '060000280' +
    '000419005' +
    '000080079';

// Solved except for the last cell (index 80), its correct value is 9.
export const NEARLY_SOLVED_PUZZLE: string =
    '534678912' +
    '672195348' +
    '198342567' +
    '859761423' +
    '426853791' +
    '713924856' +
    '961537284' +
    '287419635' +
    '345286170';

export const EMPTY_PUZZLE: string = '.'.repeat(81);

/** Locators and actions of the game page. Cells are addressed by their row-major index (0–80). */
export class SudokuPage {
    public readonly cells: Locator;
    public readonly dialog: Locator;

    constructor(public readonly page: Page) {
        this.cells = page.locator('.cell');
        this.dialog = page.getByRole('dialog');
    }

    public async open(puzzle: string = ''): Promise<void> {
        await this.page.goto(puzzle ? `/#${puzzle}` : '/');
    }

    /**
     * Records the shared links instead of opening the share menu of the device. Has to be called
     * before the page is opened.
     */
    public async recordSharedLinks({hasShareMenu}: {hasShareMenu: boolean}): Promise<void> {
        await this.page.addInitScript((hasMenu: boolean) => {
            const links: Array<string> = [];
            const share = ({url}: ShareData): Promise<void> => {
                links.push(`menu: ${url}`);

                return Promise.resolve();
            };
            Object.assign(window, {sharedLinks: links});
            Object.defineProperty(navigator, 'share', {value: hasMenu ? share : undefined});
            window.addEventListener('copy', ({target}) => {
                links.push(`copied: ${(target as HTMLTextAreaElement).value}`);
            });
        }, hasShareMenu);
    }

    public sharedLinks(): Promise<Array<string>> {
        return this.page.evaluate(() => (window as unknown as {sharedLinks: Array<string>}).sharedLinks);
    }

    public cellValue(index: number): Locator {
        return this.cells.nth(index).locator('.cell__value');
    }

    public cellNote(index: number, value: number): Locator {
        return this.cells.nth(index).locator('.cell__note').nth(value - 1);
    }

    public async selectCell(index: number): Promise<void> {
        await this.cells.nth(index).click();
    }

    public async enterValue(value: number): Promise<void> {
        await this.page.getByRole('button', {name: new RegExp(`^${value}\\W+\\d\\s+left$`)}).click();
    }

    public async toggleNotes(): Promise<void> {
        await this.button('Notes').click();
    }

    public async enableHelp(): Promise<void> {
        await this.page.getByRole('switch', {name: 'Help'}).click();
    }

    public button(name: string): Locator {
        return this.page.getByRole('button', {name, exact: true});
    }
}
