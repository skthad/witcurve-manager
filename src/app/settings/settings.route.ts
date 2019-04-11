import { Routes } from '@angular/router';
import {RoleAuthGuard} from '../_guards/role-auth.guard';
import {MarkHolidaysComponent} from './mark-holidays/mark-holidays.component';
import {DefineGradesComponent} from './define-grades/define-grades.component';
import {PayrollCycleComponent} from './payroll-cycle/payroll-cycle.component';
import {SettingsGuard} from '../_guards/settings.guard';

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
