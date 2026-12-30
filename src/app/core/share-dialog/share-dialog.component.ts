import {Clipboard} from '@angular/cdk/clipboard';
import {Component, DOCUMENT, inject} from '@angular/core';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatTooltip} from '@angular/material/tooltip';
import {IconComponent} from '../icon/icon.component';
import {SudokuGrid, serializeGrid} from '../sudoku/grid';

export interface IShareDialogData {
    grid: SudokuGrid;
}

@Component({
    selector: 'share-dialog',
    templateUrl: './share-dialog.component.html',
    imports: [MatDialogModule, MatButton, MatIconButton, IconComponent, MatTooltip],
})
export class ShareDialogComponent {
    protected readonly shareLink: string;

    private readonly clipboard = inject(Clipboard);
    private readonly snackBar = inject(MatSnackBar);

    constructor() {
        const {grid} = inject<IShareDialogData>(MAT_DIALOG_DATA);
        this.shareLink = new URL(`#${serializeGrid(grid)}`, inject(DOCUMENT).baseURI).href;
    }

    protected copyLink(): void {
        this.clipboard.copy(this.shareLink);
        this.snackBar.open('Link copied to clipboard', undefined, {duration: 5000});
    }
}
