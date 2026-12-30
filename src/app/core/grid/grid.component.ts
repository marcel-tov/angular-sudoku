import {
    Component,
    ElementRef,
    computed,
    inject,
    input,
    output,
} from '@angular/core';
import {ICell} from '../game/game-store';
import {DIGITS} from '../sudoku/grid';

@Component({
    selector: 'sudoku-grid',
    templateUrl: './grid.component.html',
    styleUrl: './grid.component.scss',
})
export class GridComponent {
    public readonly cells = input.required<ReadonlyArray<ICell>>();
    /** Emits the index of the clicked cell. */
    public readonly selectCell = output<number>();

    protected readonly digits = DIGITS;
    /** Only one cell can be reached with the tab key, the arrow keys lead to the others. */
    protected readonly tabStop = computed(() => Math.max(0, this.cells().findIndex(({isSelected}) => isSelected)));

    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

    public focusCell(index: number): void {
        this.element.nativeElement.querySelectorAll('button')[index].focus();
    }

    protected labelOf({value, notes, isReadOnly, status}: ICell, index: number): string {
        let content = 'empty';
        if (value !== null) {
            content = `${value}${isReadOnly ? ', prefilled' : ''}${status ? {success: ', correct', error: ', wrong'}[status] : ''}`;
        } else if (notes.length > 0) {
            content = `notes ${[...notes].sort().join(' ')}`;
        }

        return `Row ${Math.floor(index / 9) + 1}, column ${index % 9 + 1}: ${content}`;
    }
}
