import {isGridSolved} from './is-grid-solved';
import {getEmptyGrid} from './empty-row';
import {SudokuGrid} from './types';

describe('isGridSolved', () => {
    const solvedGrid: SudokuGrid = [
        [5, 3, 4, 6, 7, 8, 9, 1, 2],
        [6, 7, 2, 1, 9, 5, 3, 4, 8],
        [1, 9, 8, 3, 4, 2, 5, 6, 7],
        [8, 5, 9, 7, 6, 1, 4, 2, 3],
        [4, 2, 6, 8, 5, 3, 7, 9, 1],
        [7, 1, 3, 9, 2, 4, 8, 5, 6],
        [9, 6, 1, 5, 3, 7, 2, 8, 4],
        [2, 8, 7, 4, 1, 9, 6, 3, 5],
        [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ];

    it('accepts a correctly solved grid', () => {
        expect(isGridSolved(solvedGrid)).toBe(true);
    });

    it('rejects an empty grid', () => {
        expect(isGridSolved(getEmptyGrid())).toBe(false);
    });

    it('rejects a grid with one missing value', () => {
        const grid: SudokuGrid = structuredClone(solvedGrid);
        grid[8][8] = null;
        expect(isGridSolved(grid)).toBe(false);
    });

    it('rejects a full grid with one wrong value', () => {
        const grid: SudokuGrid = structuredClone(solvedGrid);
        grid[8][8] = 1;
        expect(isGridSolved(grid)).toBe(false);
    });

    it('rejects a grid whose rows and columns are valid but whose squares are not', () => {
        // Every row is the previous one shifted by one: a latin square, not a sudoku
        const grid: SudokuGrid = Array.from({length: 9}, (_: unknown, row: number) =>
            Array.from({length: 9}, (__: unknown, col: number) => (row + col) % 9 + 1),
        ) as unknown as SudokuGrid;
        expect(isGridSolved(grid)).toBe(false);
    });
});
