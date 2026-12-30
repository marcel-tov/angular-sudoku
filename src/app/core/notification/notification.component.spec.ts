import {type ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_SNACK_BAR_DATA} from '@angular/material/snack-bar';
import {render, textOf} from '../../../testing/component';
import {INotificationData, NotificationComponent} from './notification.component';

describe('NotificationComponent', () => {
    it('shows icon and message', () => {
        const data: INotificationData = {icon: 'test-icon', message: 'test-message'};
        TestBed.configureTestingModule({providers: [{provide: MAT_SNACK_BAR_DATA, useValue: data}]});
        const fixture: ComponentFixture<NotificationComponent> = render(NotificationComponent);
        expect(textOf(fixture, '.notification > mat-icon')).toBe('test-icon');
        expect(textOf(fixture, '.notification > span')).toBe('test-message');
    });
});
