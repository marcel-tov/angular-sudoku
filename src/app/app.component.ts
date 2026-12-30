import {Component, inject} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {RouterOutlet} from '@angular/router';
import {version} from '../../package.json';
import {ThemeService} from './core/theme/theme.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    imports: [RouterOutlet, MatIconButton, MatIcon, MatTooltip],
})
export class AppComponent {
    protected readonly version = version;
    protected readonly theme = inject(ThemeService);
}
