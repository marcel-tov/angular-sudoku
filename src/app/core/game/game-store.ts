import {DestroyRef, Injectable, computed, inject, signal} from '@angular/core';
import {
    DIGITS,
    Digit,
    EMPTY_GRID,
    PEERS,
    SudokuGrid,
    SudokuValue,
    serializeGrid,
} from '../sudoku/grid';
import {isSolved, solve} from '../sudoku/solver';
import {ISavedGame, Notes, loadGame, saveGame} from './game-storage';

/** Everything the grid needs to know to display a cell. */
export interface ICell {
    value: SudokuValue;
    notes: ReadonlyArray<Digit>;
    isSelected: boolean;
    /** Whether digits are entered into this cell as notes. */
    isSelectedForNotes: boolean;
    /** Whether the cell shares a row, column or square with the selected cell. */
    isPeer: boolean;
    /** Whether the cell has the same value as the selected cell. */
    isSameValue: boolean;
    isReadOnly: boolean;
    /** Result of the check against the solution, null if there is nothing to check. */
    status: 'success' | 'error' | null;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

interface IHistoryEntry {
    values: SudokuGrid;
    notes: Notes;
    selected: number | null;
}

const NO_NOTES: Notes = EMPTY_GRID.map(() => []);

/** State and rules of a running game. */
@Injectable()
export class GameStore {
    private readonly _puzzle = signal(EMPTY_GRID);
    private readonly _values = signal(EMPTY_GRID);
    private readonly _notes = signal(NO_NOTES);
    private readonly _selected = signal<number | null>(null);
    private readonly _isLocked = signal(true);
    private readonly _isNotesMode = signal(false);
    private readonly _isHelpEnabled = signal(false);
    private readonly _time = signal(0);
    private readonly history = signal<ReadonlyArray<IHistoryEntry>>([]);
    private timer?: ReturnType<typeof setInterval>;

    /** The prefilled values the game was started with. */
    public readonly puzzle = this._puzzle.asReadonly();
    public readonly values = this._values.asReadonly();
    /** Whether the prefilled values are protected against changes. */
    public readonly isLocked = this._isLocked.asReadonly();
    /** Whether entered digits are notes instead of values. */
    public readonly isNotesMode = this._isNotesMode.asReadonly();
    public readonly isHelpEnabled = this._isHelpEnabled.asReadonly();
    /** Elapsed time in seconds. It pauses while the page is in the background. */
    public readonly time = this._time.asReadonly();
    public readonly canUndo = computed(() => this.history().length > 0);
    public readonly isFull = computed(() => !this._values().includes(null));
    public readonly isSolved = computed(() => isSolved(this._values()));
    public readonly cells = computed(() => this._values().map((_, index) => this.toCell(index)));
    /** How often each of the digits 1–9 still has to be entered. */
    public readonly remaining = computed(() =>
        DIGITS.map(digit => Math.max(0, 9 - this._values().filter(value => value === digit).length)));

    private readonly solution = computed(() => this._isHelpEnabled() ? solve(this._puzzle()) : null);

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    public start(puzzle: SudokuGrid): void {
        this.setUp({puzzle, values: puzzle, notes: NO_NOTES, isLocked: true, time: 0});
        this.save();
    }

    /**
     * Continues the saved game.
     *
     * @param puzzle Only continue if the saved game was started with this puzzle
     * @returns false if there is no such game or it is already solved
     */
    public resume(puzzle: SudokuGrid | null): boolean {
        const game = loadGame();
        const isOtherPuzzle = game && puzzle && serializeGrid(game.puzzle) !== serializeGrid(puzzle);
        if (!game || isOtherPuzzle || isSolved(game.values)) {
            return false;
        }
        this.setUp(game);

        return true;
    }

    /** Selects a cell. Selecting an editable cell again toggles the notes mode. */
    public select(index: number): void {
        if (this._selected() === index && !this.isReadOnly(index)) {
            this.toggleNotesMode();
        }
        this._selected.set(index);
    }

    /** Moves the selection by one cell and returns its new index. It stops at the border of the grid. */
    public moveSelection(direction: Direction): number {
        const selected = this._selected();
        let index = 0;
        if (selected !== null) {
            const row = Math.floor(selected / 9);
            const col = selected % 9;
            index = {
                up: row > 0 ? selected - 9 : selected,
                down: row < 8 ? selected + 9 : selected,
                left: col > 0 ? selected - 1 : selected,
                right: col < 8 ? selected + 1 : selected,
            }[direction];
        }
        this._selected.set(index);

        return index;
    }

    /** Enters a value or note into the selected cell, null deletes it. */
    public enter(value: SudokuValue): void {
        const index = this._selected();
        if (index === null || this.isReadOnly(index)) {
            return;
        }

        const values = this._values();
        const notes = this._notes();
        if (this._isNotesMode() && values[index] === null) {
            this.change(values, notes.with(index, value === null ? [] : toggle(notes[index], value)));
        } else if (values[index] !== value) {
            this.change(values.with(index, value), value === null ? notes : withoutObsoleteNotes(notes, index, value));
        }
    }

    public clear(): void {
        this.change(EMPTY_GRID, NO_NOTES);
    }

    public undo(): void {
        const entry = this.history().at(-1);
        if (!entry) {
            return;
        }

        this.history.update(history => history.slice(0, -1));
        this._values.set(entry.values);
        this._notes.set(entry.notes);
        this._selected.set(entry.selected);
        this.save();
    }

    public toggleNotesMode(): void {
        this._isNotesMode.update(isNotesMode => !isNotesMode);
    }

    public setHelp(isEnabled: boolean): void {
        this._isHelpEnabled.set(isEnabled);
    }

    /** Allows to change the prefilled values. */
    public edit(): void {
        this._isLocked.set(false);
        this.save();
    }

    private setUp({puzzle, values, notes, isLocked, time}: ISavedGame): void {
        this._puzzle.set(puzzle);
        this._values.set(values);
        this._notes.set(notes);
        this._selected.set(null);
        this._isLocked.set(isLocked);
        this._isNotesMode.set(false);
        this._isHelpEnabled.set(false);
        this._time.set(time);
        this.history.set([]);

        clearInterval(this.timer);
        this.timer = setInterval(() => {
            // document.hidden: the page is in the background or the phone is locked
            if (this._isLocked() && !this.isSolved() && !document.hidden) {
                this._time.update(seconds => seconds + 1);
                this.save();
            }
        }, 1000);
    }

    private change(values: SudokuGrid, notes: Notes): void {
        const entry = {values: this._values(), notes: this._notes(), selected: this._selected()};
        this.history.update(history => [...history, entry]);
        this._values.set(values);
        this._notes.set(notes);
        this.save();
    }

    private save(): void {
        saveGame({
            puzzle: this._puzzle(),
            values: this._values(),
            notes: this._notes(),
            isLocked: this._isLocked(),
            time: this._time(),
        });
    }

    private isReadOnly(index: number): boolean {
        return this._isLocked() && this._puzzle()[index] !== null;
    }

    private toCell(index: number): ICell {
        const value = this._values()[index];
        const selected = this._selected();
        const solution = this.solution();
        const isReadOnly = this.isReadOnly(index);
        const isSelected = selected === index;
        const isChecked = solution !== null && value !== null && !isReadOnly;

        return {
            value,
            notes: this._notes()[index],
            isSelected,
            isSelectedForNotes: isSelected && !isReadOnly && this._isNotesMode(),
            isPeer: selected !== null && PEERS[selected].includes(index),
            isSameValue: selected !== null && !isSelected && value !== null && value === this._values()[selected],
            isReadOnly,
            status: isChecked ? (solution[index] === value ? 'success' : 'error') : null,
        };
    }
}

function toggle(digits: ReadonlyArray<Digit>, digit: Digit): ReadonlyArray<Digit> {
    return digits.includes(digit) ? digits.filter(other => other !== digit) : [...digits, digit];
}

/** Removes the notes that are no longer possible after the value was entered into the cell. */
function withoutObsoleteNotes(notes: Notes, index: number, value: Digit): Notes {
    return notes.map((digits, other) => {
        if (other === index) {
            return [];
        }

        return PEERS[index].includes(other) ? digits.filter(digit => digit !== value) : digits;
    });
}
