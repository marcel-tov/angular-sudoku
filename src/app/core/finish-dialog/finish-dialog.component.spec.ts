import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {type Mock} from 'vitest';
import {clickButton, render, textOf} from '../../../testing/component';
import {FinishDialogComponent} from './finish-dialog.component';

describe('FinishDialogComponent', () => {
    let close: Mock;
    const create = (isSolved: boolean): ComponentFixture<FinishDialogComponent> => {
        close = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialogRef, useValue: {close}},
                {provide: MAT_DIALOG_DATA, useValue: {isSolved, time: 3661}},
            ],
        });

        return render(FinishDialogComponent);
    };

    it.each([
        {isSolved: true, title: 'Skrrr skrrr', text: 'You solved the puzzle in 01:01:01'},
        {isSolved: false, title: 'Dang', text: 'You did not solve the puzzle in 01:01:01'},
    ])('shows the result (solved: $isSolved) and closes', ({isSolved, title, text}) => {
        const fixture = create(isSolved);
        expect(textOf(fixture, 'h1')).toBe(title);
        expect(textOf(fixture, 'p')).toBe(text);
        clickButton(fixture, 'OK');
        expect(close.mock.calls[0][0]).toBeFalsy();
    });

    it('offers a new game only after the correct solution', () => {
        const names = (fixture: ComponentFixture<FinishDialogComponent>): Array<string> =>
            Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'), button => button.textContent.trim());
        expect(names(create(false))).toEqual(['OK']);
        TestBed.resetTestingModule();
        const fixture = create(true);
        expect(names(fixture)).toEqual(['OK', 'New game']);
        clickButton(fixture, 'New game');
        expect(close).toHaveBeenCalledWith(true);
    });
});
