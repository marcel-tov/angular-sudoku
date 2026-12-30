import {Difficulty, generateSudoku} from './generator';
import {Grade, gradeSudoku} from './grader';
import {findSolutions} from './solver';

describe('generateSudoku', () => {
    it.each<{difficulty: Difficulty; grade: Grade; min: number; max: number}>([
        {difficulty: 'VeryEasy', grade: 'singles', min: 46, max: 51},
        {difficulty: 'Easy', grade: 'singles', min: 36, max: 45},
        {difficulty: 'Medium', grade: 'singles', min: 28, max: 35},
        {difficulty: 'Hard', grade: 'pairs', min: 17, max: 30},
        {difficulty: 'Expert', grade: 'advanced', min: 17, max: 28},
    ])('creates $difficulty puzzles', async ({difficulty, grade, min, max}) => {
        for (let i = 0; i < 5; i++) {
            const puzzle = await generateSudoku(difficulty);
            const givens = puzzle.filter(value => value !== null).length;
            expect(gradeSudoku(puzzle)).toBe(grade);
            expect(givens).toBeGreaterThanOrEqual(min);
            expect(givens).toBeLessThanOrEqual(max);
            expect(findSolutions(puzzle, 2)).toHaveLength(1);
        }
    }, 30_000);

    it('creates a different puzzle every time', async () => {
        expect(await generateSudoku('Easy')).not.toEqual(await generateSudoku('Easy'));
    });
});
