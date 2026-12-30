import {Component, input, output} from '@angular/core';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {IconComponent} from '../icon/icon.component';
import {NumberPadComponent} from '../number-pad/number-pad.component';
import {SudokuValue} from '../sudoku/grid';

@Component({
    selector: 'grid-footer-navigation',
    templateUrl: './grid-footer-navigation.component.html',
    styleUrl: './grid-footer-navigation.component.scss',
    imports: [MatSlideToggle, IconComponent, NumberPadComponent],
})
export class GridFooterNavigationComponent {
    public readonly canUndo = input.required<boolean>();
    public readonly isNotesMode = input.required<boolean>();
    public readonly isHelpEnabled = input.required<boolean>();
    /** How often each of the digits 1–9 still has to be entered. */
    public readonly remaining = input.required<ReadonlyArray<number>>();

    public readonly undo = output();
    public readonly notesToggle = output();
    public readonly helpChange = output<boolean>();
    public readonly enter = output<SudokuValue>();
}
