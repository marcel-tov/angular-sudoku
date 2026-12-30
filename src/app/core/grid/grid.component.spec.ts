import {type ComponentFixture} from '@angular/core/testing';
import {render} from '../../../testing/component';
import {ICell} from '../game/game-store';
import {CELL_INDICES} from '../sudoku/grid';
import {GridComponent} from './grid.component';

describe('GridComponent', () => {
    const emptyCell: ICell = {
        value: null,
        notes: [],
        isSelected: false,
        isSelectedForNotes: false,
        isPeer: false,
        isSameValue: false,
        isReadOnly: false,
        status: null,
    };
    let fixture: ComponentFixture<GridComponent>;
    /** Renders the grid with one special cell and returns all cell elements. */
    const create = (cell: Partial<ICell> = {}, index: number = 0): Array<HTMLButtonElement> => {
        const cells = CELL_INDICES.map(() => emptyCell).with(index, {...emptyCell, ...cell});
        fixture = render(GridComponent, {cells});

        return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    };

    it('draws the borders of the squares', () => {
        const elements = create();
        const indicesWith = (modifier: string): Array<number> => CELL_INDICES
            .filter(index => elements[index].classList.contains(`cell--${modifier}`));
        expect(elements).toHaveLength(81);
        expect(indicesWith('group-top')).toEqual(CELL_INDICES.filter(index => [0, 3, 6].includes(Math.floor(index / 9))));
        expect(indicesWith('group-start')).toEqual(CELL_INDICES.filter(index => [0, 3, 6].includes(index % 9)));
        expect(indicesWith('grid-bottom')).toEqual([72, 73, 74, 75, 76, 77, 78, 79, 80]);
        expect(indicesWith('grid-end')).toEqual([8, 17, 26, 35, 44, 53, 62, 71, 80]);
    });

    it.each<{cell: Partial<ICell>; modifiers: Array<string>}>([
        {cell: {}, modifiers: []},
        {cell: {isReadOnly: true}, modifiers: ['readonly']},
        {cell: {isPeer: true}, modifiers: ['peer']},
        {cell: {isSameValue: true}, modifiers: ['same-value']},
        {cell: {isSelected: true}, modifiers: ['selected']},
        {cell: {isSelected: true, isSelectedForNotes: true}, modifiers: ['selected', 'notes-mode']},
        {cell: {value: 7, status: 'error'}, modifiers: ['error']},
        {cell: {value: 7, status: 'success'}, modifiers: ['success']},
    ])('shows $cell as $modifiers', ({cell, modifiers}) => {
        const names = Array.from(create(cell, 40)[40].classList, name => name.replace('cell--', ''));
        expect(names.filter(name => name !== 'cell' && !name.startsWith('group-'))).toEqual(modifiers);
    });

    it.each<{cell: Partial<ICell>; label: string}>([
        {cell: {}, label: 'empty'},
        {cell: {notes: [9, 1]}, label: 'notes 1 9'},
        {cell: {value: 7}, label: '7'},
        {cell: {value: 7, isReadOnly: true}, label: '7, prefilled'},
        {cell: {value: 7, status: 'error'}, label: '7, wrong'},
        {cell: {value: 7, status: 'success'}, label: '7, correct'},
    ])('labels $cell as "$label"', ({cell, label}) => {
        expect(create(cell, 12)[12].getAttribute('aria-label')).toBe(`Row 2, column 4: ${label}`);
    });

    it('shows the value without notes', () => {
        const [element] = create({value: 7, notes: [1]});
        expect(element.querySelector('.cell__value')?.textContent).toBe('7');
        expect(element.querySelector('.cell__notes')).toBeNull();
    });

    it('shows the notes at their position', () => {
        const [element] = create({notes: [9, 1]});
        const notes = Array.from(element.querySelectorAll('.cell__note'), note => note.textContent.trim());
        expect(notes).toEqual(['1', '', '', '', '', '', '', '', '9']);
    });

    it('can be entered with the tab key at the selected cell or the first one', () => {
        const tabStops = (elements: Array<HTMLButtonElement>): Array<number> => CELL_INDICES.filter(index => elements[index].tabIndex === 0);
        expect(tabStops(create())).toEqual([0]);
        expect(tabStops(create({isSelected: true}, 42))).toEqual([42]);
    });

    it('focuses a cell', () => {
        const elements = create();
        document.body.append(fixture.nativeElement as HTMLElement);
        fixture.componentInstance.focusCell(42);
        expect(document.activeElement).toBe(elements[42]);
    });

    it('emits the index of the clicked cell', () => {
        const elements = create();
        const emit = vi.spyOn(fixture.componentInstance.selectCell, 'emit');
        elements[42].click();
        expect(emit).toHaveBeenCalledWith(42);
    });
});
