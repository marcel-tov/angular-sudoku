import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {type MockInstance} from 'vitest';
import {clickButton, query, render, setInputs} from '../../../testing/component';
import {getEmptyGrid, getEmptyRow} from '../grid-helper/empty-row';
import {SudokuGrid} from '../grid-helper/types';
import {GridComponent, IOnFinishGridEvent} from './grid.component';

describe('GridComponent', () => {
    const grid: SudokuGrid = getEmptyGrid();
    // Only [8][8] is missing, the correct value is 9
    const almostSolvedGrid: SudokuGrid = [
        [5, 3, 4, 6, 7, 8, 9, 1, 2],
        [6, 7, 2, 1, 9, 5, 3, 4, 8],
        [1, 9, 8, 3, 4, 2, 5, 6, 7],
        [8, 5, 9, 7, 6, 1, 4, 2, 3],
        [4, 2, 6, 8, 5, 3, 7, 9, 1],
        [7, 1, 3, 9, 2, 4, 8, 5, 6],
        [9, 6, 1, 5, 3, 7, 2, 8, 4],
        [2, 8, 7, 4, 1, 9, 6, 3, 5],
        [3, 4, 5, 2, 8, 6, 1, 7, null],
    ];
    let fixture: ComponentFixture<GridComponent>;
    let component: GridComponent;
    const create = (inputs: Record<string, unknown> = {}): void => {
        fixture = render(GridComponent, {originalGrid: grid, ...inputs});
        component = fixture.componentInstance;
    };

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('Does show grid container', () => {
        create();
        expect(query(fixture, 'div.grid')).not.toBeNull();
    });

    it('Does show top navigation', () => {
        create({showTopNavigation: false, showFooterNavigation: false});
        expect(query(fixture, 'grid-top-navigation')).toBeNull();

        setInputs(fixture, {showTopNavigation: true, showFooterNavigation: false});
        expect(query(fixture, 'grid-top-navigation')).not.toBeNull();
    });

    it('Does show footer navigation', () => {
        create({showTopNavigation: false, showFooterNavigation: false});
        expect(query(fixture, 'grid-footer-navigation')).toBeNull();

        setInputs(fixture, {showTopNavigation: false, showFooterNavigation: true});
        expect(query(fixture, 'grid-footer-navigation')).not.toBeNull();
    });

    it('On share button does share grid', () => {
        create();
        const shareSpy: MockInstance = vi.spyOn(component.share, 'emit');
        clickButton(fixture, 'share');
        expect(shareSpy).toHaveBeenCalledWith(component.originalGrid());
    });

    it('On create button does create grid', () => {
        create();
        const createSpy: MockInstance = vi.spyOn(component.create, 'emit');
        clickButton(fixture, 'autorenew');
        expect(createSpy).toHaveBeenCalledWith();
    });

    it('On click lock button changes lock value', () => {
        create();
        expect(component.lockValues()).toBe(true);
        clickButton(fixture, 'lock');
        expect(component.lockValues()).toBe(false);
        clickButton(fixture, 'lock_open');
        expect(component.lockValues()).toBe(true);
    });

    it('On click nominees button changes nominees value', () => {
        create();
        expect(component.showNominees()).toBe(false);
        clickButton(fixture, 'Nominees');
        expect(component.showNominees()).toBe(true);
        clickButton(fixture, 'Nominees');
        expect(component.showNominees()).toBe(false);
    });

    describe('solvedGrid computed', () => {
        it('should return null when isHelpEnabled is false', () => {
            create();
            expect((component as any).solvedGrid()).toBeNull();
        });

        it('should return solved grid when isHelpEnabled is true', () => {
            create();
            // First CD flushes the constructor effect that copies originalGrid → baseGrid
            (component as any).isHelpEnabled.set(true);
            const solved: SudokuGrid | null = (component as any).solvedGrid();
            expect(solved).not.toBeNull();
            // Check that it's a valid grid structure
            expect(solved).toHaveLength(9);
        });
    });

    describe('isValueValid', () => {
        it('should return validity check for a value at row/col', () => {
            create();
            const result: boolean = component.isValueValid(0, 0, 5);
            expect(typeof result).toBe('boolean');
        });
    });

    describe('toogleSelectedValue', () => {
        it('should select a cell when it is not read-only', () => {
            create();
            component.toogleSelectedValue(0, 0);
            expect((component as any).selectedRowIndex()).toBe(0);
            expect((component as any).selectedColIndex()).toBe(0);
        });

        it('should not select a read-only cell', () => {
            create({originalGrid: almostSolvedGrid});
            const previousRow: number | null = (component as any).selectedRowIndex();
            const previousCol: number | null = (component as any).selectedColIndex();
            // Try to select a read-only cell at (0,0) which has value 5
            component.toogleSelectedValue(0, 0);
            expect((component as any).selectedRowIndex()).toBe(previousRow);
            expect((component as any).selectedColIndex()).toBe(previousCol);
        });

        it('should toggle nominees when selecting already selected cell', () => {
            create();
            component.toogleSelectedValue(0, 0);
            expect(component.showNominees()).toBe(false);
            component.toogleSelectedValue(0, 0);
            expect(component.showNominees()).toBe(true);
        });
    });

    describe('isValuePeer', () => {
        it('returns false when no cell is selected', () => {
            create();
            expect(component.isValuePeer(0, 0)).toBe(false);
            expect(component.isValuePeer(4, 4)).toBe(false);
        });

        it('returns false for the selected cell itself', () => {
            create();
            component.toogleSelectedValue(4, 4);
            expect(component.isValuePeer(4, 4)).toBe(false);
        });

        it('returns true for cells in the same row as the selected cell', () => {
            create();
            component.toogleSelectedValue(4, 4);
            // Different column, same row -> peer
            expect(component.isValuePeer(4, 0)).toBe(true);
            expect(component.isValuePeer(4, 8)).toBe(true);
        });

        it('returns true for cells in the same column as the selected cell', () => {
            create();
            component.toogleSelectedValue(4, 4);
            // Different row, same column -> peer
            expect(component.isValuePeer(0, 4)).toBe(true);
            expect(component.isValuePeer(8, 4)).toBe(true);
        });

        it('returns true for cells in the same 3x3 block as the selected cell', () => {
            create();
            // Select center cell (4,4) — its block is rows 3-5, cols 3-5.
            component.toogleSelectedValue(4, 4);
            // Different row and column, same block -> peer
            expect(component.isValuePeer(3, 3)).toBe(true);
            expect(component.isValuePeer(3, 5)).toBe(true);
            expect(component.isValuePeer(5, 3)).toBe(true);
            expect(component.isValuePeer(5, 5)).toBe(true);
        });

        it('returns false for cells unrelated to the selected cell', () => {
            create();
            component.toogleSelectedValue(4, 4);
            // Different row, column, and block
            expect(component.isValuePeer(0, 0)).toBe(false);
            expect(component.isValuePeer(0, 8)).toBe(false);
            expect(component.isValuePeer(8, 0)).toBe(false);
            expect(component.isValuePeer(8, 8)).toBe(false);
        });

        it('covers the 3x3 block-boundary branch exhaustively', () => {
            create();
            // Selecting a corner cell exercises the boxRow/boxCol math
            // (non-zero offsets → selRow - selRow % 3 lands on a group boundary).
            component.toogleSelectedValue(8, 8);

            // A cell just outside the bottom-right block on both axes is not a peer.
            expect(component.isValuePeer(5, 5)).toBe(false);
            // A cell in the block (different row/col) is a peer.
            expect(component.isValuePeer(6, 6)).toBe(true);
            expect(component.isValuePeer(7, 7)).toBe(true);
        });
    });

    describe('deleteSelectedValue', () => {
        it('should delete value when cell is selected in normal mode', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            expect((component as any).grid()[0][0]).toBe(5);
            component.deleteSelectedValue();
            expect((component as any).grid()[0][0]).toBeNull();
        });

        it('should delete nominee when cell is selected in nominee mode', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.showNominees.set(true);
            component.onSelectValue(5);
            component.deleteSelectedValue();
            const nominees: Array<number | null> = (component as any).gridNomineeValues()[0][0];
            expect(nominees[4]).toBeNull();
        });

        it('should do nothing when no cell is selected', () => {
            create();
            const gridBefore: SudokuGrid = (component as any).grid();
            component.deleteSelectedValue();
            const gridAfter: SudokuGrid = (component as any).grid();
            expect(gridBefore).toEqual(gridAfter);
        });
    });

    describe('isValueErroneous', () => {
        it('should return false when isHelpEnabled is false', () => {
            create();
            const result: boolean = component.isValueErroneous(0, 0, 5);
            expect(result).toBe(false);
        });

        it('should check if value is erroneous when isHelpEnabled is true', () => {
            create();
            (component as any).isHelpEnabled.set(true);
            fixture.detectChanges();
            const result: boolean = component.isValueErroneous(0, 0, 5);
            expect(typeof result).toBe('boolean');
        });
    });

    describe('onSelectValue', () => {
        it('should not do anything when no cell is selected', () => {
            create();
            component.onSelectValue(5);
            expect((component as any).grid()[0][0]).toBeNull();
        });

        it('should select value in normal mode', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            expect((component as any).grid()[0][0]).toBe(5);
        });

        it('should toggle nominee value in nominee mode', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.showNominees.set(true);
            component.onSelectValue(5);
            const nominees: Array<number | null> = (component as any).gridNomineeValues()[0][0];
            expect(nominees[4]).toBe(5);
        });

        it('should emit finish event when grid is completed with valid solution', () => {
            create({originalGrid: almostSolvedGrid});
            const finishSpy: MockInstance = vi.spyOn(component.finish, 'emit');
            component.toogleSelectedValue(8, 8);
            component.onSelectValue(9);
            expect(finishSpy).toHaveBeenCalled();
            const emitCall: IOnFinishGridEvent = finishSpy.mock.calls[0][0];
            expect(emitCall.isGridValid).toBe(true);
        });

        it('should report a full grid with a wrong value as not solved while help is disabled', () => {
            create({originalGrid: almostSolvedGrid});
            const finishSpy: MockInstance = vi.spyOn(component.finish, 'emit');
            component.toogleSelectedValue(8, 8);
            component.onSelectValue(1);
            expect(finishSpy).toHaveBeenCalledWith(expect.objectContaining({isGridValid: false}));
        });

        it('should keep the timer running after a wrong solution and stop it after the correct one', () => {
            create({originalGrid: almostSolvedGrid});
            component.toogleSelectedValue(8, 8);
            component.onSelectValue(1);
            expect((component as any).timerSubscription).not.toBeNull();
            component.onSelectValue(9);
            expect((component as any).timerSubscription).toBeNull();
        });

        it('should update affected nominee values when positive value is selected', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            // Check that nominees in same row are updated
            expect((component as any).gridNomineeValues()[0][1][4]).toBeNull();
        });
    });

    describe('clearAllValues', () => {
        it('should clear all grid values', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            component.clearAllValues();
            const clearedGrid: SudokuGrid = (component as any).grid();
            expect(clearedGrid.every((row: Array<number | null>) => row.every((cell: number | null) => cell === null))).toBe(true);
        });

        it('should clear all nominee values', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.showNominees.set(true);
            component.onSelectValue(5);
            component.clearAllValues();
            expect((component as any).gridNomineeValues()[0][0]).toEqual(getEmptyRow());
        });
    });

    describe('onKeydown', () => {
        it('should select value when number key 1-9 is pressed', () => {
            create();
            component.toogleSelectedValue(0, 0);
            (component as any).onKeydown({key: '5'} as KeyboardEvent);
            expect((component as any).grid()[0][0]).toBe(5);
        });

        it('should delete value when Backspace is pressed', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            (component as any).onKeydown({key: 'Backspace'} as KeyboardEvent);
            expect((component as any).grid()[0][0]).toBeNull();
        });

        it('should delete value when Delete is pressed', () => {
            create();
            component.toogleSelectedValue(0, 0);
            component.onSelectValue(5);
            (component as any).onKeydown({key: 'Delete'} as KeyboardEvent);
            expect((component as any).grid()[0][0]).toBeNull();
        });

        it.each(['ctrlKey', 'metaKey', 'altKey'])('should ignore number keys combined with %s', (modifier: string) => {
            create();
            component.toogleSelectedValue(0, 0);
            window.dispatchEvent(new KeyboardEvent('keydown', {key: '5', [modifier]: true}));
            expect((component as any).grid()[0][0]).toBeNull();
        });

        it('should ignore keys while a dialog is open', () => {
            create();
            component.toogleSelectedValue(0, 0);
            const openDialogs: MockInstance = vi.spyOn(TestBed.inject(MatDialog), 'openDialogs', 'get')
                .mockReturnValue([{} as MatDialogRef<unknown>]);
            window.dispatchEvent(new KeyboardEvent('keydown', {key: '5'}));
            expect((component as any).grid()[0][0]).toBeNull();
            openDialogs.mockReturnValue([]);
            window.dispatchEvent(new KeyboardEvent('keydown', {key: '5'}));
            expect((component as any).grid()[0][0]).toBe(5);
        });

        it('should ignore keys outside 1-9', () => {
            create();
            component.toogleSelectedValue(0, 0);
            (component as any).onKeydown({key: 'a'} as KeyboardEvent);
            expect((component as any).grid()[0][0]).toBeNull();
        });
    });

    describe('timer', () => {
        it('should start timer on grid initialization', () => {
            create();
            // Check that timerSubscription was created and is not null
            expect((component as any).timerSubscription).not.toBeNull();
        });

        it('should reset time to 0 when grid is reinitialized with different grid', () => {
            create();
            (component as any).time.set(100);
            // Reinitialize with a different grid
            const newGrid: SudokuGrid = getEmptyGrid();
            newGrid[8][2] = 1;
            setInputs(fixture, {originalGrid: newGrid});
            expect((component as any).time()).toBe(0);
        });

        it('should call time.update in timer callback (line 245)', async () => {
            vi.useRealTimers();
            create();
            const initialTime: number = (component as any).time();

            await new Promise<void>((resolve: () => void) => {
                setTimeout(() => {
                    const finalTime: number = (component as any).time();
                    expect(finalTime).toBeGreaterThan(initialTime);
                    vi.useFakeTimers();
                    resolve();
                }, 1100);
            });
        });
    });
});
