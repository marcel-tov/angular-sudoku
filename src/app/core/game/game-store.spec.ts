import {TestBed} from '@angular/core/testing';
import {EMPTY_GRID, SudokuGrid, parseGrid} from '../sudoku/grid';
import {GameStore, ICell} from './game-store';

const parse = (text: string): SudokuGrid => parseGrid(text) ?? [];

// Cell 2 is empty, its correct value is 4
const PUZZLE = parse('530070000600195000098000060800060003400803001700020006060000280000419005000080079');
// Only cell 80 is empty, its correct value is 9
const ALMOST_SOLVED = parse('534678912672195348198342567859761423426853791713924856961537284287419635345286170');

describe('GameStore', () => {
    let game: GameStore;
    const cell = (index: number): ICell => game.cells()[index];
    const indicesOf = (predicate: (cell: ICell) => boolean): Array<number> =>
        game.cells().flatMap((item, index) => predicate(item) ? [index] : []);

    beforeEach(() => {
        vi.useFakeTimers();
        TestBed.configureTestingModule({providers: [GameStore]});
        game = TestBed.inject(GameStore);
        game.start(PUZZLE);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('selection', () => {
        it('selects an empty cell', () => {
            expect(game.hasSelection()).toBe(false);
            game.select(2);
            expect(game.hasSelection()).toBe(true);
            expect(indicesOf(({isSelected}) => isSelected)).toEqual([2]);
        });

        it('ignores prefilled cells', () => {
            game.select(0);
            expect(game.hasSelection()).toBe(false);
        });

        it('marks the peers of the selected cell', () => {
            expect(indicesOf(({isPeer}) => isPeer)).toEqual([]);
            game.select(2);
            expect(indicesOf(({isPeer}) => isPeer)).toEqual([0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 29, 38, 47, 56, 65, 74]);
        });

        it('toggles the notes mode when the cell is selected again', () => {
            game.select(2);
            expect(game.isNotesMode()).toBe(false);
            game.select(2);
            expect(game.isNotesMode()).toBe(true);
            game.select(3);
            expect(game.isNotesMode()).toBe(true);
        });
    });

    describe('values', () => {
        it('enters, replaces and deletes a value', () => {
            game.select(2);
            game.enter(4);
            expect(cell(2).value).toBe(4);
            game.enter(5);
            expect(cell(2).value).toBe(5);
            game.enter(null);
            expect(cell(2).value).toBeNull();
        });

        it('does nothing without a selection', () => {
            const cells = game.cells();
            game.enter(4);
            expect(game.cells()).toEqual(cells);
        });
    });

    describe('notes', () => {
        beforeEach(() => {
            game.select(2);
            game.toggleNotesMode();
            game.enter(1);
            game.enter(4);
        });

        it('adds and removes notes', () => {
            expect(cell(2).notes).toEqual([1, 4]);
            game.enter(1);
            expect(cell(2).notes).toEqual([4]);
            expect(cell(2).value).toBeNull();
        });

        it('deletes all notes of the cell', () => {
            game.enter(null);
            expect(cell(2).notes).toEqual([]);
        });

        it('removes notes that became obsolete by a value', () => {
            game.select(40);
            game.enter(4);
            game.toggleNotesMode();
            game.select(3);
            game.enter(4);
            // Cell 2 is in the same row as cell 3, cell 40 is not a peer
            expect(cell(2).notes).toEqual([1]);
            expect(cell(40).notes).toEqual([4]);
            game.select(2);
            game.enter(5);
            expect(cell(2).notes).toEqual([]);
        });
    });

    describe('help', () => {
        it('checks entered values only while it is enabled', () => {
            game.select(2);
            game.enter(4);
            game.select(3);
            game.enter(4);
            expect(cell(2).status).toBeNull();
            game.setHelp(true);
            expect(cell(2).status).toBe('success');
            expect(cell(3).status).toBe('error');
            game.setHelp(false);
            expect(cell(2).status).toBeNull();
        });

        it('does not check prefilled and empty cells', () => {
            game.setHelp(true);
            expect(indicesOf(({status}) => status !== null)).toEqual([]);
        });

        it('checks nothing if the puzzle has no solution', () => {
            game.start(EMPTY_GRID.with(0, 5).with(1, 5));
            game.setHelp(true);
            game.select(2);
            game.enter(4);
            expect(cell(2).status).toBeNull();
        });
    });

    describe('finishing', () => {
        beforeEach(() => {
            game.start(ALMOST_SOLVED);
            game.select(80);
        });

        it('recognizes a wrong solution without help', () => {
            expect(game.isFull()).toBe(false);
            game.enter(1);
            expect(game.isFull()).toBe(true);
            expect(game.isSolved()).toBe(false);
        });

        it('recognizes the correct solution', () => {
            game.enter(9);
            expect(game.isFull()).toBe(true);
            expect(game.isSolved()).toBe(true);
        });
    });

    describe('timer', () => {
        it('counts the seconds and starts again with a new game', () => {
            expect(game.time()).toBe(0);
            vi.advanceTimersByTime(3000);
            expect(game.time()).toBe(3);
            game.start(ALMOST_SOLVED);
            expect(game.time()).toBe(0);
            vi.advanceTimersByTime(1000);
            expect(game.time()).toBe(1);
        });

        it('continues after a wrong solution and stops after the correct one', () => {
            game.start(ALMOST_SOLVED);
            game.select(80);
            game.enter(1);
            vi.advanceTimersByTime(1000);
            expect(game.time()).toBe(1);
            game.enter(9);
            vi.advanceTimersByTime(1000);
            expect(game.time()).toBe(1);
        });

        it('stops when the store is destroyed', () => {
            TestBed.resetTestingModule();
            expect(vi.getTimerCount()).toBe(0);
        });
    });

    describe('editing the puzzle', () => {
        beforeEach(() => {
            game.toggleLock();
        });

        it('allows to change prefilled values', () => {
            expect(indicesOf(({isReadOnly}) => isReadOnly)).toEqual([]);
            game.select(0);
            game.enter(1);
            expect(cell(0).value).toBe(1);
        });

        it('clears values and notes', () => {
            game.select(2);
            game.toggleNotesMode();
            game.enter(1);
            game.clear();
            expect(indicesOf(({value, notes}) => value !== null || notes.length > 0)).toEqual([]);
        });

        it('starts a game with the changed puzzle when locked again', () => {
            game.clear();
            game.select(0);
            game.enter(7);
            game.toggleLock();
            expect(game.isLocked()).toBe(true);
            expect(game.puzzle()).toEqual(EMPTY_GRID.with(0, 7));
            expect(cell(0).isReadOnly).toBe(true);
        });
    });
});
