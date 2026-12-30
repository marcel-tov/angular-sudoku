import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {of} from 'rxjs';
import {type Mock} from 'vitest';
import {
    clickButton, find, query, render, setInputs, textOf,
} from '../../../testing/component';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent} from '../../core/finish-dialog/finish-dialog.component';
import {ShareDialogComponent} from '../../core/share-dialog/share-dialog.component';
import {parseGrid} from '../../core/sudoku/grid';
import {HomeComponent} from './home.component';

// Cell 2 is empty, its correct value is 4
const PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
// Only cell 80 is empty, its correct value is 9
const ALMOST_SOLVED = '534678912672195348198342567859761423426853791713924856961537284287419635345286170';

describe('HomeComponent', () => {
    let fixture: ComponentFixture<HomeComponent>;
    let open: Mock;
    let openDialogs: Array<unknown>;

    const create = (grid?: string): void => {
        fixture = render(HomeComponent, {grid});
    };
    const cellAt = (index: number): HTMLElement =>
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.grid__value-wrapper')[index];
    const valueAt = (index: number): string => cellAt(index).querySelector('.grid-value__value')?.textContent ?? '';
    const countValues = (): number => (fixture.nativeElement as HTMLElement).querySelectorAll('.grid-value__value').length;
    const press = (key: string, modifiers: KeyboardEventInit = {}): void => {
        window.dispatchEvent(new KeyboardEvent('keydown', {key, ...modifiers}));
        fixture.detectChanges();
    };
    const selectCell = (index: number): void => {
        cellAt(index).click();
        fixture.detectChanges();
    };

    beforeEach(() => {
        open = vi.fn().mockReturnValue({afterClosed: () => of(undefined)});
        openDialogs = [];
        TestBed.configureTestingModule({providers: [{provide: MatDialog, useValue: {open, openDialogs}}]});
    });

    describe('puzzle', () => {
        it('starts with the puzzle of the url and follows its changes', () => {
            create(PUZZLE);
            expect(countValues()).toBe(30);
            setInputs(fixture, {grid: ALMOST_SOLVED});
            expect(countValues()).toBe(80);
        });

        it('starts with a random puzzle without a url parameter', () => {
            create();
            expect(countValues()).toBeGreaterThanOrEqual(22);
            expect(countValues()).toBeLessThan(81);
        });
    });

    describe('entering values', () => {
        beforeEach(() => {
            create(PUZZLE);
            selectCell(2);
        });

        it('uses the number pad and the delete button', () => {
            clickButton(fixture, '4');
            expect(valueAt(2)).toBe('4');
            clickButton(fixture, 'Delete number');
            expect(valueAt(2)).toBe('');
        });

        it.each(['Backspace', 'Delete'])('uses the number keys and %s', key => {
            press('4');
            expect(valueAt(2)).toBe('4');
            press(key);
            expect(valueAt(2)).toBe('');
        });

        it.each(['0', 'a', ' ', 'Enter', 'F1'])('ignores the key "%s"', key => {
            press(key);
            expect(valueAt(2)).toBe('');
        });

        it.each(['ctrlKey', 'metaKey', 'altKey'])('ignores number keys combined with %s', modifier => {
            press('4', {[modifier]: true});
            expect(valueAt(2)).toBe('');
        });

        it('ignores keys while a dialog is open', () => {
            openDialogs.push({});
            press('4');
            expect(valueAt(2)).toBe('');
        });
    });

    it('toggles notes, help and lock', () => {
        create(PUZZLE);
        selectCell(2);
        clickButton(fixture, 'Nominees');
        clickButton(fixture, '4');
        expect(textOf(fixture, '.grid-value--selected .nominees-grid')).toBe('4');
        find(fixture, 'button[role="switch"]').click();
        fixture.detectChanges();
        clickButton(fixture, 'Nominees');
        clickButton(fixture, '4');
        expect(query(fixture, '.grid-value--success')).not.toBeNull();
        clickButton(fixture, 'lock');
        clickButton(fixture, 'clear_all');
        expect(countValues()).toBe(0);
    });

    it.each([
        {digit: '9', isSolved: true},
        {digit: '1', isSolved: false},
    ])('opens the finish dialog (solved: $isSolved)', ({digit, isSolved}) => {
        create(ALMOST_SOLVED);
        selectCell(80);
        expect(open).not.toHaveBeenCalled();
        clickButton(fixture, digit);
        expect(open).toHaveBeenCalledWith(FinishDialogComponent, {data: {isSolved, time: 0}});
    });

    it('shares the puzzle without the entered values', () => {
        create(PUZZLE);
        selectCell(2);
        clickButton(fixture, '4');
        clickButton(fixture, 'share');
        expect(open).toHaveBeenCalledWith(ShareDialogComponent, {data: {grid: parseGrid(PUZZLE)}});
    });

    it('starts a new game with the chosen difficulty', () => {
        create(PUZZLE);
        open.mockReturnValue({afterClosed: () => of('VeryEasy')});
        clickButton(fixture, 'autorenew');
        expect(open).toHaveBeenCalledWith(CreationDialogComponent);
        expect(countValues()).toBeGreaterThanOrEqual(46);
    });

    it('keeps the game when the creation dialog is cancelled', () => {
        create(PUZZLE);
        clickButton(fixture, 'autorenew');
        expect(countValues()).toBe(30);
    });
});
