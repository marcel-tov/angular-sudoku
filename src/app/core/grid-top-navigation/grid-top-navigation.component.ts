import {Component, input, output} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {MatTooltip} from '@angular/material/tooltip';
import {IconComponent} from '../icon/icon.component';

@Component({
    selector: 'grid-top-navigation',
    templateUrl: './grid-top-navigation.component.html',
    styleUrl: './grid-top-navigation.component.scss',
    imports: [MatIconButton, MatTooltip, IconComponent],
})
export class GridTopNavigationComponent {
    /** Whether the prefilled values are being edited. */
    public readonly isEditing = input.required<boolean>();
    public readonly time = input.required<string>();

    public readonly share = output();
    public readonly create = output();
    public readonly clearAll = output();
    public readonly edit = output();
    public readonly finishEditing = output();
}
