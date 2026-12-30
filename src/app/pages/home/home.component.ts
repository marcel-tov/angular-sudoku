import {
    Component, computed, effect, inject, input, untracked,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent, IFinishDialogData} from '../../core/finish-dialog/finish-dialog.component';
import {formatTime} from '../../core/game/format-time';
import {GameStore} from '../../core/game/game-store';
import {GridFooterNavigationComponent} from '../../core/grid-footer-navigation/grid-footer-navigation.component';
import {GridTopNavigationComponent} from '../../core/grid-top-navigation/grid-top-navigation.component';
import {GridComponent} from '../../core/grid/grid.component';
import {IShareDialogData, ShareDialogComponent} from '../../core/share-dialog/share-dialog.component';
import {Difficulty, generateSudoku} from '../../core/sudoku/generator';
import {DIGITS, SudokuValue, parseGrid} from '../../core/sudoku/grid';

@Component({
    selector: 'home',
    templateUrl: './home.component.html',
    styleUrl: './home.scss',
    imports: [GridComponent, GridTopNavigationComponent, GridFooterNavigationComponent],
    providers: [GameStore],
    host: {'(window:keydown)': 'onKeydown($event)'},
})
export class HomeComponent {
    /** Puzzle of a share link, provided by the router. */
    public readonly grid = input<string>();

    protected readonly game = inject(GameStore);
    protected readonly time = computed(() => formatTime(this.game.time()));

    private readonly dialog = inject(MatDialog);

    constructor() {
        effect(() => {
            const puzzle = parseGrid(this.grid() ?? '') ?? generateSudoku('Medium');
            untracked(() => this.game.start(puzzle));
        });
    }

    protected enter(value: SudokuValue): void {
        this.game.enter(value);
        if (this.game.isFull() && !this.game.isNotesMode()) {
            this.dialog.open<FinishDialogComponent, IFinishDialogData>(
                FinishDialogComponent,
                {data: {isSolved: this.game.isSolved(), time: this.game.time()}},
            );
        }
    }

    protected openShareDialog(): void {
        this.dialog.open<ShareDialogComponent, IShareDialogData>(ShareDialogComponent, {data: {grid: this.game.puzzle()}});
    }

    protected openCreationDialog(): void {
        this.dialog.open<CreationDialogComponent, void, Difficulty>(CreationDialogComponent)
            .afterClosed()
            .subscribe(difficulty => {
                if (difficulty) {
                    this.game.start(generateSudoku(difficulty));
                }
            });
    }

    protected onKeydown(event: KeyboardEvent): void {
        // Leave browser shortcuts (e.g. Ctrl+1) and input inside dialogs alone
        if (event.ctrlKey || event.metaKey || event.altKey || this.dialog.openDialogs.length > 0) {
            return;
        }

        const digit = DIGITS.find(value => String(value) === event.key);
        if (digit) {
            this.enter(digit);
        } else if (event.key === 'Backspace' || event.key === 'Delete') {
            this.enter(null);
        }
    }
}
