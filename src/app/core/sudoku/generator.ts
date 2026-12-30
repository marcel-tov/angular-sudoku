import {CELL_INDICES, EMPTY_GRID, SudokuGrid} from './grid';
import {findSolutions} from './solver';

export type Difficulty = 'VeryEasy' | 'Easy' | 'Medium' | 'Hard';

/** Range of prefilled cells per difficulty: the fewer, the harder. */
const GIVENS: Record<Difficulty, {min: number; max: number}> = {
    VeryEasy: {min: 46, max: 51},
    Easy: {min: 36, max: 45},
    Medium: {min: 28, max: 35},
    Hard: {min: 22, max: 27},
};

/** Creates a random puzzle with exactly one solution. */
export function generateSudoku(difficulty: Difficulty): SudokuGrid {
    const {min, max} = GIVENS[difficulty];
    const target = min + Math.floor(Math.random() * (max - min + 1));

    let [puzzle] = findSolutions(EMPTY_GRID, 1, shuffle);
    let givens = puzzle.length;
    for (const index of shuffle(CELL_INDICES)) {
        if (givens <= target) {
            break;
        }

        // Only remove values that are not needed to keep the solution unique
        const candidate = puzzle.with(index, null);
        if (findSolutions(candidate, 2).length === 1) {
            puzzle = candidate;
            givens--;
        }
    }

    return puzzle;
}

function shuffle<T>(items: ReadonlyArray<T>): Array<T> {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}
