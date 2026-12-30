import {Clipboard} from '@angular/cdk/clipboard';
import {TestBed} from '@angular/core/testing';
import {MatSnackBar} from '@angular/material/snack-bar';
import {type Mock} from 'vitest';
import {parseGrid} from '../sudoku/grid';
import {ShareService} from './share.service';

describe('ShareService', () => {
    const puzzle = `123456789${'.'.repeat(72)}`;
    const url = `${window.location.origin}/#${puzzle}`;
    let copy: Mock;
    let openSnackBar: Mock;

    const share = (): Promise<void> => TestBed.inject(ShareService).share(parseGrid(puzzle) ?? []);
    const setUpDevice = ({isTouch, shareMenu}: {isTouch: boolean; shareMenu?: Mock}): void => {
        vi.stubGlobal('matchMedia', () => ({matches: isTouch}));
        vi.stubGlobal('navigator', shareMenu ? {share: shareMenu} : {});
    };

    beforeEach(() => {
        copy = vi.fn().mockReturnValue(true);
        openSnackBar = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                {provide: Clipboard, useValue: {copy}},
                {provide: MatSnackBar, useValue: {open: openSnackBar}},
            ],
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('opens the share menu on phones', async () => {
        const shareMenu = vi.fn().mockResolvedValue(undefined);
        setUpDevice({isTouch: true, shareMenu});
        await share();
        expect(shareMenu).toHaveBeenCalledWith({title: 'Sudoku', url});
        expect(copy).not.toHaveBeenCalled();
    });

    it('does nothing more when the player closes the share menu', async () => {
        setUpDevice({isTouch: true, shareMenu: vi.fn().mockRejectedValue(new DOMException('', 'AbortError'))});
        await share();
        expect(copy).not.toHaveBeenCalled();
    });

    it('copies the link when the share menu fails', async () => {
        setUpDevice({isTouch: true, shareMenu: vi.fn().mockRejectedValue(new DOMException('', 'NotAllowedError'))});
        await share();
        expect(copy).toHaveBeenCalledWith(url);
    });

    it.each([
        {device: 'computers', isTouch: false, shareMenu: vi.fn()},
        {device: 'phones without a share menu', isTouch: true, shareMenu: undefined},
    ])('copies the link on $device', async ({isTouch, shareMenu}) => {
        setUpDevice({isTouch, shareMenu});
        await share();
        expect(copy).toHaveBeenCalledWith(url);
        expect(openSnackBar).toHaveBeenCalledWith('Link to this puzzle copied', undefined, {duration: 5000});
    });

    it('informs when the link could not be copied', async () => {
        setUpDevice({isTouch: false});
        copy.mockReturnValue(false);
        await share();
        expect(openSnackBar).toHaveBeenCalledWith('The link could not be copied', undefined, {duration: 5000});
    });
});
