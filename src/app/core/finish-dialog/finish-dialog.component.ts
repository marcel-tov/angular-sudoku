import {Component, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule} from '@angular/material/dialog';
import {formatTime} from '../game/format-time';
import {IconComponent} from '../icon/icon.component';

export interface IFinishDialogData {
    isSolved: boolean;
    /** Elapsed time in seconds. */
    time: number;
}

/** Closes with true if the player wants to start a new game. */
@Component({
    selector: 'finish-dialog',
    templateUrl: './finish-dialog.component.html',
    imports: [MatDialogModule, IconComponent, MatButton],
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
