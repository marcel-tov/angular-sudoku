import {type ComponentFixture} from '@angular/core/testing';
import {find, query, render, textOf} from '../../../testing/component';
import {GridValueComponent} from './grid-value.component';

describe('GridValueComponent', () => {
    const stateOf = (inputs: Record<string, unknown>): DOMTokenList => find(render(GridValueComponent, inputs), '.grid-value').classList;

    it.each([
        {state: 'readonly', inputs: {isReadOnly: true}},
        {state: 'clickable', inputs: {isReadOnly: false}},
        {state: 'selected', inputs: {isSelected: true}},
        {state: 'peer', inputs: {isPeer: true}},
        {state: 'error', inputs: {hasError: true, value: 7}},
        {state: 'success', inputs: {hasSuccess: true, value: 7}},
        {state: 'nominees', inputs: {isSelected: true, showNominees: true}},
    ])('shows the value as $state', ({state, inputs}: {state: string; inputs: Record<string, unknown>}) => {
        expect(stateOf(inputs)).toContain(`grid-value--${state}`);
    });

    it('does not show a read-only value as clickable', () => {
        expect(stateOf({isReadOnly: true})).not.toContain('grid-value--clickable');
    });

    it('does not show the selected value as peer', () => {
        expect(stateOf({isPeer: true, isSelected: true})).not.toContain('grid-value--peer');
    });

    it('does not mark empty or read-only values as error', () => {
        expect(stateOf({hasError: true, value: null})).not.toContain('grid-value--error');
        expect(stateOf({hasError: true, value: 7, isReadOnly: true})).not.toContain('grid-value--error');
    });

    it('shows the value without nominees', () => {
        const fixture: ComponentFixture<GridValueComponent> = render(GridValueComponent, {value: 7});
        expect(textOf(fixture, '.grid-value__value')).toBe('7');
        expect(query(fixture, '.nominees-grid')).toBeNull();
    });

    it('shows nominees when there is no value', () => {
        const fixture: ComponentFixture<GridValueComponent> = render(GridValueComponent, {
            value: null,
            nomineeValues: [1, null, 3, null, null, null, null, null, 9],
        });
        expect(query(fixture, '.grid-value__value')).toBeNull();
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(1)')).toBe('1');
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(2)')).toBe('');
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(9)')).toBe('9');
    });
});
