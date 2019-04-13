import { Routes } from '@angular/router';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import { CurriculumSetupGuard } from '../_guards/curriculum-setup.guard';

const CHILD_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'staff_directory',
        pathMatch: 'full'
    }, {
        path: 'staff_attendance',
        component: StaffAttendanceComponent,
        data: {
            authorities: [],
            pageTitle: 'staff_attendance.title',
            breadcrumb: 'Staff Attendance'
        }
    }
];

export const ANALYTICS: Routes = [
    {
        path: 'analytics',
        canActivate: [CurriculumSetupGuard],
        data: {
            authorities: [],
            pageTitle: 'analytics.title',
            breadcrumb: 'Analytics'
        },
        children: CHILD_ROUTES
    }
];
