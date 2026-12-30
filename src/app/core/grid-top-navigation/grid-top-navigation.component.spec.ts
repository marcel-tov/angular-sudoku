import {type ComponentFixture} from '@angular/core/testing';
import {clickButton, render, textOf} from '../../../testing/component';
import {GridTopNavigationComponent} from './grid-top-navigation.component';

describe('GridTopNavigationComponent', () => {
    const create = (isEditing: boolean): ComponentFixture<GridTopNavigationComponent> =>
        render(GridTopNavigationComponent, {isEditing, time: '01:23:45'});

    it('shows the time or that the puzzle is being edited', () => {
        expect(textOf(create(false), '.grid-top-navigation__status')).toBe('01:23:45');
        expect(textOf(create(true), '.grid-top-navigation__status')).toBe('Edit puzzle');
    });

    it.each([
        {isEditing: false, name: 'New game', event: 'create'},
        {isEditing: false, name: 'Share puzzle', event: 'share'},
        {isEditing: false, name: 'Edit puzzle', event: 'edit'},
        {isEditing: true, name: 'Clear all', event: 'clearAll'},
        {isEditing: true, name: 'Play this puzzle', event: 'finishEditing'},
    ] as const)('emits $event', ({isEditing, name, event}) => {
        const fixture = create(isEditing);
        const emit = vi.spyOn(fixture.componentInstance[event], 'emit');
        clickButton(fixture, name);
        expect(emit).toHaveBeenCalled();
    });
});
