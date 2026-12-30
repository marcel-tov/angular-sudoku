import {Clipboard} from '@angular/cdk/clipboard';
import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {provideRouter} from '@angular/router';
import {type Mock} from 'vitest';
import {clickButton, find, render, textOf} from '../../../testing/component';
import {getEmptyGrid} from '../grid-helper/empty-row';
import {SudokuGrid} from '../grid-helper/types';
import {NotificationModule} from '../notification/notification.module';
import {NotificationService} from '../notification/notification.service';
import {ShareDialogComponent} from './share-dialog.component';

describe('ShareDialogComponent', () => {
    const link: string = `${window.location.origin}/123456789${'.'.repeat(72)}`;
    let fixture: ComponentFixture<ShareDialogComponent>;
    let close: Mock;
    let copy: Mock;
    let showSuccess: Mock;

    beforeEach(() => {
        close = vi.fn();
        copy = vi.fn();
        showSuccess = vi.fn();
        const grid: SudokuGrid = getEmptyGrid();
        grid[0] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                {provide: MatDialogRef, useValue: {close}},
                {provide: MAT_DIALOG_DATA, useValue: {grid}},
                {provide: Clipboard, useValue: {copy}},
                {provide: NotificationService, useValue: {showSuccess}},
            ],
        });
        // The module would provide the real NotificationService again
        TestBed.overrideComponent(ShareDialogComponent, {remove: {imports: [NotificationModule]}});
        fixture = render(ShareDialogComponent);
    });

    it('shows the title and the link', () => {
        expect(textOf(fixture, 'h1')).toBe('Share Sudoku');
        expect(find<HTMLInputElement>(fixture, 'input[name="link"]').value).toBe(link);
    });

    it('closes without a result', () => {
        clickButton(fixture, 'close');
        expect(close).toHaveBeenCalledWith();
    });

    it('copies the link to the clipboard', () => {
        clickButton(fixture, 'content_copy');
        expect(copy).toHaveBeenCalledWith(link);
        expect(showSuccess).toHaveBeenCalledWith('Link copied to clipboard');
    });
});
