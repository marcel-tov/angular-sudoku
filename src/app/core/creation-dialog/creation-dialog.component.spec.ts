import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialogRef} from '@angular/material/dialog';
import {type Mock} from 'vitest';
import {clickButton, render, textOf} from '../../../testing/component';
import {CreationDialogComponent} from './creation-dialog.component';

describe('CreationDialogComponent', () => {
    let fixture: ComponentFixture<CreationDialogComponent>;
    let close: Mock;

    beforeEach(() => {
        close = vi.fn();
        TestBed.configureTestingModule({providers: [{provide: MatDialogRef, useValue: {close, _closeInteractionType: null}}]});
        fixture = render(CreationDialogComponent);
    });

    it('shows the title', () => {
        expect(textOf(fixture, 'h1')).toBe('Level of difficulty');
    });

    it('closes without a difficulty on cancel', () => {
        clickButton(fixture, 'cancel');
        expect(close.mock.calls[0][0]).toBeFalsy();
    });

    it.each([
        {label: 'Very easy', difficulty: 'VeryEasy'},
        {label: 'Easy', difficulty: 'Easy'},
        {label: 'Medium', difficulty: 'Medium'},
        {label: 'Hard', difficulty: 'Hard'},
    ])('closes with the difficulty $difficulty', ({label, difficulty}) => {
        clickButton(fixture, label);
        expect(close).toHaveBeenCalledWith(difficulty);
    });
});
