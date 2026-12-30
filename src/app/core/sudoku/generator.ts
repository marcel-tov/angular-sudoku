import {CELL_INDICES, EMPTY_GRID, SudokuGrid} from './grid';
import {Grade, gradeSudoku} from './grader';
import {findSolutions} from './solver';

export type Difficulty = 'VeryEasy' | 'Easy' | 'Medium' | 'Hard' | 'Expert';

/** The technique that is needed and the number of prefilled cells to aim for. */
const REQUIREMENTS: Record<Difficulty, {grade: Grade; minGivens: number; maxGivens: number}> = {
    VeryEasy: {grade: 'singles', minGivens: 46, maxGivens: 51},
    Easy: {grade: 'singles', minGivens: 36, maxGivens: 45},
    Medium: {grade: 'singles', minGivens: 28, maxGivens: 35},
    Hard: {grade: 'pairs', minGivens: 24, maxGivens: 30},
    Expert: {grade: 'advanced', minGivens: 22, maxGivens: 28},
};

/**
 * Creates a random puzzle that needs exactly the techniques of the difficulty. It can always
 * be solved without guessing, therefore it has only one solution.
 *
 * Difficult puzzles can take several attempts. The page stays responsive in between.
 */
export async function generateSudoku(difficulty: Difficulty): Promise<SudokuGrid> {
    let puzzle = tryToGenerate(difficulty);
    while (!puzzle) {
        await new Promise(resolve => setTimeout(resolve));
        puzzle = tryToGenerate(difficulty);
    }

    return puzzle;
}

/** Removes values from a random solution as long as the puzzle does not get too difficult. */
function tryToGenerate(difficulty: Difficulty): SudokuGrid | null {
    const {grade, minGivens, maxGivens} = REQUIREMENTS[difficulty];
    const target = minGivens + Math.floor(Math.random() * (maxGivens - minGivens + 1));

    let [puzzle] = findSolutions(EMPTY_GRID, 1, shuffle);
    let givens = puzzle.length;
    let currentGrade: Grade = 'singles';
    for (const index of shuffle(CELL_INDICES)) {
        if (givens <= target && currentGrade === grade) {
            return puzzle;
        }

        const candidate = puzzle.with(index, null);
        const candidateGrade = gradeSudoku(candidate, grade);
        if (candidateGrade) {
            puzzle = candidate;
            currentGrade = candidateGrade;
            givens--;
        }
    }

    return givens <= maxGivens && currentGrade === grade ? puzzle : null;
}

function shuffle<T>(items: ReadonlyArray<T>): Array<T> {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}
