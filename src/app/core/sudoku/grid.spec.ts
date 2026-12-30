import {CELL_INDICES, EMPTY_GRID, PEERS, UNITS, parseGrid, serializeGrid} from './grid';

describe('UNITS', () => {
    it('contains every cell once per row, column and square', () => {
        expect(UNITS.all).toHaveLength(27);
        for (const units of [UNITS.rows, UNITS.columns, UNITS.squares]) {
            expect(units.flat().sort((a, b) => a - b)).toEqual(CELL_INDICES);
        }
        expect(UNITS.squares[4]).toEqual([30, 31, 32, 39, 40, 41, 48, 49, 50]);
    });
});

describe('PEERS', () => {
    it('contains 20 other cells for every cell', () => {
        expect(PEERS).toHaveLength(81);
        PEERS.forEach((peers, index) => {
            expect(peers).toHaveLength(20);
            expect(peers).not.toContain(index);
        });
    });

    it('contains the row, column and square of the cell', () => {
        expect(PEERS[0]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 27, 36, 45, 54, 63, 72]);
    });
});

describe('parseGrid', () => {
    it('reads digits and both notations for empty cells', () => {
        const grid = parseGrid(`12.0${'.'.repeat(76)}9`);
        expect(grid).toHaveLength(81);
        expect(grid?.slice(0, 4)).toEqual([1, 2, null, null]);
        expect(grid?.at(-1)).toBe(9);
    });

    it.each(['', '123', '.'.repeat(82), `a${'.'.repeat(80)}`])('rejects "%s"', text => {
        expect(parseGrid(text)).toBeNull();
    });
});

describe('serializeGrid', () => {
    it('is the inverse of parseGrid', () => {
        const text = `53..7....${'.'.repeat(63)}....8..79`;
        expect(serializeGrid(parseGrid(text) ?? [])).toBe(text);
        expect(serializeGrid(EMPTY_GRID)).toBe('.'.repeat(81));
    });
});
