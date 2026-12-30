import {Difficulty, generateSudoku} from './generator';
import {findSolutions} from './solver';

describe('generateSudoku', () => {
    it.each<{difficulty: Difficulty; min: number; max: number}>([
        {difficulty: 'VeryEasy', min: 46, max: 51},
        {difficulty: 'Easy', min: 36, max: 45},
        {difficulty: 'Medium', min: 28, max: 35},
        // The generator stops early if no further value can be removed, so there is some tolerance
        {difficulty: 'Hard', min: 22, max: 30},
    ])('creates $difficulty puzzles with one solution', ({difficulty, min, max}) => {
        for (let i = 0; i < 5; i++) {
            const puzzle = generateSudoku(difficulty);
            const givens = puzzle.filter(value => value !== null).length;
            expect(givens).toBeGreaterThanOrEqual(min);
            expect(givens).toBeLessThanOrEqual(max);
            expect(findSolutions(puzzle, 2)).toHaveLength(1);
        }
    });

    it('creates a different puzzle every time', () => {
        expect(generateSudoku('Easy')).not.toEqual(generateSudoku('Easy'));
    });
});
