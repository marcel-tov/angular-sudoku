export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SudokuValue = Digit | null;
/** The 81 cells of a sudoku, row by row. */
export type SudokuGrid = ReadonlyArray<SudokuValue>;

export const DIGITS: ReadonlyArray<Digit> = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const CELL_INDICES: ReadonlyArray<number> = Array.from({length: 81}, (_, index) => index);
export const EMPTY_GRID: SudokuGrid = CELL_INDICES.map(() => null);

/** For every cell the indices of the 20 other cells in the same row, column or 3×3 square. */
export const PEERS: ReadonlyArray<ReadonlyArray<number>> = CELL_INDICES.map(index =>
    CELL_INDICES.filter(other => index !== other && arePeers(index, other)),
);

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

function arePeers(a: number, b: number): boolean {
    const [rowA, rowB] = [Math.floor(a / 9), Math.floor(b / 9)];
    const [colA, colB] = [a % 9, b % 9];
    const isSameSquare = Math.floor(rowA / 3) === Math.floor(rowB / 3) && Math.floor(colA / 3) === Math.floor(colB / 3);

    return rowA === rowB || colA === colB || isSameSquare;
}
