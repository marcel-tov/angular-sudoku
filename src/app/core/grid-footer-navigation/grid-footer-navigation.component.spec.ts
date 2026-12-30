import {type ComponentFixture} from '@angular/core/testing';
import {type MockInstance} from 'vitest';
import {clickButton, find, render, textOf} from '../../../testing/component';
import {GridFooterNavigationComponent} from './grid-footer-navigation.component';

describe('GridFooterNavigationComponent', () => {
    const create = (hasSelectedValue: boolean = false): ComponentFixture<GridFooterNavigationComponent> =>
        render(GridFooterNavigationComponent, {hasSelectedValue, showNominees: false, isHelpEnabled: false});
    const deleteButton: string = 'button[aria-label="Delete a selected value"]';

    it('shows all controls', () => {
        const fixture: ComponentFixture<GridFooterNavigationComponent> = create();
        expect(textOf(fixture, deleteButton)).toBe('Delete number');
        expect(textOf(fixture, 'button[aria-label="Toggle field edit nominees"]')).toBe('Nominees');
        expect(textOf(fixture, 'mat-slide-toggle')).toBe('Help');
        expect(textOf(fixture, 'nominee-values')).toBe('123456789');
    });

    it('enables the delete button only with a selected value', () => {
        expect(find<HTMLButtonElement>(create(false), deleteButton).disabled).toBe(true);
        expect(find<HTMLButtonElement>(create(true), deleteButton).disabled).toBe(false);
    });

    it('emits deleteValue', () => {
        const fixture: ComponentFixture<GridFooterNavigationComponent> = create(true);
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.deleteValue, 'emit');
        clickButton(fixture, 'Delete number');
        expect(emit).toHaveBeenCalledWith();
    });

    it('emits nomineeToggle', () => {
        const fixture: ComponentFixture<GridFooterNavigationComponent> = create();
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.nomineeToggle, 'emit');
        clickButton(fixture, 'Nominees');
        expect(emit).toHaveBeenCalledWith();
    });

    it('emits helpChange', () => {
        const fixture: ComponentFixture<GridFooterNavigationComponent> = create();
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.helpChange, 'emit');
        find(fixture, 'button[role="switch"]').click();
        expect(emit).toHaveBeenCalledWith(true);
    });

    it('emits the selected value', () => {
        const fixture: ComponentFixture<GridFooterNavigationComponent> = create();
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.selectValue, 'emit');
        clickButton(fixture, '7');
        expect(emit).toHaveBeenCalledWith(7);
    });
});
