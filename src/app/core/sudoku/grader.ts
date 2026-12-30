import {CELL_INDICES, DIGITS, Digit, PEERS, SudokuGrid, SudokuValue, UNITS} from './grid';
import {findCandidates} from './solver';

/**
 * The hardest technique a person needs to solve a puzzle:
 *
 * - `singles`: a cell with only one possible digit or a digit with only one possible cell
 * - `pairs`: also pairs and digits that are locked in the intersection of a square and a line
 * - `advanced`: also triples, XY-Wing and linked pairs like X-Wing
 */
export type Grade = 'singles' | 'pairs' | 'advanced';

export const GRADES: ReadonlyArray<Grade> = ['singles', 'pairs', 'advanced'];

/** The digits that are still possible for each cell, empty for filled cells. */
type Candidates = ReadonlyArray<Set<Digit>>;

/** Removes candidates and returns whether it could remove any. */
type Technique = (candidates: Candidates) => boolean;

/** For every two cells the cells that see both. */
const COMMON_PEERS = CELL_INDICES.map(a => CELL_INDICES.map(b => PEERS[a].filter(cell => PEERS[b].includes(cell))));

/** All pairs of a square and a line that share cells, in both directions. */
const INTERSECTIONS = UNITS.squares.flatMap(square => [...UNITS.rows, ...UNITS.columns]
    .filter(line => line.some(cell => square.includes(cell)))
    .flatMap(line => [{unit: square, other: line}, {unit: line, other: square}]));

const TECHNIQUES: ReadonlyArray<{grade: Grade; apply: Technique}> = [
    {grade: 'pairs', apply: applyLockedCandidates},
    {grade: 'pairs', apply: candidates => applyNakedSubset(candidates, 2)},
    {grade: 'pairs', apply: candidates => applyHiddenSubset(candidates, 2)},
    {grade: 'advanced', apply: candidates => applyNakedSubset(candidates, 3)},
    {grade: 'advanced', apply: candidates => applyHiddenSubset(candidates, 3)},
    {grade: 'advanced', apply: applyLinkedPairs},
    {grade: 'advanced', apply: applyXYWing},
];

/**
 * Solves the puzzle like a person would, always with the easiest technique that helps.
 *
 * @param maxGrade Techniques above this grade are not tried
 * @returns null if these techniques are not enough, e.g. because one would have to guess
 */
export function gradeSudoku(puzzle: SudokuGrid, maxGrade: Grade = 'advanced'): Grade | null {
    const techniques = TECHNIQUES.filter(({grade}) => GRADES.indexOf(grade) <= GRADES.indexOf(maxGrade));
    const values: Array<SudokuValue> = [...puzzle];
    const candidates = CELL_INDICES.map(index => new Set(puzzle[index] === null ? findCandidates(puzzle, index) : []));

    let hardestGrade: Grade = 'singles';
    while (values.includes(null)) {
        if (fillSingles(values, candidates)) {
            continue;
        }

        const technique = techniques.find(({apply}) => apply(candidates));
        if (!technique) {
            return null;
        }
        if (hardestGrade !== 'advanced') {
            hardestGrade = technique.grade;
        }
    }

    return hardestGrade;
}

/** Fills the cells whose digit is certain and returns whether there was any. */
function fillSingles(values: Array<SudokuValue>, candidates: Candidates): boolean {
    let hasFilled = false;
    const fill = (index: number, digit: Digit): void => {
        values[index] = digit;
        candidates[index].clear();
        PEERS[index].forEach(peer => candidates[peer].delete(digit));
        hasFilled = true;
    };

    // Cells with only one possible digit
    for (const index of CELL_INDICES) {
        if (candidates[index].size === 1) {
            fill(index, [...candidates[index]][0]);
        }
    }

    // Digits with only one possible cell in a row, column or square
    for (const unit of UNITS.all) {
        for (const digit of DIGITS) {
            const cells = cellsWith(candidates, unit, digit);
            if (cells.length === 1) {
                fill(cells[0], digit);
            }
        }
    }

    return hasFilled;
}

/**
 * If all cells for a digit of a square are in one line, the digit can't be anywhere else in
 * this line, and the other way round.
 */
function applyLockedCandidates(candidates: Candidates): boolean {
    let hasRemoved = false;
    for (const {unit, other} of INTERSECTIONS) {
        for (const digit of DIGITS) {
            const cells = cellsWith(candidates, unit, digit);
            if (cells.length > 0 && cells.every(cell => other.includes(cell))) {
                hasRemoved = remove(candidates, other.filter(cell => !unit.includes(cell)), [digit]) || hasRemoved;
            }
        }
    }

    return hasRemoved;
}

/** If n cells of a unit have only n digits together, these digits can't be anywhere else in the unit. */
function applyNakedSubset(candidates: Candidates, size: number): boolean {
    return UNITS.all.some(unit => {
        const cells = unit.filter(cell => candidates[cell].size > 1 && candidates[cell].size <= size);

        return combinations(cells, size).some(subset => {
            const digits = new Set(subset.flatMap(cell => [...candidates[cell]]));

            return digits.size === size && remove(candidates, unit.filter(cell => !subset.includes(cell)), [...digits]);
        });
    });
}

/** If n digits of a unit have only n cells together, there can't be any other digits in these cells. */
function applyHiddenSubset(candidates: Candidates, size: number): boolean {
    return UNITS.all.some(unit => {
        const digits = DIGITS.filter(digit => {
            const count = cellsWith(candidates, unit, digit).length;

            return count > 1 && count <= size;
        });

        return combinations(digits, size).some(subset => {
            const cells = unit.filter(cell => subset.some(digit => candidates[cell].has(digit)));

            return cells.length === size && remove(candidates, cells, DIGITS.filter(digit => !subset.includes(digit)));
        });
    });
}

/**
 * Two units with only two cells for a digit, AB and CD, are linked if B sees C: then A or D
 * contains the digit, so it can't be in any cell that sees both. This covers X-Wing,
 * Skyscraper and Two-String Kite.
 */
function applyLinkedPairs(candidates: Candidates): boolean {
    return DIGITS.some(digit => {
        const pairs = UNITS.all
            .map(unit => cellsWith(candidates, unit, digit))
            .filter(cells => cells.length === 2)
            .flatMap(([a, b]) => [[a, b], [b, a]]);

        return pairs.some(([a, b]) => pairs.some(([c, d]) =>
            PEERS[b].includes(c) && remove(candidates, COMMON_PEERS[a][d], [digit])));
    });
}

/**
 * If a cell with the digits XY sees a cell with XZ and one with YZ, one of these two contains Z.
 * So Z can't be in any cell that sees both.
 */
function applyXYWing(candidates: Candidates): boolean {
    return CELL_INDICES.filter(cell => candidates[cell].size === 2).some(pivot => {
        const wings = PEERS[pivot].filter(cell => candidates[cell].size === 2);

        return combinations(wings, 2).some(([a, b]) => {
            const shared = [...candidates[a]].filter(digit => candidates[b].has(digit));
            const digits = new Set([pivot, a, b].flatMap(cell => [...candidates[cell]]));

            return shared.length === 1 && digits.size === 3 && !candidates[pivot].has(shared[0])
                && remove(candidates, COMMON_PEERS[a][b], shared);
        });
    });
}

function cellsWith(candidates: Candidates, unit: ReadonlyArray<number>, digit: Digit): Array<number> {
    return unit.filter(cell => candidates[cell].has(digit));
}

function remove(candidates: Candidates, cells: ReadonlyArray<number>, digits: ReadonlyArray<Digit>): boolean {
    let hasRemoved = false;
    for (const cell of cells) {
        for (const digit of digits) {
            hasRemoved = candidates[cell].delete(digit) || hasRemoved;
        }
    }

    return hasRemoved;
}

/** All ways to choose the given number of items. */
function combinations<T>(items: ReadonlyArray<T>, size: number): Array<Array<T>> {
    if (size === 0) {
        return [[]];
    }

    return items.flatMap((item, index) => combinations(items.slice(index + 1), size - 1).map(rest => [item, ...rest]));
}
