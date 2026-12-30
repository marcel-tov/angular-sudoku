import {type ComponentFixture} from '@angular/core/testing';
import {type MockInstance} from 'vitest';
import {clickButton, find, query, render, textOf} from '../../../testing/component';
import {GridTopNavigationComponent} from './grid-top-navigation.component';

describe('GridTopNavigationComponent', () => {
    const create = (lockValues: boolean): ComponentFixture<GridTopNavigationComponent> =>
        render(GridTopNavigationComponent, {lockValues, time: '01:23:45'});

    it('shows the time', () => {
        expect(textOf(create(true), '.grid-top-navigation__game > div')).toBe('01:23:45');
    });

    it('shows the clear all button only when unlocked', () => {
        expect(query(create(true), 'button[aria-label="Clear all values"]')).toBeNull();
        expect(query(create(false), 'button[aria-label="Clear all values"]')).not.toBeNull();
    });

    it('shows the lock state as icon', () => {
        expect(textOf(create(true), 'button[aria-label="Make locked fields editable"]')).toBe('lock');
        expect(textOf(create(false), 'button[aria-label="Make locked fields editable"]')).toBe('lock_open');
    });

    it.each([
        {icon: 'share', event: 'share'},
        {icon: 'autorenew', event: 'create'},
        {icon: 'clear_all', event: 'clearAll'},
    ] as const)('emits $event', ({icon, event}: {icon: string; event: 'share' | 'create' | 'clearAll'}) => {
        const fixture: ComponentFixture<GridTopNavigationComponent> = create(false);
        const emit: MockInstance = vi.spyOn(fixture.componentInstance[event], 'emit');
        clickButton(fixture, icon);
        expect(emit).toHaveBeenCalledWith();
    });

    it('emits lockValuesChange', () => {
        const fixture: ComponentFixture<GridTopNavigationComponent> = create(true);
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.lockValuesChange, 'emit');
        find(fixture, 'button[aria-label="Make locked fields editable"]').click();
        expect(emit).toHaveBeenCalledWith();
    });
});
