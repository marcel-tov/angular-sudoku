import {Component} from '@angular/core';
import {ICell} from '../../core/game/game-store';
import {GridComponent} from '../../core/grid/grid.component';
import {CELL_INDICES} from '../../core/sudoku/grid';

@Component({
    selector: 'page-not-found',
    templateUrl: './page-not-found.component.html',
    styleUrl: './page-not-found.scss',
    imports: [GridComponent],
})
export class PageNotFoundComponent {
    /** Shows "404" in the middle row. */
    protected readonly cells = CELL_INDICES.map((index): ICell => {
        const value = {37: 4, 40: 0, 43: 4}[index] ?? null;

        return {
            value,
            notes: [],
            isSelected: false,
            isSelectedForNotes: false,
            isPeer: false,
            isSameValue: false,
            isReadOnly: value !== null,
            status: null,
        };
    });
}
