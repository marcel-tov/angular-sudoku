import {DestroyRef, Injectable, computed, inject, signal} from '@angular/core';
import {Digit, EMPTY_GRID, PEERS, SudokuGrid, SudokuValue} from '../sudoku/grid';
import {isSolved, solve} from '../sudoku/solver';

type Notes = ReadonlyArray<ReadonlyArray<Digit>>;

/** Everything the grid needs to know to display a cell. */
export interface ICell {
    value: number | null;
    notes: ReadonlyArray<Digit>;
    isSelected: boolean;
    /** Whether digits are entered into this cell as notes. */
    isSelectedForNotes: boolean;
    isPeer: boolean;
    isReadOnly: boolean;
    /** Result of the check against the solution, null if there is nothing to check. */
    status: 'success' | 'error' | null;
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
    private timer?: ReturnType<typeof setInterval>;

    /** The prefilled values the game was started with. */
    public readonly puzzle = this._puzzle.asReadonly();
    /** Whether the prefilled values are protected against changes. */
    public readonly isLocked = this._isLocked.asReadonly();
    /** Whether entered digits are notes instead of values. */
    public readonly isNotesMode = this._isNotesMode.asReadonly();
    public readonly isHelpEnabled = this._isHelpEnabled.asReadonly();
    /** Elapsed time in seconds. */
    public readonly time = this._time.asReadonly();
    public readonly hasSelection = computed(() => this._selected() !== null);
    public readonly isFull = computed(() => !this._values().includes(null));
    public readonly isSolved = computed(() => isSolved(this._values()));
    public readonly cells = computed(() => this._values().map((_, index) => this.toCell(index)));

    private readonly solution = computed(() => this._isHelpEnabled() ? solve(this._puzzle()) : null);

    constructor() {
        inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    }

    public start(puzzle: SudokuGrid): void {
        this._puzzle.set(puzzle);
        this._values.set(puzzle);
        this._notes.set(NO_NOTES);
        this._selected.set(null);
        this._isLocked.set(true);
        this._isNotesMode.set(false);
        this._isHelpEnabled.set(false);
        this._time.set(0);

        clearInterval(this.timer);
        this.timer = setInterval(() => {
            if (!this.isSolved()) {
                this._time.update(time => time + 1);
            }
        }, 1000);
    }

    /** Selects a cell. Selecting it again toggles the notes mode. */
    public select(index: number): void {
        if (this.isReadOnly(index)) {
            return;
        }

        if (this._selected() === index) {
            this.toggleNotesMode();
        }
        this._selected.set(index);
    }

    /** Enters a value or note into the selected cell, null deletes it. */
    public enter(value: SudokuValue): void {
        const index = this._selected();
        if (index === null) {
            return;
        }

        if (this._isNotesMode()) {
            this._notes.update(notes => notes.with(index, value === null ? [] : toggle(notes[index], value)));

            return;
        }

        this._values.update(values => values.with(index, value));
        if (value !== null) {
            this.removeObsoleteNotes(index, value);
        }
    }

    public clear(): void {
        this._values.set(EMPTY_GRID);
        this._notes.set(NO_NOTES);
    }

    public toggleNotesMode(): void {
        this._isNotesMode.update(isNotesMode => !isNotesMode);
    }

    public setHelp(isEnabled: boolean): void {
        this._isHelpEnabled.set(isEnabled);
    }

    /** Unlocks the prefilled values, or starts a new game with the current values. */
    public toggleLock(): void {
        if (this._isLocked()) {
            this._isLocked.set(false);
        } else {
            this.start(this._values());
        }
    }

    private isReadOnly(index: number): boolean {
        return this._isLocked() && this._puzzle()[index] !== null;
    }

    private toCell(index: number): ICell {
        const value = this._values()[index];
        const selected = this._selected();
        const solution = this.solution();
        const isReadOnly = this.isReadOnly(index);
        const isChecked = solution !== null && value !== null && !isReadOnly;

        return {
            value,
            notes: this._notes()[index],
            isSelected: selected === index,
            isSelectedForNotes: selected === index && this._isNotesMode(),
            isPeer: selected !== null && PEERS[selected].includes(index),
            isReadOnly,
            status: isChecked ? (solution[index] === value ? 'success' : 'error') : null,
        };
    }

    private removeObsoleteNotes(index: number, value: Digit): void {
        this._notes.update(notes => notes.map((digits, other) => {
            if (other === index) {
                return [];
            }

            return PEERS[index].includes(other) ? digits.filter(digit => digit !== value) : digits;
        }));
    }
}

function toggle(digits: ReadonlyArray<Digit>, digit: Digit): ReadonlyArray<Digit> {
    return digits.includes(digit) ? digits.filter(other => other !== digit) : [...digits, digit];
}
