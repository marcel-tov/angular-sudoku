import {TestBed} from '@angular/core/testing';
import {MatSnackBar} from '@angular/material/snack-bar';
import {type Mock} from 'vitest';
import {NotificationComponent} from './notification.component';
import {NotificationService} from './notification.service';

describe('NotificationService', () => {
    let service: NotificationService;
    let openFromComponent: Mock;

    beforeEach(() => {
        openFromComponent = vi.fn();
        TestBed.configureTestingModule({
            providers: [
                NotificationService,
                {provide: MatSnackBar, useValue: {openFromComponent}},
            ],
        });
        service = TestBed.inject(NotificationService);
    });

    it('shows an error message', () => {
        service.showError('test-error');
        expect(openFromComponent).toHaveBeenCalledWith(
            NotificationComponent,
            {
                duration: 5000,
                data: {message: 'test-error', icon: 'error'},
                verticalPosition: 'bottom',
                horizontalPosition: 'left',
                panelClass: ['notification-wrapper', 'notification-wrapper--error'],
            },
        );
    });

    it('shows a success message', () => {
        service.showSuccess('test-success');
        expect(openFromComponent).toHaveBeenCalledWith(
            NotificationComponent,
            {
                duration: 5000,
                data: {message: 'test-success', icon: 'done'},
                verticalPosition: 'bottom',
                horizontalPosition: 'left',
                panelClass: ['notification-wrapper', 'notification-wrapper--success'],
            },
        );
    });
});
