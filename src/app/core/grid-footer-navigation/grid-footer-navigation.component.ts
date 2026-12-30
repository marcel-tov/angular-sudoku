import {Component, input, output} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {NomineeValuesComponent} from '../nominee-values/nominee-values.component';
import {Digit} from '../sudoku/grid';

@Component({
    selector: 'grid-footer-navigation',
    templateUrl: './grid-footer-navigation.component.html',
    styleUrl: './grid-footer-navigation.component.scss',
    imports: [MatButton, MatSlideToggle, NomineeValuesComponent],
})
export class GridFooterNavigationComponent {
    public readonly hasSelectedValue = input.required<boolean>();
    public readonly showNominees = input.required<boolean>();
    public readonly isHelpEnabled = input.required<boolean>();

    public readonly deleteValue = output();
    public readonly nomineeToggle = output();
    public readonly helpChange = output<boolean>();
    public readonly selectValue = output<Digit>();
}
