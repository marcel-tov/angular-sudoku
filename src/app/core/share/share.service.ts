import {Clipboard} from '@angular/cdk/clipboard';
import {Injectable, inject} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {SudokuGrid, serializeGrid} from '../sudoku/grid';

/** Shares a link that opens the puzzle. */
@Injectable({providedIn: 'root'})
export class ShareService {
    private readonly clipboard = inject(Clipboard);
    private readonly snackBar = inject(MatSnackBar);

    /** Opens the share menu of the phone or copies the link on other devices. */
    public async share(puzzle: SudokuGrid): Promise<void> {
        const url = new URL(`#${serializeGrid(puzzle)}`, document.baseURI).href;
        if (!hasShareMenu()) {
            this.copy(url);

            return;
        }

        try {
            await navigator.share({title: 'Sudoku', url});
        } catch (error) {
            // An AbortError means that the player has closed the menu
            if (!(error instanceof DOMException && error.name === 'AbortError')) {
                this.copy(url);
            }
        }
    }

    private copy(url: string): void {
        const message = this.clipboard.copy(url) ? 'Link to this puzzle copied' : 'The link could not be copied';
        this.snackBar.open(message, undefined, {duration: 5000});
    }
}

/** Computers often have a share menu, too, but there it is more cumbersome than a copied link. */
function hasShareMenu(): boolean {
    return typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;
}
