import {Component, inject} from '@angular/core';
import {MatIconButton} from '@angular/material/button';
import {MatTooltip} from '@angular/material/tooltip';
import {version} from '../../package.json';
import {IconComponent} from './core/icon/icon.component';
import {ThemeService} from './core/theme/theme.service';
import {HomeComponent} from './pages/home/home.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    imports: [HomeComponent, MatIconButton, MatTooltip, IconComponent],
})
export class AppComponent {
    protected readonly version = version;
    protected readonly theme = inject(ThemeService);
}
