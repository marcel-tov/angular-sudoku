import {type ComponentFixture} from '@angular/core/testing';
import {find, query, render, textOf} from '../../../testing/component';
import {ICell} from '../game/game-store';
import {GridValueComponent} from './grid-value.component';

describe('GridValueComponent', () => {
    const create = (cell: Partial<ICell>): ComponentFixture<GridValueComponent> => render(GridValueComponent, {
        cell: {
            value: null, notes: [], isSelected: false, isSelectedForNotes: false, isPeer: false, isReadOnly: false, status: null, ...cell,
        },
    });
    const modifiersOf = (cell: Partial<ICell>): Array<string> => Array.from(find(create(cell), '.grid-value').classList)
        .filter(name => name.startsWith('grid-value--'))
        .map(name => name.replace('grid-value--', ''));

    it.each<{cell: Partial<ICell>; modifiers: Array<string>}>([
        {cell: {}, modifiers: ['clickable']},
        {cell: {isReadOnly: true}, modifiers: ['readonly']},
        {cell: {isPeer: true}, modifiers: ['clickable', 'peer']},
        {cell: {isSelected: true}, modifiers: ['clickable', 'selected']},
        {cell: {isSelected: true, isSelectedForNotes: true}, modifiers: ['clickable', 'selected', 'nominees']},
        {cell: {value: 7, status: 'error'}, modifiers: ['clickable', 'error']},
        {cell: {value: 7, status: 'success'}, modifiers: ['clickable', 'success']},
    ])('shows $cell as $modifiers', ({cell, modifiers}) => {
        expect(modifiersOf(cell).sort()).toEqual(modifiers.sort());
    });

    it('shows the value without notes', () => {
        const fixture = create({value: 7, notes: [1]});
        expect(textOf(fixture, '.grid-value__value')).toBe('7');
        expect(query(fixture, '.nominees-grid')).toBeNull();
    });

    it('shows the notes at their position when there is no value', () => {
        const fixture = create({notes: [9, 1]});
        expect(query(fixture, '.grid-value__value')).toBeNull();
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(1)')).toBe('1');
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(2)')).toBe('');
        expect(textOf(fixture, '.nominees-grid__value:nth-of-type(9)')).toBe('9');
    });
});
