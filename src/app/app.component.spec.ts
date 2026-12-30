import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {find, query, render} from '../testing/component';
import {AppComponent} from './app.component';

describe('AppComponent', () => {
    let fixture: ComponentFixture<AppComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({providers: [provideRouter([])]});
        fixture = render(AppComponent);
    });

    afterEach(() => {
        localStorage.clear();
        document.documentElement.classList.remove('dark-theme');
    });

    it('contains the router outlet', () => {
        expect(query(fixture, 'div.app > router-outlet')).not.toBeNull();
    });

    it('toggles the theme', () => {
        const toggle: HTMLElement = find(fixture, '.app__theme-toggle');
        expect(toggle.getAttribute('aria-label')).toBe('Switch to dark mode');
        toggle.click();
        fixture.detectChanges();
        expect(toggle.getAttribute('aria-label')).toBe('Switch to light mode');
    });
});
