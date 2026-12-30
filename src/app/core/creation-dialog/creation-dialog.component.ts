import {Component} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatDialogModule} from '@angular/material/dialog';
import {Difficulty} from '../sudoku/generator';

/** Closes with the selected difficulty or without a result. */
@Component({
    selector: 'creation-dialog',
    templateUrl: './creation-dialog.component.html',
    imports: [MatDialogModule, MatButton],
})
export class CreationDialogComponent {
    protected readonly difficulties: ReadonlyArray<{value: Difficulty; label: string}> = [
        {value: 'VeryEasy', label: 'Very easy'},
        {value: 'Easy', label: 'Easy'},
        {value: 'Medium', label: 'Medium'},
        {value: 'Hard', label: 'Hard'},
    ];
}
