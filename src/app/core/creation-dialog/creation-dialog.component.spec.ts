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
        TestBed.configureTestingModule({providers: [{provide: MatDialogRef, useValue: {close}}]});
        fixture = render(CreationDialogComponent);
    });

    it('shows the title', () => {
        expect(textOf(fixture, 'h1')).toBe('Level of difficulty');
    });

    it('closes without a result on cancel', () => {
        clickButton(fixture, 'cancel');
        expect(close).toHaveBeenCalledWith();
    });

    it.each(['VeryEasy', 'Easy', 'Medium', 'Hard'])('closes with the difficulty %s', (difficulty: string) => {
        clickButton(fixture, difficulty);
        expect(close).toHaveBeenCalledWith(difficulty);
    });
});
