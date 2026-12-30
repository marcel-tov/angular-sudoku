import {render} from '../../../testing/component';
import {ICell} from '../game/game-store';
import {CELL_INDICES} from '../sudoku/grid';
import {GridComponent} from './grid.component';

describe('GridComponent', () => {
    const cells = CELL_INDICES.map((index): ICell => ({
        value: index, notes: [], isSelected: false, isSelectedForNotes: false, isPeer: false, isReadOnly: false, status: null,
    }));
    const wrappersOf = (host: HTMLElement): Array<HTMLElement> => Array.from(host.querySelectorAll('.grid__value-wrapper'));

    it('shows all cells in order', () => {
        const wrappers = wrappersOf(render(GridComponent, {cells}).nativeElement as HTMLElement);
        expect(wrappers.map(wrapper => wrapper.textContent.trim())).toEqual(CELL_INDICES.map(String));
    });

    it('draws the borders of the squares', () => {
        const wrappers = wrappersOf(render(GridComponent, {cells}).nativeElement as HTMLElement);
        const indicesWith = (modifier: string): Array<number> => CELL_INDICES
            .filter(index => wrappers[index].classList.contains(`grid__value-wrapper--${modifier}`));
        expect(indicesWith('group-top')).toEqual(CELL_INDICES.filter(index => [0, 3, 6].includes(Math.floor(index / 9))));
        expect(indicesWith('group-end')).toEqual(CELL_INDICES.filter(index => [0, 3, 6].includes(index % 9)));
        expect(indicesWith('grid-bottom')).toEqual([72, 73, 74, 75, 76, 77, 78, 79, 80]);
        expect(indicesWith('grid-end')).toEqual([8, 17, 26, 35, 44, 53, 62, 71, 80]);
    });

    it('emits the index of the clicked cell', () => {
        const fixture = render(GridComponent, {cells});
        const emit = vi.spyOn(fixture.componentInstance.selectCell, 'emit');
        wrappersOf(fixture.nativeElement as HTMLElement)[42].click();
        expect(emit).toHaveBeenCalledWith(42);
    });
});
