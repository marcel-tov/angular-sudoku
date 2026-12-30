export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SudokuValue = Digit | null;
/** The 81 cells of a sudoku, row by row. */
export type SudokuGrid = ReadonlyArray<SudokuValue>;

export const DIGITS: ReadonlyArray<Digit> = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const CELL_INDICES: ReadonlyArray<number> = Array.from({length: 81}, (_, index) => index);
export const EMPTY_GRID: SudokuGrid = CELL_INDICES.map(() => null);

const NINE: ReadonlyArray<number> = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const ROWS = NINE.map(row => NINE.map(col => row * 9 + col));
const COLUMNS = NINE.map(col => NINE.map(row => row * 9 + col));
const SQUARES = NINE.map(square => CELL_INDICES.filter(index =>
    Math.floor(index / 27) === Math.floor(square / 3) && Math.floor(index % 9 / 3) === square % 3));

/** The indices of the cells of each row, column and 3×3 square. */
export const UNITS = {rows: ROWS, columns: COLUMNS, squares: SQUARES, all: [...ROWS, ...COLUMNS, ...SQUARES]};

/** For every cell the indices of the 20 other cells in the same row, column or square. */
export const PEERS: ReadonlyArray<ReadonlyArray<number>> = CELL_INDICES.map(index => {
    const units = UNITS.all.filter(unit => unit.includes(index));

    return CELL_INDICES.filter(other => other !== index && units.some(unit => unit.includes(other)));
});

/** Reads a grid from its text form: 81 characters, `0` or `.` for empty cells. */
export function parseGrid(text: string): SudokuGrid | null {
    if (!/^[0-9.]{81}$/.test(text)) {
        return null;
    }

    return Array.from(text, char => DIGITS.find(digit => String(digit) === char) ?? null);
}

export function serializeGrid(grid: SudokuGrid): string {
    return grid.map(value => value ?? '.').join('');
}
