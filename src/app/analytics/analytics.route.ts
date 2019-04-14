import { Routes } from '@angular/router';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import { CurriculumSetupGuard } from '../_guards/curriculum-setup.guard';
import {StudentPerformanceComponent} from './student-performance/student-performance.component';
import {StaffPerformanceComponent} from './staff-performance/staff-performance.component';
import {StudentAttendanceComponent} from './student-attendance/student-attendance.component';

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
    }, {
    path: 'student_attendance',
    component: StudentAttendanceComponent,
    data: {
      authorities: [],
      pageTitle: 'student_attendance.title',
      breadcrumb: 'Student Attendance'
    }
  }, {
    path: 'staff_performance',
    component: StaffPerformanceComponent,
    data: {
      authorities: [],
      pageTitle: 'staff_performance.title',
      breadcrumb: 'Staff Performance'
    }
  }, {
    path: 'student_performance',
    component: StudentPerformanceComponent,
    data: {
      authorities: [],
      pageTitle: 'student_performance.title',
      breadcrumb: 'Student Performance'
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
