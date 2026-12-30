import {TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {clickButton, render, textOf} from '../../../testing/component';
import {FinishDialogComponent} from './finish-dialog.component';

describe('FinishDialogComponent', () => {
    it.each([
        {isSolved: true, title: 'Skrrr skrrr', text: 'You solved the puzzle in 01:01:01', icon: 'sentiment_very_satisfied'},
        {isSolved: false, title: 'Dang', text: 'You did not solve the puzzle in 01:01:01', icon: 'sentiment_dissatisfied'},
    ])('shows the result (solved: $isSolved) and closes', ({isSolved, title, text, icon}) => {
        const close = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialogRef, useValue: {close}},
                {provide: MAT_DIALOG_DATA, useValue: {isSolved, time: 3661}},
            ],
        });
        const fixture = render(FinishDialogComponent);
        expect(textOf(fixture, 'h1')).toBe(title);
        expect(textOf(fixture, 'p')).toBe(text);
        expect(textOf(fixture, 'mat-icon')).toBe(icon);
        clickButton(fixture, 'OK');
        expect(close).toHaveBeenCalled();
    });
});
