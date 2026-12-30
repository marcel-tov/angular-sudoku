import {Component, input, output} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';

@Component({
    selector: 'grid-top-navigation',
    templateUrl: './grid-top-navigation.component.html',
    styleUrl: './grid-top-navigation.component.scss',
    imports: [MatIconButton, MatIcon, MatTooltip],
})
export class GridTopNavigationComponent {
    public readonly lockValues = input.required<boolean>();
    public readonly time = input.required<string>();

    public readonly share = output();
    public readonly create = output();
    public readonly clearAll = output();
    public readonly lockValuesChange = output();
}
