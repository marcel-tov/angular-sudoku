import {Component, input} from '@angular/core';
import {ICell} from '../game/game-store';
import {DIGITS} from '../sudoku/grid';

@Component({
    selector: 'grid-value',
    templateUrl: './grid-value.component.html',
    styleUrl: './grid-value.component.scss',
})
export class GridValueComponent {
    public readonly cell = input.required<ICell>();

    protected readonly digits = DIGITS;
}
