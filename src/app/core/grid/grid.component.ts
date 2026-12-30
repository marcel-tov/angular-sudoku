import {Component, input, output} from '@angular/core';
import {ICell} from '../game/game-store';
import {GridValueComponent} from '../grid-value/grid-value.component';

@Component({
    selector: 'sudoku-grid',
    templateUrl: './grid.component.html',
    styleUrl: './grid.component.scss',
    imports: [GridValueComponent],
})
export class GridComponent {
    public readonly cells = input.required<ReadonlyArray<ICell>>();
    /** Emits the index of the clicked cell. */
    public readonly selectCell = output<number>();
}
