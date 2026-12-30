import {find, render, textOf} from '../../../testing/component';
import {PageNotFoundComponent} from './page-not-found.component';

describe('PageNotFoundComponent', () => {
    it('shows 404 in the grid', () => {
        expect(textOf(render(PageNotFoundComponent), 'sudoku-grid').replace(/\s/g, '')).toBe('404');
    });

    it('links to the home page', () => {
        expect(find(render(PageNotFoundComponent), '.page-not-found-link__home-link').getAttribute('href')).toBe('/');
    });
});
