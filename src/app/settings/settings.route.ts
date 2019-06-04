import { Routes } from '@angular/router';
import {MarkHolidaysComponent} from './mark-holidays/mark-holidays.component';
import {DefineGradesComponent} from './define-grades/define-grades.component';
import {PayrollCycleComponent} from './payroll-cycle/payroll-cycle.component';
import {SchoolSettingsGuard, SettingsGuard} from '../_guards/settings.guard';
import {GeneralComponent} from './general/general.component';
import {NotificationsComponent} from './notifications/notifications.component';
import {AccountSettingsComponent} from './account-settings/account-settings.component';
import {ErrorComponent} from './error/error.component';

const CHILD_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'mark_holidays',
        pathMatch: 'full'
    }, {
      path: 'mark_events',
      component: MarkHolidaysComponent,
      canActivate: [SettingsGuard],
      data: {
        authorities: [],
        pageTitle: 'mark_events.title',
        breadcrumb: 'Mark Events'
      }
    }, {
        path: 'define_grades',
        component: DefineGradesComponent,
        canActivate: [SettingsGuard],
        data: {
            authorities: [],
            pageTitle: 'define_grades.title',
            breadcrumb: 'Define Grades'
        }
    }, {
        path: 'payroll_cycle',
        component: PayrollCycleComponent,
        canActivate: [SettingsGuard],
        data: {
          authorities: [],
          pageTitle: 'payroll_cycle.title',
          breadcrumb: 'Payroll Cycle'
        }
      }, {
        path: 'notifications',
        canActivate: [SettingsGuard, SchoolSettingsGuard],
        component: NotificationsComponent,
        data: {
          authorities: [],
          pageTitle: 'notification.title',
          breadcrumb: 'Notifications'
        }
      }, {
        path: 'account',
        component: AccountSettingsComponent,
        data: {
          authorities: [],
          pageTitle: 'account.title',
          breadcrumb: 'Account'
        }
      }, {
        path: 'general_settings',
        component: GeneralComponent,
        canActivate: [SettingsGuard],
        data: {
          authorities: [],
          pageTitle: 'general_settings.title',
          breadcrumb: 'General Settings'
        }
      }, {
        path: 'error',
        component: ErrorComponent,
        data: {
          authorities: [],
          pageTitle: 'error.title',
        }
      }
];

export const SETTINGS: Routes = [
    {
        path: 'settings',
        data: {
            authorities: [],
            pageTitle: 'settings.title',
            breadcrumb: 'Settings'
        },
        children: CHILD_ROUTES
    }
];
