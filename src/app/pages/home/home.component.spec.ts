import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {of} from 'rxjs';
import {type Mock} from 'vitest';
import {clickButton, find, query, render, textOf} from '../../../testing/component';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent} from '../../core/finish-dialog/finish-dialog.component';
import {ShareService} from '../../core/share/share.service';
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
    let openSnackBar: Mock;
    let share: Mock;

    const create = (hash: string = ''): void => {
        history.replaceState(null, '', `/#${hash}`);
        fixture = render(HomeComponent);
    };
    const cellAt = (index: number): HTMLElement =>
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.cell')[index];
    const valueAt = (index: number): string => cellAt(index).querySelector('.cell__value')?.textContent ?? '';
    const countValues = (): number => (fixture.nativeElement as HTMLElement).querySelectorAll('.cell__value').length;
    /** Random puzzles are created asynchronously. */
    const waitForPuzzle = (): Promise<void> => vi.waitFor(() => {
        fixture.detectChanges();
        expect(countValues()).toBeGreaterThan(0);
    });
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
        openSnackBar = vi.fn();
        share = vi.fn();
        localStorage.clear();
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialog, useValue: {open, openDialogs}},
                {provide: MatSnackBar, useValue: {open: openSnackBar}},
                {provide: ShareService, useValue: {share}},
            ],
        });
    });

    describe('puzzle', () => {
        it('starts with the puzzle of the url and follows its changes', () => {
            create(PUZZLE);
            expect(countValues()).toBe(30);
            history.replaceState(null, '', `/#${ALMOST_SOLVED}`);
            window.dispatchEvent(new Event('hashchange'));
            fixture.detectChanges();
            expect(countValues()).toBe(80);
        });

        it('informs about an invalid link and starts a random puzzle', async () => {
            create('123');
            expect(openSnackBar).toHaveBeenCalledWith('This link does not contain a valid sudoku', undefined, {duration: 5000});
            expect(location.hash).toBe('');
            await waitForPuzzle();
            expect(countValues()).toBeGreaterThanOrEqual(28);
        });

        it('starts with a random puzzle without a link', async () => {
            create();
            await waitForPuzzle();
            expect(countValues()).toBeGreaterThanOrEqual(28);
            expect(countValues()).toBeLessThanOrEqual(35);
        });
    });

    describe('entering values', () => {
        beforeEach(() => {
            create(PUZZLE);
            selectCell(2);
        });

        it('uses the number pad and the delete button', () => {
            clickButton(fixture, '4, 7 left');
            expect(valueAt(2)).toBe('4');
            clickButton(fixture, 'Delete');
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

    describe('keyboard', () => {
        beforeEach(() => {
            create(PUZZLE);
            document.body.append(fixture.nativeElement as HTMLElement);
        });

        it('moves selection and focus with the arrow keys', () => {
            selectCell(2);
            press('ArrowDown');
            press('ArrowRight');
            expect(cellAt(12).getAttribute('aria-pressed')).toBe('true');
            expect(document.activeElement).toBe(cellAt(12));
        });

        it.each(['ctrlKey', 'metaKey'])('undoes with %s and z', modifier => {
            selectCell(2);
            press('4');
            press('z', {[modifier]: true});
            expect(valueAt(2)).toBe('');
        });
    });

    it('toggles notes and help', () => {
        create(PUZZLE);
        selectCell(2);
        clickButton(fixture, 'Notes');
        clickButton(fixture, '4, 7 left');
        expect(textOf(fixture, '.cell--selected .cell__notes')).toBe('4');
        find(fixture, 'button[role="switch"]').click();
        fixture.detectChanges();
        clickButton(fixture, 'Notes');
        clickButton(fixture, '4, 7 left');
        expect(query(fixture, '.cell--success')).not.toBeNull();
        clickButton(fixture, 'Undo');
        expect(query(fixture, '.cell--success')).toBeNull();
    });

    it('lets the player enter a puzzle', () => {
        create(PUZZLE);
        clickButton(fixture, 'Edit puzzle');
        clickButton(fixture, 'Clear all');
        expect(countValues()).toBe(0);
        selectCell(0);
        press('7');
        clickButton(fixture, 'Play this puzzle');
        expect(cellAt(0).classList).toContain('cell--readonly');
        expect(location.hash).toBe('');
    });

    it('continues the saved game', () => {
        create(PUZZLE);
        selectCell(2);
        press('4');
        fixture.destroy();
        create(PUZZLE);
        expect(valueAt(2)).toBe('4');
        fixture.destroy();
        create();
        expect(valueAt(2)).toBe('4');
        fixture.destroy();
        create(ALMOST_SOLVED);
        expect(countValues()).toBe(80);
    });

    it.each([
        {digit: '9', isSolved: true},
        {digit: '1', isSolved: false},
    ])('opens the finish dialog (solved: $isSolved)', ({digit, isSolved}) => {
        create(ALMOST_SOLVED);
        selectCell(80);
        expect(open).not.toHaveBeenCalled();
        press(digit);
        expect(open).toHaveBeenCalledWith(FinishDialogComponent, {data: {isSolved, time: 0}});
    });

    it('does not open the finish dialog again if nothing changes', () => {
        create(ALMOST_SOLVED);
        selectCell(80);
        press('1');
        press('1');
        selectCell(0);
        press('1');
        expect(open).toHaveBeenCalledTimes(1);
    });

    it('leads from the finish dialog to a new game', () => {
        create(ALMOST_SOLVED);
        selectCell(80);
        open.mockReturnValueOnce({afterClosed: () => of(true)});
        press('9');
        expect(open).toHaveBeenLastCalledWith(CreationDialogComponent);
    });

    it('shares the puzzle without the entered values', () => {
        create(PUZZLE);
        selectCell(2);
        clickButton(fixture, '4, 7 left');
        clickButton(fixture, 'Share puzzle');
        expect(share).toHaveBeenCalledWith(parseGrid(PUZZLE));
    });

    it('starts a new game with the chosen difficulty', () => {
        create(PUZZLE);
        open.mockReturnValue({afterClosed: () => of(parseGrid(ALMOST_SOLVED))});
        clickButton(fixture, 'New game');
        expect(open).toHaveBeenCalledWith(CreationDialogComponent);
        expect(countValues()).toBe(80);
    });

    it('keeps the game when the creation dialog is cancelled', () => {
        create(PUZZLE);
        clickButton(fixture, 'New game');
        expect(countValues()).toBe(30);
    });
});
