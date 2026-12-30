import {
    Component, computed, effect, inject, input, untracked, viewChild,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {CreationDialogComponent} from '../../core/creation-dialog/creation-dialog.component';
import {FinishDialogComponent, IFinishDialogData} from '../../core/finish-dialog/finish-dialog.component';
import {formatTime} from '../../core/game/format-time';
import {Direction, GameStore} from '../../core/game/game-store';
import {GridFooterNavigationComponent} from '../../core/grid-footer-navigation/grid-footer-navigation.component';
import {GridTopNavigationComponent} from '../../core/grid-top-navigation/grid-top-navigation.component';
import {GridComponent} from '../../core/grid/grid.component';
import {IShareDialogData, ShareDialogComponent} from '../../core/share-dialog/share-dialog.component';
import {Difficulty, generateSudoku} from '../../core/sudoku/generator';
import {DIGITS, SudokuGrid, SudokuValue, parseGrid} from '../../core/sudoku/grid';

const ARROW_KEYS: Partial<Record<string, Direction>> = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
};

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
    private readonly router = inject(Router);
    private readonly gridComponent = viewChild.required(GridComponent);

    constructor() {
        effect(() => {
            const puzzle = parseGrid(this.grid() ?? '');
            untracked(() => {
                if (!this.game.resume(puzzle)) {
                    this.game.start(puzzle ?? generateSudoku('Medium'));
                }
            });
        });
    }

    protected enter(value: SudokuValue): void {
        this.game.enter(value);
        if (this.game.isFull() && this.game.isLocked()) {
            this.dialog.open<FinishDialogComponent, IFinishDialogData>(
                FinishDialogComponent,
                {data: {isSolved: this.game.isSolved(), time: this.game.time()}},
            );
        }
    }

    protected startGame(puzzle: SudokuGrid): void {
        this.game.start(puzzle);
        // The url may still contain the puzzle of a share link. The home page continues the game just started.
        void this.router.navigateByUrl('/');
    }

    protected openShareDialog(): void {
        this.dialog.open<ShareDialogComponent, IShareDialogData>(ShareDialogComponent, {data: {grid: this.game.puzzle()}});
    }

    protected openCreationDialog(): void {
        this.dialog.open<CreationDialogComponent, void, Difficulty>(CreationDialogComponent)
            .afterClosed()
            .subscribe(difficulty => {
                if (difficulty) {
                    this.startGame(generateSudoku(difficulty));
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
}
