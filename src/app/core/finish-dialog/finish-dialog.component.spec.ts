import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {type Mock} from 'vitest';
import {clickButton, render, textOf} from '../../../testing/component';
import {FinishDialogComponent, IFinishDialogData} from './finish-dialog.component';

describe('FinishDialogComponent', () => {
    const data: IFinishDialogData = {
        title: 'test-title',
        description: 'test-description',
        icon: 'test-icon',
    };
    let fixture: ComponentFixture<FinishDialogComponent>;
    let close: Mock;

    beforeEach(() => {
        close = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialogRef, useValue: {close}},
                {provide: MAT_DIALOG_DATA, useValue: data},
            ],
        });
        fixture = render(FinishDialogComponent);
    });

    it('shows the dialog data', () => {
        expect(textOf(fixture, 'h1')).toBe('test-title');
        expect(textOf(fixture, 'mat-icon')).toBe('test-icon');
        expect(textOf(fixture, 'p')).toBe('test-description');
    });

    it('closes without a result on OK', () => {
        clickButton(fixture, 'OK');
        expect(close).toHaveBeenCalledWith();
    });
});
