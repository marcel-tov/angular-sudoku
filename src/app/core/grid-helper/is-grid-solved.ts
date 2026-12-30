import {SudokuGrid, SudokuValue} from './types';

const INDICES: ReadonlyArray<number> = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * Checks a grid against the sudoku rules: every row, column and 3×3 square
 * has to contain each of the values 1–9.
 */
export function isGridSolved(grid: SudokuGrid): boolean {
    return INDICES.every((index: number) => {
        const boxRow: number = Math.floor(index / 3) * 3;
        const boxCol: number = index % 3 * 3;

        return isComplete(grid[index])
            && isComplete(INDICES.map((row: number) => grid[row][index]))
            && isComplete(INDICES.map((cell: number) => grid[boxRow + Math.floor(cell / 3)][boxCol + cell % 3]));
    });
}

function isComplete(values: ReadonlyArray<SudokuValue>): boolean {
    return !values.includes(null) && new Set(values).size === 9;
}
