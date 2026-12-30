import {type ComponentFixture} from '@angular/core/testing';
import {find, query, render} from '../../../testing/component';
import {PageNotFoundComponent} from './page-not-found.component';

describe('PageNotFoundComponent', () => {
    let fixture: ComponentFixture<PageNotFoundComponent>;

    beforeEach(() => {
        fixture = render(PageNotFoundComponent);
    });

    it('shows the grid without navigation', () => {
        expect(query(fixture, 'grid.page-not-found__grid')).not.toBeNull();
        expect(query(fixture, 'grid-top-navigation')).toBeNull();
        expect(query(fixture, 'grid-footer-navigation')).toBeNull();
    });

    it('links to the home page', () => {
        expect(find(fixture, '.page-not-found-link__home-link').getAttribute('href')).toBe('/');
    });
});
