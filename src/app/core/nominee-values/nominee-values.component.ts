import {Component, output} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {DIGITS, Digit} from '../sudoku/grid';

@Component({
    selector: 'nominee-values',
    templateUrl: './nominee-values.component.html',
    styleUrl: './nominee-values.component.scss',
    imports: [MatIconButton],
})
export class NomineeValuesComponent {
    public readonly selectValue = output<Digit>();

    protected readonly digits = DIGITS;
}
