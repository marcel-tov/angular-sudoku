import {Clipboard} from '@angular/cdk/clipboard';
import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {type Mock} from 'vitest';
import {clickButton, find, render, textOf} from '../../../testing/component';
import {parseGrid} from '../sudoku/grid';
import {ShareDialogComponent} from './share-dialog.component';

describe('ShareDialogComponent', () => {
    const puzzle = `123456789${'.'.repeat(72)}`;
    const link = `${window.location.origin}/${puzzle}`;
    let fixture: ComponentFixture<ShareDialogComponent>;
    let close: Mock;
    let copy: Mock;
    let open: Mock;

    beforeEach(() => {
        close = vi.fn();
        copy = vi.fn();
        open = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                {provide: MatDialogRef, useValue: {close}},
                {provide: MAT_DIALOG_DATA, useValue: {grid: parseGrid(puzzle)}},
                {provide: Clipboard, useValue: {copy}},
                {provide: MatSnackBar, useValue: {open}},
            ],
        });
        fixture = render(ShareDialogComponent);
    });

    it('shows the title and the link', () => {
        expect(textOf(fixture, 'h1')).toBe('Share Sudoku');
        expect(find<HTMLInputElement>(fixture, 'input[name="link"]').value).toBe(link);
    });

    it('closes', () => {
        clickButton(fixture, 'close');
        expect(close).toHaveBeenCalled();
    });

    it('copies the link to the clipboard', () => {
        clickButton(fixture, 'content_copy');
        expect(copy).toHaveBeenCalledWith(link);
        expect(open).toHaveBeenCalledWith('Link copied to clipboard', undefined, {duration: 5000});
    });
});
