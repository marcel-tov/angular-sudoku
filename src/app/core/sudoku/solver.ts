import {
    CELL_INDICES,
    DIGITS,
    Digit,
    PEERS,
    SudokuGrid,
    SudokuValue,
} from './grid';

/** Checks that every cell is filled and no row, column or square contains a digit twice. */
export function isSolved(grid: SudokuGrid): boolean {
    return !grid.includes(null) && isConsistent(grid);
}

/** Returns a solution of the grid or null if there is none. */
export function solve(grid: SudokuGrid): SudokuGrid | null {
    return findSolutions(grid, 1)[0] ?? null;
}

/**
 * Finds up to `limit` solutions by backtracking. It always continues with the
 * cell that has the fewest candidates to keep the number of branches small.
 *
 * @param order Order in which the candidates of a cell are tried
 */
export function findSolutions(
    grid: SudokuGrid,
    limit: number,
    order: (candidates: Array<Digit>) => Array<Digit> = candidates => candidates,
): Array<SudokuGrid> {
    const cells: Array<SudokuValue> = [...grid];
    const solutions: Array<SudokuGrid> = [];

    const search = (): void => {
        const next = findMostConstrainedCell(cells);
        if (!next) {
            solutions.push([...cells]);

            return;
        }

        for (const digit of order(next.candidates)) {
            cells[next.index] = digit;
            search();
            if (solutions.length >= limit) {
                return;
            }
        }
        cells[next.index] = null;
    };

    if (isConsistent(grid)) {
        search();
    }

    return solutions;
}

function findMostConstrainedCell(grid: SudokuGrid): {index: number; candidates: Array<Digit>} | null {
    let best: {index: number; candidates: Array<Digit>} | null = null;
    for (const index of CELL_INDICES) {
        if (grid[index] !== null) {
            continue;
        }

        const candidates = findCandidates(grid, index);
        if (!best || candidates.length < best.candidates.length) {
            best = {index, candidates};
        }
        if (candidates.length <= 1) {
            break;
        }
    }

    return best;
}

/** Returns the digits that no other cell in the same row, column or square has. */
export function findCandidates(grid: SudokuGrid, index: number): Array<Digit> {
    const used = new Set(PEERS[index].map(peer => grid[peer]));

    return DIGITS.filter(digit => !used.has(digit));
}

function isConsistent(grid: SudokuGrid): boolean {
    return grid.every((value, index) => value === null || PEERS[index].every(peer => grid[peer] !== value));
}
