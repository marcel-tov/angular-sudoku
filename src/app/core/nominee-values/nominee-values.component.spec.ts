import {type ComponentFixture} from '@angular/core/testing';
import {type MockInstance} from 'vitest';
import {clickButton, render} from '../../../testing/component';
import {NomineeValuesComponent} from './nominee-values.component';

describe('NomineeValuesComponent', () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9])('emits the value %i', (value: number) => {
        const fixture: ComponentFixture<NomineeValuesComponent> = render(NomineeValuesComponent);
        const emit: MockInstance = vi.spyOn(fixture.componentInstance.onSelectValue, 'emit');
        clickButton(fixture, String(value));
        expect(emit).toHaveBeenCalledWith(value);
    });
});
