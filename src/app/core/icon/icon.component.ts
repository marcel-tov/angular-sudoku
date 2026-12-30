import {Component, computed, input} from '@angular/core';
import {ICONS, IconName} from './icons';

/** Decorative icon. Its meaning has to be given by a text or an aria-label. */
@Component({
    selector: 'app-icon',
    template: '<svg viewBox="0 -960 960 960"><path [attr.d]="path()"/></svg>',
    styles: `
        :host { display: inline-flex; width: 1.5rem; height: 1.5rem; }
        svg { width: 100%; height: 100%; fill: currentcolor; }
    `,
    host: {'aria-hidden': 'true'},
})
export class IconComponent {
    public readonly name = input.required<IconName>();

    protected readonly path = computed(() => ICONS[this.name()]);
}
