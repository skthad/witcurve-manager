import { Routes } from '@angular/router';
import {MarkHolidaysComponent} from './mark-holidays/mark-holidays.component';
import {DefineGradesComponent} from './define-grades/define-grades.component';
import {PayrollCycleComponent} from './payroll-cycle/payroll-cycle.component';
import {SchoolSettingsGuard, SettingsGuard} from '../_guards/settings.guard';
import {EmailNotificationsComponent} from './email-notifications/email-notifications.component';
import {SmsNotificationsComponent} from './sms-notifications/sms-notifications.component';
import {GeneralComponent} from './general/general.component';

const CHILD_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'mark_holidays',
        pathMatch: 'full'
    }, {
      path: 'mark_holidays',
      component: MarkHolidaysComponent,
      data: {
        authorities: [],
        pageTitle: 'mark_holidays.title',
        breadcrumb: 'Mark Holidays'
      }
    }, {
        path: 'define_grades',
        component: DefineGradesComponent,
        data: {
            authorities: [],
            pageTitle: 'define_grades.title',
            breadcrumb: 'Define Grades'
        }
    }, {
        path: 'payroll_cycle',
        component: PayrollCycleComponent,
        data: {
          authorities: [],
          pageTitle: 'payroll_cycle.title',
          breadcrumb: 'Payroll Cycle'
        }
      }, {
        path: 'email_notification',
        canActivate: [SchoolSettingsGuard],
        component: EmailNotificationsComponent,
        data: {
          authorities: [],
          pageTitle: 'email_notification.title',
          breadcrumb: 'Email Notification'
        }
      }, {
        path: 'sms_notification',
        canActivate: [SchoolSettingsGuard],
        component: SmsNotificationsComponent,
        data: {
          authorities: [],
          pageTitle: 'sms_notification.title',
          breadcrumb: 'SMS Notification'
        }
      }, {
        path: 'general_settings',
        component: GeneralComponent,
        data: {
          authorities: [],
          pageTitle: 'general_settings.title',
          breadcrumb: 'General Settings'
        }
      },
];

export const SETTINGS: Routes = [
    {
        path: 'settings',
        canActivate: [SettingsGuard],
        data: {
            authorities: [],
            pageTitle: 'settings.title',
            breadcrumb: 'Settings'
        },
        children: CHILD_ROUTES
    }
];
