import {clickButton, find, render, textOf} from '../../../testing/component';
import {NumberPadComponent} from './number-pad.component';

describe('NumberPadComponent', () => {
    const remaining = [9, 8, 7, 6, 5, 4, 3, 2, 0];

    it.each([1, 2, 3, 4, 5, 6, 7, 8])('emits the digit %i and shows how many are left', digit => {
        const fixture = render(NumberPadComponent, {remaining});
        const emit = vi.spyOn(fixture.componentInstance.enter, 'emit');
        clickButton(fixture, `${digit}, ${10 - digit} left`);
        expect(emit).toHaveBeenCalledWith(digit);
    });

    it('marks completed digits', () => {
        const fixture = render(NumberPadComponent, {remaining});
        expect(textOf(fixture, '.key--done')).toBe('9, 0 left');
        expect(find(fixture, '.key--done .key__remaining').classList).toContain('visually-hidden');
    });

    it('emits null for deleting', () => {
        const fixture = render(NumberPadComponent, {remaining});
        const emit = vi.spyOn(fixture.componentInstance.enter, 'emit');
        clickButton(fixture, 'Delete');
        expect(emit).toHaveBeenCalledWith(null);
    });
});
