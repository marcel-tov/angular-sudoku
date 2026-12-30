import {Component, computed, inject, viewChild} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent, IFinishDialogData} from '../../core/finish-dialog/finish-dialog.component';
import {formatTime} from '../../core/game/format-time';
import {Direction, GameStore} from '../../core/game/game-store';
import {GridFooterNavigationComponent} from '../../core/grid-footer-navigation/grid-footer-navigation.component';
import {GridTopNavigationComponent} from '../../core/grid-top-navigation/grid-top-navigation.component';
import {GridComponent} from '../../core/grid/grid.component';
import {IShareDialogData, ShareDialogComponent} from '../../core/share-dialog/share-dialog.component';
import {generateSudoku} from '../../core/sudoku/generator';
import {DIGITS, SudokuGrid, SudokuValue, parseGrid} from '../../core/sudoku/grid';

const ARROW_KEYS: Partial<Record<string, Direction>> = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
};

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrl: './home.scss',
    imports: [GridComponent, GridTopNavigationComponent, GridFooterNavigationComponent],
    providers: [GameStore],
    host: {
        '(window:keydown)': 'onKeydown($event)',
        '(window:hashchange)': 'loadGame()',
    },
})
export class HomeComponent {
    protected readonly game = inject(GameStore);
    protected readonly time = computed(() => formatTime(this.game.time()));

    private readonly dialog = inject(MatDialog);
    private readonly snackBar = inject(MatSnackBar);
    private readonly gridComponent = viewChild.required(GridComponent);

    constructor() {
        this.loadGame();
    }

    /** Opens the puzzle of a share link (see ShareDialogComponent), the saved game or a new one. */
    protected loadGame(): void {
        const sharedPuzzle = location.hash.slice(1);
        const puzzle = parseGrid(sharedPuzzle);
        if (sharedPuzzle && !puzzle) {
            this.snackBar.open('This link does not contain a valid sudoku', undefined, {duration: 5000});
            this.removePuzzleFromUrl();
        }

        if (!this.game.resume(puzzle)) {
            if (puzzle) {
                this.game.start(puzzle);
            } else {
                void generateSudoku('Medium').then(randomPuzzle => this.game.start(randomPuzzle));
            }
        }
    }

    protected enter(value: SudokuValue): void {
        const values = this.game.values();
        this.game.enter(value);
        if (this.game.values() !== values && this.game.isFull() && this.game.isLocked()) {
            this.openFinishDialog();
        }
    }

    protected startGame(puzzle: SudokuGrid): void {
        this.game.start(puzzle);
        this.removePuzzleFromUrl();
    }

    protected openShareDialog(): void {
        this.dialog.open<ShareDialogComponent, IShareDialogData>(ShareDialogComponent, {data: {grid: this.game.puzzle()}});
    }

    protected openCreationDialog(): void {
        this.dialog.open<CreationDialogComponent, void, SudokuGrid>(CreationDialogComponent)
            .afterClosed()
            .subscribe(puzzle => {
                if (puzzle) {
                    this.startGame(puzzle);
                }
            });
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (this.dialog.openDialogs.length > 0) {
            return;
        }

        if (event.ctrlKey || event.metaKey || event.altKey) {
            // Leave all other browser shortcuts (e.g. Ctrl+1) alone
            if (event.key === 'z' && !event.altKey) {
                event.preventDefault();
                this.game.undo();
            }

            return;
        }

        const digit = DIGITS.find(value => String(value) === event.key);
        const direction = ARROW_KEYS[event.key];
        if (digit) {
            this.enter(digit);
        } else if (event.key === 'Backspace' || event.key === 'Delete') {
            this.enter(null);
        } else if (direction) {
            event.preventDefault();
            this.gridComponent().focusCell(this.game.moveSelection(direction));
        }
    }

    private openFinishDialog(): void {
        const data = {isSolved: this.game.isSolved(), time: this.game.time()};
        this.dialog.open<FinishDialogComponent, IFinishDialogData, boolean>(FinishDialogComponent, {data})
            .afterClosed()
            .subscribe(isNewGame => {
                if (isNewGame) {
                    this.openCreationDialog();
                }
            });
    }

    /** Otherwise a reload would open the puzzle of the share link instead of the current game. */
    private removePuzzleFromUrl(): void {
        history.replaceState(null, '', location.pathname + location.search);
    }
}
