import {CELL_INDICES, EMPTY_GRID, SudokuGrid, parseGrid} from './grid';
import {findSolutions, isSolved, solve} from './solver';

const parse = (text: string): SudokuGrid => parseGrid(text) ?? [];

const PUZZLE = parse('530070000600195000098000060800060003400803001700020006060000280000419005000080079');
const SOLUTION = parse('534678912672195348198342567859761423426853791713924856961537284287419635345286179');

describe('isSolved', () => {
    it('accepts a correctly solved grid', () => {
        expect(isSolved(SOLUTION)).toBe(true);
    });

    it('rejects a grid with an empty cell', () => {
        expect(isSolved(SOLUTION.with(80, null))).toBe(false);
    });

    it('rejects a full grid with a wrong value', () => {
        expect(isSolved(SOLUTION.with(80, 1))).toBe(false);
    });

    it('rejects a grid with valid rows and columns but invalid squares', () => {
        const text = CELL_INDICES.map(index => (Math.floor(index / 9) + index % 9) % 9 + 1).join('');
        expect(isSolved(parse(text))).toBe(false);
    });
});

describe('solve', () => {
    it('solves a puzzle without changing it', () => {
        const puzzle = [...PUZZLE];
        expect(solve(puzzle)).toEqual(SOLUTION);
        expect(puzzle).toEqual(PUZZLE);
    });

    it('returns null for contradicting values', () => {
        expect(solve(EMPTY_GRID.with(0, 5).with(1, 5))).toBeNull();
    });

    it('returns null when a cell has no candidate left', () => {
        // Row 1 needs a 9 in its last cell, but the column already has one
        expect(solve(parse(`12345678.........9${'.'.repeat(63)}`))).toBeNull();
    });
});

describe('findSolutions', () => {
    it('finds only one solution for a proper puzzle', () => {
        expect(findSolutions(PUZZLE, 2)).toHaveLength(1);
    });

    it('stops at the limit', () => {
        const solutions = findSolutions(EMPTY_GRID, 3);
        expect(solutions).toHaveLength(3);
        expect(solutions.every(isSolved)).toBe(true);
    });
});
