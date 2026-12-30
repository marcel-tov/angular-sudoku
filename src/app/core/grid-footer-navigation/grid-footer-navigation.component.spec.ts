import {type ComponentFixture} from '@angular/core/testing';
import {clickButton, find, render} from '../../../testing/component';
import {GridFooterNavigationComponent} from './grid-footer-navigation.component';

describe('GridFooterNavigationComponent', () => {
    const create = (inputs: Record<string, unknown> = {}): ComponentFixture<GridFooterNavigationComponent> =>
        render(GridFooterNavigationComponent, {
            canUndo: true,
            isNotesMode: false,
            isHelpEnabled: false,
            remaining: Array(9).fill(9),
            ...inputs,
        });

    it('enables undo only if there is something to undo', () => {
        const isDisabled = (canUndo: boolean): boolean => find<HTMLButtonElement>(create({canUndo}), 'button').disabled;
        expect(isDisabled(false)).toBe(true);
        expect(isDisabled(true)).toBe(false);
    });

    it('shows whether the notes mode is active', () => {
        const isPressed = (isNotesMode: boolean): string | null =>
            find(create({isNotesMode}), 'button[aria-pressed]').getAttribute('aria-pressed');
        expect(isPressed(false)).toBe('false');
        expect(isPressed(true)).toBe('true');
    });

    it('emits undo', () => {
        const fixture = create();
        const emit = vi.spyOn(fixture.componentInstance.undo, 'emit');
        clickButton(fixture, 'Undo');
        expect(emit).toHaveBeenCalled();
    });

    it('emits notesToggle', () => {
        const fixture = create();
        const emit = vi.spyOn(fixture.componentInstance.notesToggle, 'emit');
        clickButton(fixture, 'Notes');
        expect(emit).toHaveBeenCalled();
    });

    it('emits helpChange', () => {
        const fixture = create();
        const emit = vi.spyOn(fixture.componentInstance.helpChange, 'emit');
        find(fixture, 'button[role="switch"]').click();
        expect(emit).toHaveBeenCalledWith(true);
    });

    it('emits the entered digit', () => {
        const fixture = create();
        const emit = vi.spyOn(fixture.componentInstance.enter, 'emit');
        clickButton(fixture, '7, 9 left');
        expect(emit).toHaveBeenCalledWith(7);
    });
});
