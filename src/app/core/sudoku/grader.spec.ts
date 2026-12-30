import {EMPTY_GRID, SudokuGrid, parseGrid} from './grid';
import {Grade, gradeSudoku} from './grader';

const parse = (text: string): SudokuGrid => parseGrid(text) ?? [];

describe('gradeSudoku', () => {
    // Each of these puzzles can't be solved without the technique
    it.each<{technique: string; puzzle: string; grade: Grade}>([
        {
            technique: 'singles',
            puzzle: '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79',
            grade: 'singles',
        },
        {
            technique: 'locked candidates',
            puzzle: '...7....2..5.4.1.99..6.......6.......2...1..4.4....5..1..56.8....7.2....6.31..2..',
            grade: 'pairs',
        },
        {
            technique: 'naked pairs',
            puzzle: '..2..7..5.69...........5.4....73...91.....2.8..65..1............73..8..69....387.',
            grade: 'pairs',
        },
        {
            technique: 'hidden pairs',
            puzzle: '9.7...2.5.3.4..79......7.1.7.91.5.......39....21.........8.....5....1.7.....4...8',
            grade: 'pairs',
        },
        {
            technique: 'naked triples',
            puzzle: '....97....79..5..1.5..3....7....812..8.6....5.......7........3......9..813.8..29.',
            grade: 'advanced',
        },
        {
            technique: 'hidden triples',
            puzzle: '2...7.....4.3.25..9...5.64..3....87...1..9.34......1..41..........485..........9.',
            grade: 'advanced',
        },
        {
            technique: 'linked pairs',
            puzzle: '28...........15..7....3...89......514.1..37....25..9......273..7.5..4...3.......6',
            grade: 'advanced',
        },
        {
            technique: 'XY-Wing',
            puzzle: '........86..5.....4......32.9..3......8..6...2.1..5.69.....18.7...7..14...9.64.2.',
            grade: 'advanced',
        },
    ])('knows $technique', ({puzzle, grade}) => {
        expect(gradeSudoku(parse(puzzle))).toBe(grade);
    });

    it('does not use techniques above the maximum grade', () => {
        const puzzle = parse('..2..7..5.69...........5.4....73...91.....2.8..65..1............73..8..69....387.');
        expect(gradeSudoku(puzzle, 'pairs')).toBe('pairs');
        expect(gradeSudoku(puzzle, 'singles')).toBeNull();
    });

    it('returns null for a puzzle that needs more than these techniques', () => {
        // By Arto Inkala, known as one of the most difficult sudokus
        expect(gradeSudoku(parse('8..........36......7..9.2...5...7.......457.....1...3...1....68..85...1..9....4..'))).toBeNull();
    });

    it('returns null for a grid with more than one solution', () => {
        expect(gradeSudoku(EMPTY_GRID)).toBeNull();
    });
});
