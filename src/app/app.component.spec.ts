import {type ComponentFixture} from '@angular/core/testing';
import {find, query, render} from '../testing/component';
import {AppComponent} from './app.component';

describe('AppComponent', () => {
    let fixture: ComponentFixture<AppComponent>;

    beforeEach(() => {
        fixture = render(AppComponent);
    });

    afterEach(() => {
        localStorage.clear();
        document.documentElement.classList.remove('dark-theme');
    });

    it('contains the game', () => {
        expect(query(fixture, 'main > app-home')).not.toBeNull();
    });

    it('toggles the theme', () => {
        const toggle: HTMLElement = find(fixture, '.app__theme-toggle');
        expect(toggle.getAttribute('aria-label')).toBe('Switch to dark mode');
        toggle.click();
        fixture.detectChanges();
        expect(toggle.getAttribute('aria-label')).toBe('Switch to light mode');
    });
});
