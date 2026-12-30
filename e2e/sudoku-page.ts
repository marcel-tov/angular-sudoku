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
        this.cells = page.locator('.grid__value-wrapper');
        this.dialog = page.getByRole('dialog');
    }

    public async open(puzzle: string = ''): Promise<void> {
        await this.page.goto(`/${puzzle}`);
    }

    /** The element that carries the state classes (selected, peer, error, …). */
    public cellState(index: number): Locator {
        return this.cells.nth(index).locator('.grid-value');
    }

    public cellValue(index: number): Locator {
        return this.cells.nth(index).locator('.grid-value__value');
    }

    public cellNominee(index: number, value: number): Locator {
        return this.cells.nth(index).locator('.nominees-grid__value').nth(value - 1);
    }

    public async selectCell(index: number): Promise<void> {
        await this.cells.nth(index).click();
    }

    public async enterValue(value: number): Promise<void> {
        await this.button(`Select nominee value ${value}`).click();
    }

    public async toggleNominees(): Promise<void> {
        await this.button('Toggle field edit nominees').click();
    }

    public async enableHelp(): Promise<void> {
        await this.page.getByRole('switch', {name: 'Enable help'}).click();
    }

    public button(name: string): Locator {
        return this.page.getByRole('button', {name, exact: true});
    }
}
