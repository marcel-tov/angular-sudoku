import {Component, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule} from '@angular/material/dialog';
import {MatIcon} from '@angular/material/icon';
import {formatTime} from '../game/format-time';

export interface IFinishDialogData {
    isSolved: boolean;
    /** Elapsed time in seconds. */
    time: number;
}

@Component({
    selector: 'finish-dialog',
    templateUrl: './finish-dialog.component.html',
    imports: [MatDialogModule, MatIcon, MatButton],
})
export class FinishDialogComponent {
    protected readonly isSolved: boolean;
    protected readonly time: string;

    constructor() {
        const {isSolved, time} = inject<IFinishDialogData>(MAT_DIALOG_DATA);
        this.isSolved = isSolved;
        this.time = formatTime(time);
    }
}
