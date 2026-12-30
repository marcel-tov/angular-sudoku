import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {By} from '@angular/platform-browser';
import {ActivatedRoute, convertToParamMap} from '@angular/router';
import {of} from 'rxjs';
import {type Mock} from 'vitest';
import {query, render} from '../../../testing/component';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent} from '../../core/finish-dialog/finish-dialog.component';
import {getEmptyGrid} from '../../core/grid-helper/empty-row';
import {SudokuGrid, SudokuRow, SudokuValue} from '../../core/grid-helper/types';
import {GridComponent} from '../../core/grid/grid.component';
import {ShareDialogComponent} from '../../core/share-dialog/share-dialog.component';
import {HomeComponent} from './home.component';

describe('HomeComponent', () => {
    const grid: SudokuGrid = getEmptyGrid();
    let open: Mock;

    const create = (gridParam?: string): ComponentFixture<HomeComponent> => {
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialog, useValue: {open, openDialogs: []}},
                {
                    provide: ActivatedRoute,
                    useValue: {snapshot: {paramMap: convertToParamMap(gridParam === undefined ? {} : {grid: gridParam})}},
                },
            ],
        });
        // The module would provide the real MatDialog again
        TestBed.overrideComponent(HomeComponent, {remove: {imports: [MatDialogModule]}});

        return render(HomeComponent);
    };
    const shownGrid = (fixture: ComponentFixture<HomeComponent>): SudokuGrid =>
        (fixture.debugElement.query(By.directive(GridComponent)).componentInstance as GridComponent).originalGrid();
    const countGivens = (sudokuGrid: SudokuGrid): number =>
        sudokuGrid.flatMap((row: SudokuRow) => row.filter((value: SudokuValue) => value !== null)).length;

    beforeEach(() => {
        open = vi.fn().mockReturnValue({afterClosed: () => of(undefined)});
    });

    it('contains the grid', () => {
        expect(query(create(), 'div.home > grid.home__grid')).not.toBeNull();
    });

    describe('grid from the url', () => {
        it('loads a grid with 81 characters', () => {
            const row: SudokuRow = [1, 2, 3, 4, null, null, 7, 8, 9];
            expect(shownGrid(create('1234.0789'.repeat(9)))).toEqual(Array.from({length: 9}, () => row));
        });

        it.each(['tooshort', undefined])('starts a random game for %s', (gridParam: string | undefined) => {
            const givens: number = countGivens(shownGrid(create(gridParam)));
            expect(givens).toBeGreaterThanOrEqual(22);
            expect(givens).toBeLessThan(81);
        });
    });

    it('opens the share dialog', () => {
        create().componentInstance.openShareDialog(grid);
        expect(open).toHaveBeenCalledWith(ShareDialogComponent, {data: {grid}});
    });

    it('starts a new game with the difficulty of the creation dialog', () => {
        const fixture: ComponentFixture<HomeComponent> = create();
        const gridBefore: SudokuGrid = shownGrid(fixture);
        open.mockReturnValue({afterClosed: () => of('VeryEasy')});
        fixture.componentInstance.openCreationDialog();
        fixture.detectChanges();
        expect(open).toHaveBeenCalledWith(CreationDialogComponent, {data: {}});
        expect(shownGrid(fixture)).not.toBe(gridBefore);
        expect(countGivens(shownGrid(fixture))).toBeGreaterThanOrEqual(46);
    });

    it('keeps the game when the creation dialog is cancelled', () => {
        const fixture: ComponentFixture<HomeComponent> = create();
        const gridBefore: SudokuGrid = shownGrid(fixture);
        fixture.componentInstance.openCreationDialog();
        fixture.detectChanges();
        expect(shownGrid(fixture)).toBe(gridBefore);
    });

    it.each([
        {
            isGridValid: true,
            data: {title: 'Skrrr skrrr', description: 'You solved the puzzle in 01:01:01', icon: 'sentiment_very_satisfied'},
        },
        {
            isGridValid: false,
            data: {title: 'Dang', description: 'You did not solve the puzzle in 01:01:01', icon: 'sentiment_dissatisfied'},
        },
    ])('opens the finish dialog (solved: $isGridValid)', ({isGridValid, data}: {isGridValid: boolean; data: object}) => {
        create().componentInstance.openFinishDialog({grid, isGridValid, time: 3661});
        expect(open).toHaveBeenCalledWith(FinishDialogComponent, {data});
    });
});
