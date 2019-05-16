import { Routes } from '@angular/router';
import {MarkHolidaysComponent} from './mark-holidays/mark-holidays.component';
import {DefineGradesComponent} from './define-grades/define-grades.component';
import {PayrollCycleComponent} from './payroll-cycle/payroll-cycle.component';
import {InstiSettingsGuard, SchoolSettingsGuard, SettingsGuard} from '../_guards/settings.guard';
import {InstituteSettingsComponent} from './institute-settings/institute-settings.component';
import {SchoolSettingsComponent} from './school-settings/school-settings.component';
import {SchoolInfoSettingsComponent} from './school-info-settings/school-info-settings.component';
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
        path: 'insti_settings',
        canActivate: [InstiSettingsGuard],
        component: InstituteSettingsComponent,
        data: {
            authorities: [],
            pageTitle: 'insti_settings.title',
            breadcrumb: 'Institute'
        }
    }, {
        path: 'school_settings',
        canActivate: [SchoolSettingsGuard],
        component: SchoolSettingsComponent,
        data: {
          authorities: [],
          pageTitle: 'school_settings.title',
          breadcrumb: 'School'
        }
      }, {
        path: 'school_info_settings',
        component: SchoolInfoSettingsComponent,
        data: {
          authorities: [],
          pageTitle: 'school_info_settings.title',
          breadcrumb: 'School Info'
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
        component: EmailNotificationsComponent,
        data: {
          authorities: [],
          pageTitle: 'email_notification.title',
          breadcrumb: 'Email Notification'
        }
      }, {
        path: 'sms_notification',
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
