import {Component, computed, input, output} from '@angular/core';
import {IconComponent} from '../icon/icon.component';
import {DIGITS, SudokuValue} from '../sudoku/grid';

@Component({
    selector: 'number-pad',
    templateUrl: './number-pad.component.html',
    styleUrl: './number-pad.component.scss',
    imports: [IconComponent],
})
export class NumberPadComponent {
    /** How often each of the digits 1–9 still has to be entered. */
    public readonly remaining = input.required<ReadonlyArray<number>>();
    /** Emits the clicked digit or null for deleting. */
    public readonly enter = output<SudokuValue>();

    protected readonly keys = computed(() => DIGITS.map((digit, index) => ({digit, remaining: this.remaining()[index]})));
}
