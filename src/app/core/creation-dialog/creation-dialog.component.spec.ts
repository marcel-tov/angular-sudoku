import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialogRef, MatDialogState} from '@angular/material/dialog';
import {type Mock} from 'vitest';
import {clickButton, render, textOf} from '../../../testing/component';
import {Grade, gradeSudoku} from '../sudoku/grader';
import {SudokuGrid} from '../sudoku/grid';
import {CreationDialogComponent} from './creation-dialog.component';

describe('CreationDialogComponent', () => {
    let fixture: ComponentFixture<CreationDialogComponent>;
    let close: Mock;
    let state: MatDialogState;

    beforeEach(() => {
        close = vi.fn();
        state = MatDialogState.OPEN;
        TestBed.configureTestingModule({providers: [{provide: MatDialogRef, useValue: {close, getState: () => state}}]});
        fixture = render(CreationDialogComponent);
    });

    it('shows the title', () => {
        expect(textOf(fixture, 'h1')).toBe('Level of difficulty');
    });

    it('closes without a difficulty on cancel', () => {
        clickButton(fixture, 'Cancel');
        expect(close.mock.calls[0][0]).toBeFalsy();
    });

    it('ignores the puzzle if the player has cancelled in the meantime', async () => {
        (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.difficulty')?.click();
        state = MatDialogState.CLOSING;
        await new Promise(resolve => setTimeout(resolve, 100));
        expect(close).not.toHaveBeenCalled();
    });

    it.each<{label: string; grade: Grade}>([
        {label: 'Very easy', grade: 'singles'},
        {label: 'Easy', grade: 'singles'},
        {label: 'Medium', grade: 'singles'},
        {label: 'Hard', grade: 'pairs'},
        {label: 'Expert', grade: 'advanced'},
    ])('creates a puzzle for "$label"', async ({label, grade}) => {
        const buttons = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.difficulty'));
        const button = buttons.find(element => element.querySelector('.difficulty__label')?.textContent === label);
        button?.click();
        fixture.detectChanges();
        expect(button?.textContent).toContain('Creating puzzle…');
        expect(buttons.every(({disabled}) => disabled)).toBe(true);
        await vi.waitFor(() => expect(close).toHaveBeenCalledTimes(1), {timeout: 20_000});
        expect(gradeSudoku(close.mock.calls[0][0] as SudokuGrid)).toBe(grade);
    }, 30_000);
});
