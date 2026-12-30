import {Component, inject, signal} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatDialogModule, MatDialogRef, MatDialogState} from '@angular/material/dialog';
import {Difficulty, generateSudoku} from '../sudoku/generator';
import {SudokuGrid} from '../sudoku/grid';

/** Closes with a new puzzle or without a result. */
@Component({
    selector: 'creation-dialog',
    templateUrl: './creation-dialog.component.html',
    styleUrl: './creation-dialog.component.scss',
    imports: [MatDialogModule, MatButton],
})
export class CreationDialogComponent {
    /** The descriptions match the techniques the generator requires. */
    protected readonly difficulties: ReadonlyArray<{value: Difficulty; label: string; description: string}> = [
        {value: 'VeryEasy', label: 'Very easy', description: 'Many digits are given'},
        {value: 'Easy', label: 'Easy', description: 'Always an obvious next digit'},
        {value: 'Medium', label: 'Medium', description: 'Fewer digits, no notes needed'},
        {value: 'Hard', label: 'Hard', description: 'Needs notes and pairs'},
        {value: 'Expert', label: 'Expert', description: 'Triples and wings, no guessing'},
    ];
    /** The difficulty for which a puzzle is being created. */
    protected readonly selected = signal<Difficulty | null>(null);

    private readonly dialogRef = inject<MatDialogRef<CreationDialogComponent, SudokuGrid>>(MatDialogRef);

    protected async select(difficulty: Difficulty): Promise<void> {
        this.selected.set(difficulty);
        const puzzle = await generateSudoku(difficulty);
        // The player may have cancelled in the meantime
        if (this.dialogRef.getState() === MatDialogState.OPEN) {
            this.dialogRef.close(puzzle);
        }
    }
}
