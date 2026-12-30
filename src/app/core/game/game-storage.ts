import {Digit, SudokuGrid, parseGrid, serializeGrid} from '../sudoku/grid';

export type Notes = ReadonlyArray<ReadonlyArray<Digit>>;

export interface ISavedGame {
    puzzle: SudokuGrid;
    values: SudokuGrid;
    notes: Notes;
    isLocked: boolean;
    /** Elapsed time in seconds. */
    time: number;
}

export const GAME_STORAGE_KEY = 'sudoku.game';

/** Remembers the game in this browser. Without storage (e.g. private mode) the game just isn't saved. */
export function saveGame({puzzle, values, ...rest}: ISavedGame): void {
    try {
        localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify({
            puzzle: serializeGrid(puzzle),
            values: serializeGrid(values),
            ...rest,
        }));
    } catch {
        // see above
    }
}

export function loadGame(): ISavedGame | null {
    try {
        const saved = JSON.parse(localStorage.getItem(GAME_STORAGE_KEY) ?? '{}') as Record<string, unknown>;
        const puzzle = parseGrid(String(saved.puzzle));
        const values = parseGrid(String(saved.values));
        const {notes, isLocked, time} = saved;
        if (!puzzle || !values || !isNotes(notes) || typeof isLocked !== 'boolean' || typeof time !== 'number') {
            return null;
        }

        return {puzzle, values, notes, isLocked, time};
    } catch {
        return null;
    }
}

function isNotes(notes: unknown): notes is Notes {
    return Array.isArray(notes) && notes.length === 81 && notes.every(Array.isArray);
}
